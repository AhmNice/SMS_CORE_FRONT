export interface SubjectInterface {
  id: string;
  name: string;
  classSubjects: classSubjectInterface[];
}
export interface SubjectCreateInterface {
  name: string;
  classLevelIds: string[];
}
export interface classSubjectInterface {
  id: string;
  classLevelId: string;
  classLevel: { name: string; id: string };
  subjectId: string;
}

export interface subjectState {
  subjects: SubjectInterface[];
  teacherSubjects: STeacherAssignmentInterface[];
  subjectLoading: boolean;
  subjectError: string | null;
}
export interface subjectActions {
  fetchSubjects: () => Promise<void>;
  fetchTeacherSubjects: (id: string) => Promise<void>;
  createSubject: (
    subjectData: SubjectCreateInterface,
    idempotencyKey?: string,
  ) => Promise<responseInterface>;
  updateSubject: (
    subjectId: string,
    subjectData: SubjectCreateInterface,
  ) => Promise<responseInterface>;
  deleteSubject: (subjectId: string) => Promise<responseInterface>;
}

export interface responseInterface {
  success: boolean;
  message: string;
  data?: any;
}
export const initialSubjectState: subjectState = {
  subjects: [],
  teacherSubjects: [],
  subjectLoading: false,
  subjectError: null,
};
import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import { createSubjectHelper } from "./helper/subject.helper";
import type { STeacherAssignmentInterface } from "../interface/Teacher";

export const useSubjectStore = create<subjectState & subjectActions>(
  (set, get) => {
    const helper = createSubjectHelper(set);
    return {
      ...initialSubjectState,
      fetchSubjects: async () => {
        helper.start();
        await handleRequest({
          request: () => api.get("/subjects"),
          onSuccess: (data) => {
            const subjects = data.data as SubjectInterface[];
            helper.success(subjects);
          },
          onError: (data) => {
            helper.error(data.message as string);
          },
          showToast: false,
        });
      },
      fetchTeacherSubjects: async (id: string) => {
        helper.start();
        await handleRequest({
          request: () => api.get(`/subjects/teacher/${id}`),
          onSuccess: (data) => {
            const teacherSubjects = data.data as STeacherAssignmentInterface[];
            set({ teacherSubjects });
          },
          onError: (data) => {
            helper.error(data.message as string);
          },
          showToast: false,
        });
      },
      createSubject: async (subjectData, idempotencyKey) => {
        helper.start();
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () =>
            api.post("/subjects", subjectData, {
              headers: idempotencyKey
                ? { "X-Idempotency-Key": idempotencyKey }
                : undefined,
            }),
          onSuccess: (data) => {
            const { subjects } = get();
            response = {
              success: true,
              message: data.message || "Subject created",
            };
            helper.success([...subjects, data.data as SubjectInterface]);
          },
          onError: (err) => {
            helper.error(err.message as string);
            response = { success: false, message: err.message as string };
          },
          showToast: true,
        });
        return response;
      },
      updateSubject: async (subjectId, subjectData) => {
        helper.start();
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () => api.put(`/subjects/${subjectId}`, subjectData),
          onSuccess: (data) => {
            const { subjects } = get();
            response = {
              success: true,
              message: data.message || "Subject updated",
            };
            const updated = subjects.map((s) =>
              s.id === subjectId ? (data.data as SubjectInterface) : s,
            );
            helper.success(updated);
          },
          onError: (err) => {
            helper.error(err.message as string);
            response = { success: false, message: err.message as string };
          },
          showToast: true,
        });
        return response;
      },
      deleteSubject: async (subjectId) => {
        helper.start();
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () => api.delete(`/subjects/${subjectId}`),
          onSuccess: () => {
            const { subjects } = get();
            response = {
              success: true,
              message: "Subject deleted successfully",
            };
            helper.success(subjects.filter((s) => s.id !== subjectId));
          },
          onError: (err) => {
            helper.error(err.message as string);
            response = { success: false, message: err.message as string };
          },
          showToast: true,
        });
        return response;
      },
    };
  },
);
