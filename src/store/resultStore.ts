import type {
  SubjectResultInterface,
  ResultSubmissionInterface,
} from "../interface/result.interface";

export interface ResultState {
  subjectResult: SubjectResultInterface[];
  resultLoading: boolean;
  resultError: string | null;
}

interface SubjectResultRequestInterface {
  termId: string;
  classArmId: string;
  academicSessionId: string;
  subjectId: string;
}

export interface ResultActions {
  fetchSubjectResults: (
    payload: SubjectResultRequestInterface,
  ) => Promise<responseInterface>;
  createSubjectResult: (payload: {
    studentId: string;
    subjectId: string;
    termId: string;
    academicSessionId: string;
    classArmId: string;
    score: {
      test1: number;
      test2: number;
      exam: number;
    };
  }) => Promise<{
    success: boolean;
    message: string;
    errors: ErrorResponse[] | null;
  }>;
  clearSubjectResult: () => void;
  submitResultBatch: (payload: {
    userId: string;
    resultIds: string[];
  }) => Promise<responseInterface>;

  getSubmittedResultsAdmin: (payload: {
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;

  getSubmittedResultsTeacher: (payload: {
    teacherId: string;
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;

  getSubmissionDetails: (payload: string) => Promise<responseInterface>;
  reviewSubmission: (
    submissionId: string,
    payload: { comment: string; action: "APPROVE" | "REJECT" },
  ) => Promise<responseInterface>;
  generateTermResult: (payload: {
    academicSessionId: string;
    termId: string;
    classArmId: string;
  }) => Promise<responseInterface>;
  getTermResultsBySessionAndTerm: (payload: {
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;
  getTermResultDetails: (batchId: string) => Promise<responseInterface>;
  reviewResultBatch: (
    batchId: string,
    payload: { action: "APPROVE" | "REJECT" | "PUBLISH"; comments: string },
  ) => Promise<responseInterface>;
  checkStudentResultWithPin: (payload: {
    admissionNumber: string;
    pin: string;
    serialNumber: string;
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;
  getPublishStatus: (payload: {
    academicSessionId: string;
    termId: string;
  }) => Promise<responseInterface>;
  reviewResultChecking: (payload: {
    academicSessionId: string;
    termId: string;
    action: "ACTIVATE" | "DEACTIVATE";
  }) => Promise<responseInterface>;
}

const initialResultState: ResultState = {
  subjectResult: [],
  resultLoading: false,
  resultError: null,
};

import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import type { ErrorResponse } from "./sessionTermsStore";
import type { responseInterface } from "./subjectStore";

export const useResultStore = create<ResultState & ResultActions>(
  (set, get) => {
    return {
      ...initialResultState,
      fetchSubjectResults: async (payload: SubjectResultRequestInterface) => {
        set({ resultLoading: true, resultError: null });
        let response = {
          success: false,
          message: "",
          data: [] as SubjectResultInterface[],
        };
        await handleRequest({
          request: () =>
            api.get(`/results/subject-results`, {
              params: {
                termId: payload.termId,
                classArmId: payload.classArmId,
                academicSessionId: payload.academicSessionId,
                subjectId: payload.subjectId,
              },
            }),
          onSuccess: (data) => {
            const results = data.data as SubjectResultInterface[];
            set({ subjectResult: results, resultLoading: false });
            response.success = true;
            response.data = results;
            response.message = data.message || "Results fetched successfully";
          },
          onError: (data) => {
            set({ resultError: data.message as string, resultLoading: false });
            response = {
              success: false,
              message:
                data.response?.data?.message || "Failed to fetch results",
              data: [] as SubjectResultInterface[],
            };
          },
          showToast: false,
        });
        return response;
      },
      createSubjectResult: async (payload) => {
        set({ resultLoading: true, resultError: null });
        const response = {
          success: false,
          message: "",
          errors: null as ErrorResponse[] | null,
        };
        await handleRequest({
          request: () => api.post(`/results/record`, payload),
          onSuccess: (data) => {
            const result = data.data as SubjectResultInterface;
            const currentResults = get().subjectResult || [];
            const newResult = result;

            // Filter out the old version of this student's result if it exists
            const filteredResults = currentResults.filter(
              (item) => item.studentId !== newResult.studentId,
            );

            set({
              subjectResult: [...filteredResults, newResult],
              resultLoading: false,
            });
            response.success = true;
            response.message = data.message || "Result recorded successfully";
          },
          onError: (data) => {
            set({ resultError: data.message as string, resultLoading: false });
            response.errors = data.response?.data?.errors || null;
            response.success = false;
            response.message = data.message || "Failed to record result";
          },
          showToast: true,
        });
        return response;
      },
      clearSubjectResult: () => {
        set({ subjectResult: [], resultLoading: false, resultError: null });
      },
      submitResultBatch: async (payload: {
        userId: string;
        resultIds: string[];
      }) => {
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () =>
            api.post(`/results/submit-batch/${payload.userId}`, {
              resultIds: payload.resultIds,
            }),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message || "Results submitted successfully",
            };

            set({
              subjectResult: data.data as SubjectResultInterface[],
              resultLoading: false,
            });
          },
          onError: (data) => {
            response = {
              success: false,
              message: data.message || "Failed to submit results",
            };
          },
          showToast: true,
        });
        return response;
      },
      getSubmittedResultsAdmin: async (payload: {
        termId: string;
        academicSessionId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [] as ResultSubmissionInterface[],
        };
        await handleRequest({
          request: () =>
            api.get(`/results/submissions`, {
              params: {
                termId: payload.termId,
                academicSessionId: payload.academicSessionId,
              },
            }),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message || "Submitted results fetched successfully",
              data: (data.data as ResultSubmissionInterface[]) || [],
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message: data.message || "Failed to fetch submitted results",
              data: [],
            };
          },
          showToast: true,
        });
        return response;
      },
      getSubmittedResultsTeacher: async (payload: {
        teacherId: string;
        termId: string;
        academicSessionId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [] as ResultSubmissionInterface[],
        };
        await handleRequest({
          request: () =>
            api.get(`/results/submissions/teacher/${payload.teacherId}`, {
              params: {
                termId: payload.termId,
                academicSessionId: payload.academicSessionId,
              },
            }),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message || "Submitted results fetched successfully",
              data: (data.data as ResultSubmissionInterface[]) || [],
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                data.response?.data?.message ||
                "Failed to fetch submitted results",
              data: [],
            };
          },
          showToast: true,
        });
        return response;
      },
      getSubmissionDetails: async (submissionId: string) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () =>
            api.get(`/results/submissions/details/${submissionId}`),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (error) => {
            response = {
              success: false,
              message: error?.response?.data?.message as string,
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
      reviewSubmission: async (
        submissionId: string,
        payload: { comment: string },
      ) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () =>
            api.post(`/results/submission/review/${submissionId}`, payload),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to review submission",
              data: [],
            };
          },
          showToast: true,
        });
        return response;
      },
      generateTermResult: async (payload: {
        academicSessionId: string;
        termId: string;
        classArmId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () => api.post(`/results/generate-term-result`, payload),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to generate term result",
              data: data.response?.data?.errors,
            };
          },
          showToast: true,
        });
        return response;
      },
      getTermResultsBySessionAndTerm: async (payload: {
        academicSessionId: string;
        termId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () =>
            api.get("/result-batches", {
              params: {
                academicSessionId: payload.academicSessionId,
                termId: payload.termId,
              },
            }),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to fetch term results",
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
      getTermResultDetails: async (batchId: string) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () => api.get(`/results/term-result/${batchId}`),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to fetch term result details",
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
      reviewResultBatch: async (
        batchId: string,
        payload: { action: "APPROVE" | "REJECT" | "PUBLISH"; comments: string },
      ) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () => api.post(`/result-batches/${batchId}/review`, payload),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data.response?.data?.message as string) ||
                "Failed to review result batch",
            };
          },
          showToast: true,
        });
        return response;
      },
      checkStudentResultWithPin: async (payload: {
        admissionNumber: string;
        pin: string;
        serialNumber: string;
        academicSessionId: string;
        termId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () => api.post(`/results/term-result-summary`, payload),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to check student result with PIN",
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
      getPublishStatus: async (payload: {
        academicSessionId: string;
        termId: string;
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () =>
            api.get("/results/result-checking-status", { params: payload }),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to fetch publish status",
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
      reviewResultChecking: async (payload: {
        academicSessionId: string;
        termId: string;
        action: "ACTIVATE" | "DEACTIVATE";
      }) => {
        let response: responseInterface = {
          success: false,
          message: "",
          data: [],
        };
        await handleRequest({
          request: () => api.post("/results/result-checking-status", payload),
          onSuccess: (data) => {
            response = {
              success: true,
              message: data.message as string,
              data: data.data,
            };
          },
          onError: (data) => {
            response = {
              success: false,
              message:
                (data?.response?.data?.message as string) ||
                "Failed to fetch publish status",
              data: [],
            };
          },
          showToast: false,
        });
        return response;
      },
     
    };
  },
);
