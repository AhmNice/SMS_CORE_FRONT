import type { responseInterface } from "./subjectStore";
import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";

export interface ResultPinInterface {
  id: string;
  resultPinBatchId: string;
  serialNumber: string;
  isUsed: boolean;
  studentId: string | null;
  academicSessionId: string;
  termId: string;
  maxUsages: number;
  usageCount: number;
  isActive: boolean;
  usedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  resultBatchId: string | null;
}

export interface ResultPinState {
  resultPins: ResultPinInterface[];
  pinsLoading: boolean;
  pinsError: string | null;
}

interface GenerateResultPinsPayload {
  academicSessionId: string;
  termId: string;
  quantity: number;
}

interface FetchResultPinsPayload {
  academicSessionId?: string;
  termId?: string;
  status?: "ACTIVE" | "USED" | "EXPIRED";
  page?: number;
  limit?: number;
}

export interface ResultPinActions {
  generateResultPins: (
    payload: GenerateResultPinsPayload,
  ) => Promise<responseInterface>;
  fetchResultPins: (
    payload: FetchResultPinsPayload,
  ) => Promise<responseInterface>;
  getResultPinDetails: (pinId: string) => Promise<responseInterface>;
  deleteResultPin: (pinId: string) => Promise<responseInterface>;
  deleteMultipleResultPins: (pinIds: string[]) => Promise<responseInterface>;
  updateResultPinStatus: (
    pinId: string,
    status: "ACTIVE" | "USED" | "EXPIRED",
  ) => Promise<responseInterface>;
  clearResultPins: () => void;
  getResultPinsBySession: (payload: {
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;
  regeneratePin: (payload:{ pinId: string, serialNumber: string }) => Promise<responseInterface>;
  reviewPinActiveStatus: (payload: { pinId: string, action: "ACTIVATE" | "DEACTIVATE" }) => Promise<responseInterface>;
}

const initialPinState: ResultPinState = {
  resultPins: [],
  pinsLoading: false,
  pinsError: null,
};

export const useResultPinStore = create<ResultPinState & ResultPinActions>(
  (set, get) => {
    return {
      ...initialPinState,
      generateResultPins: async (payload: GenerateResultPinsPayload) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
          data: [] as ResultPinInterface[],
        };

        await handleRequest({
          request: () =>
            api.post(`/result-pins/generate`, {
              academicSessionId: payload.academicSessionId,
              termId: payload.termId,
              quantity: payload.quantity,
            }),
          onSuccess: (data) => {
            const pins = data.data as ResultPinInterface[];
            set({ resultPins: pins, pinsLoading: false });
            response.success = true;
            response.data = pins;
            response.message =
              data.message || "Result PINs generated successfully";
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to generate PINs",
              data: [] as ResultPinInterface[],
            };
          },
          showToast: true,
        });

        return response;
      },
      fetchResultPins: async (payload: FetchResultPinsPayload) => {
        set({ pinsLoading: true, pinsError: null });
        if (!payload.academicSessionId || !payload.termId) {
          set({
            pinsLoading: false,
            pinsError:
              "Academic session and term are required to fetch result PINs.",
          });
          return {
            success: false,
            message:
              "Academic session and term are required to fetch result PINs.",
            data: [] as ResultPinInterface[],
          };
        }
        let response: responseInterface = {
          success: false,
          message: "",
          data: [] as ResultPinInterface[],
        };

        await handleRequest({
          request: () =>
            api.get(`/result-pins`, {
              params: {
                academicSessionId: payload.academicSessionId,
                termId: payload.termId,
                status: payload.status,
                page: payload.page || 1,
                limit: payload.limit || 50,
              },
            }),
          onSuccess: (data) => {
            const pins = data.data as ResultPinInterface[];
            set({ resultPins: pins, pinsLoading: false });
            response.success = true;
            response.data = pins;
            response.message =
              data.message || "Result PINs fetched successfully";
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to fetch result PINs",
              data: [] as ResultPinInterface[],
            };
          },
          showToast: false,
        });

        return response;
      },
      getResultPinDetails: async (pinId: string) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: null,
        };

        await handleRequest({
          request: () => api.get(`/result-pins/${pinId}`),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message || "PIN details fetched successfully",
              data: data.data as ResultPinInterface,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to fetch PIN details",
              data: null,
            };
          },
          showToast: false,
        });

        return response;
      },
      deleteResultPin: async (pinId: string) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
        };

        await handleRequest({
          request: () => api.delete(`/result-pins/${pinId}`),
          onSuccess: (data) => {
            const currentPins = get().resultPins || [];
            const updatedPins = currentPins.filter((pin) => pin.id !== pinId);
            set({ resultPins: updatedPins, pinsLoading: false });
            response = {
              success: true,
              message: data.message || "PIN deleted successfully",
            };
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message: data.response?.data?.message || "Failed to delete PIN",
            };
          },
          showToast: true,
        });

        return response;
      },
      deleteMultipleResultPins: async (pinIds: string[]) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
        };

        await handleRequest({
          request: () =>
            api.post(`/result-pins/delete-batch`, {
              pinIds,
            }),
          onSuccess: (data) => {
            const currentPins = get().resultPins || [];
            const updatedPins = currentPins.filter(
              (pin) => !pinIds.includes(pin.id),
            );
            set({ resultPins: updatedPins, pinsLoading: false });
            response = {
              success: true,
              message: data.message || "PINs deleted successfully",
            };
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message: data.response?.data?.message || "Failed to delete PINs",
            };
          },
          showToast: true,
        });

        return response;
      },
      updateResultPinStatus: async (
        pinId: string,
        status: "ACTIVE" | "USED" | "EXPIRED",
      ) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
          data: null,
        };

        await handleRequest({
          request: () =>
            api.patch(`/result-pins/${pinId}/status`, {
              status,
            }),
          onSuccess: (data) => {
            const updatedPin = data.data as ResultPinInterface;
            const currentPins = get().resultPins || [];
            const updatedPins = currentPins.map((pin) =>
              pin.id === pinId ? updatedPin : pin,
            );
            set({ resultPins: updatedPins, pinsLoading: false });
            response = {
              success: true,
              message: data.message || "PIN status updated successfully",
              data: updatedPin,
            };
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to update PIN status",
              data: null,
            };
          },
          showToast: true,
        });

        return response;
      },
      clearResultPins: () => {
        set({
          resultPins: [],
          pinsLoading: false,
          pinsError: null,
        });
      },
      getResultPinsBySession: async (payload: {
        academicSessionId: string;
        termId: string;
      }) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
          data: [] as ResultPinInterface[],
        };

        await handleRequest({
          request: () =>
            api.get(`/result-pins/session`, {
              params: {
                academicSessionId: payload.academicSessionId,
                termId: payload.termId,
              },
            }),
          onSuccess: (data) => {
            const pins = data.data as ResultPinInterface[];
            set({ resultPins: pins, pinsLoading: false });
            response.success = true;
            response.data = pins;
            response.message =
              data.message || "Result PINs for session fetched successfully";
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message ||
                "Failed to fetch result PINs for session",
              data: [] as ResultPinInterface[],
            };
          },
          showToast: false,
        });

        return response;
      },
      regeneratePin: async (payload:{ pinId: string, serialNumber: string }) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
          data: null,
        };
        await handleRequest({
          request: () => api.post(`/result-pins/${payload.pinId}/regenerate`, {
            serialNumber: payload.serialNumber,
          }),
          onSuccess: (data) => {
            const regeneratedPin = data.data as ResultPinInterface;
            const currentPins = get().resultPins || [];
            const updatedPins = currentPins.map((pin) =>
              pin.id === payload.pinId ? regeneratedPin : pin
            );
            set({ resultPins: updatedPins, pinsLoading: false });
            response = {
              success: true,
              message: data.message || "PIN regenerated successfully",
              data: regeneratedPin,
            };
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to regenerate PIN",
              data: null,
            };
          },
          showToast: true,
        });

        return response;
      },
      reviewPinActiveStatus: async (payload: { pinId: string, action: "ACTIVATE" | "DEACTIVATE" }) => {
        set({ pinsLoading: true, pinsError: null });
        let response: responseInterface = {
          success: false,
          message: "",
          data: null,
        };
        await handleRequest({
          request: () => api.post(`/result-pins/${payload.pinId}/review-status`, {
            action: payload.action,
          }),
          onSuccess: (data) => {
            const updatedPin = data.data as ResultPinInterface;
            const currentPins = get().resultPins || [];
            const updatedPins = currentPins.map((pin) => (pin.id === payload.pinId ? updatedPin : pin));
            set({ resultPins: updatedPins, pinsLoading: false });
            response = {
              success: true,
              message: data.message || "PIN status reviewed successfully",
              data: updatedPin,
            };
          },
          onError: (data) => {
            set({
              pinsError: data.message as string,
              pinsLoading: false,
            });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to review PIN status",
              data: null,
            };
          },
          showToast: true,
        });

        return response;
      }
    };
  },
);
