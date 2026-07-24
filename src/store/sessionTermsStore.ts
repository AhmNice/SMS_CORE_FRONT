export interface TermInterface {
  id: string;
  name: string;
  academicYearId: string;
  isCurrent: boolean;
  academicSession: AcademicSessionInterface;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicSessionInterface {
  id: string;
  name: string;
  academicYearId: string;
  term?: TermInterface;
}
export interface ErrorResponse {
  field: string;
  message: string;
}
export interface sessionTermsState {
  terms: TermInterface[];
  sessions: AcademicSessionInterface[];
  loading: boolean;
  error: string | null;
  errors: ErrorResponse[];
}
export interface sessionTermsActions {
  fetchTerms: () => Promise<void>;
  fetchSessionTerm: (
    sessionId: string,
  ) => Promise<{ success: boolean; message: string; data: TermInterface[] }>;
  createTerm: (
    termData: {
      name: string;
      academicSessionId: string;
    },
    idempotencyKey?: string,
  ) => Promise<responseInterface>;
  activateTerm: (termId: string) => Promise<responseInterface>;
  updateTerm: (
    termId: string,
    termData: { name: string; academicSessionId: string },
  ) => Promise<responseInterface>;
  deleteTerm: (termId: string) => Promise<responseInterface>;
}

export const initialSessionTermsState: sessionTermsState = {
  terms: [],
  sessions: [],
  loading: false,
  error: null,
  errors: [],
};
import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import { createSessionTermsHelper } from "./helper/sessionTerms.helper";
import type { responseInterface } from "./subjectStore";

export const useSessionTermsStore = create<
  sessionTermsState & sessionTermsActions
>((set, get) => {
  const helper = createSessionTermsHelper(set);
  return {
    ...initialSessionTermsState,
    fetchTerms: async () => {
      helper.start();
      await handleRequest({
        request: () => api.get("/terms"),
        onSuccess: (data) => {
          const terms = data.data;
          console.log("Fetched terms:", terms);
          helper.success(terms as TermInterface[]);
        },
        onError: (data) => {
          helper.error(data.message as string);
        },
        showToast: false,
      });
    },
    createTerm: async (termData, idempotencyKey) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () =>
          api.post("/terms", termData, {
            headers: idempotencyKey
              ? { "X-Idempotency-Key": idempotencyKey }
              : undefined,
          }),
        onSuccess: async (data) => {
          const { fetchTerms } = get();
          response = { success: true, message: data.message || "Term created" };
          await fetchTerms();
        },
        onError: (data) => {
          helper.error(data.message as string, data.response?.data?.errors);
          console.log("Error creating term:", data.response?.data);
          response = { success: false, message: data.message as string };
        },
        showToast: true,
      });
      return response;
    },
    fetchSessionTerm: async (sessionId: string) => {
      helper.start();
      let response: {
        success: boolean;
        message: string;
        data: TermInterface[];
      } = {
        success: false,
        message: "",
        data: [],
      };
      await handleRequest({
        request: () => api.get(`/academic-sessions/${sessionId}/terms`),
        onSuccess: (data) => {
          const terms = data.data;
          console.log("Fetched session terms:", terms);
          response = {
            success: true,
            message: "Session terms fetched",
            data: terms as TermInterface[],
          };
        },
        onError: (data) => {
          helper.error(data.message as string);
          response = {
            success: false,
            data: [],
            message: data?.message || "Terms not fetched",
          };
        },
        showToast: false,
      });
      return response;
    },
    updateTerm: async (termId, termData) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.put(`/terms/${termId}`, termData),
        onSuccess: async (data) => {
          const { fetchTerms } = get();
          response = { success: true, message: data.message || "Term updated" };
          await fetchTerms();
        },
        onError: (data) => {
          helper.error(data.message as string);
          response = { success: false, message: data.message as string };
        },
        showToast: true,
      });
      return response;
    },
    deleteTerm: async (termId) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.delete(`/terms/${termId}`),
        onSuccess: async (data) => {
          const { fetchTerms } = get();
          response = { success: true, message: data.message || "Term deleted" };
          await fetchTerms();
        },
        onError: (data) => {
          helper.error(data.message as string);
          response = { success: false, message: data.message as string };
        },
        showToast: true,
      });
      return response;
    },
    activateTerm: async (termId) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.patch(`/terms/${termId}/activate`),
        onSuccess: async (data) => {
          const { fetchTerms } = get();
          response = {
            success: true,
            message: data.message || "Term activated",
          };
          await fetchTerms(); // Refresh terms to reflect the activated term
        },
        onError: (data) => {
          helper.error(data.message as string);
          response = { success: false, message: data.message as string };
        },
        showToast: true,
      });
      return response;
    },
  };
});
