import { create } from "zustand";
import type { ErrorResponse } from "../interface/error";
import type {
  createStudentDTO,
  studentDTO,
  studentResponse,
} from "../interface/students";
import { createStudentHelper } from "./helper/student.helper";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";
import type { responseInterface } from "./subjectStore";
import type { updateStudentDTO } from "../components/modal/EditStudent";

export interface studentActions {
  createStudent: (
    student: createStudentDTO,
    idempotentKey?: string,
  ) => Promise<responseInterface>;
  updateStudent: (
    studentId: string,
    updateData: Partial<updateStudentDTO>,
  ) => Promise<responseInterface>;
  fetchStudents: () => Promise<void>;
  updateStudentStatus: (
    studentId: string,
    action: string,
  ) => Promise<responseInterface>;
  getStudentById: (
    id: string,
  ) => Promise<{ success: boolean; data?: studentDTO } | null>;
  transferStudent: (
    studentId: string,
    newClassArmId: string,
  ) => Promise<responseInterface>;
  withdrawStudent:()=> Promise<responseInterface>;
}

export interface studentState {
  students: studentResponse | null;
  loadingStudent: boolean;
  errorStudent: ErrorResponse[] | null;
}
const initialState: studentState = {
  students: null,
  loadingStudent: false,
  errorStudent: null,
};

export const useStudentStore = create<studentState & studentActions>()(
  (set, get) => ({
    ...initialState,
    createStudent: async (
      student: createStudentDTO,
      idempotentKey?: string,
    ) => {
      const helper = createStudentHelper(set);
      let response: responseInterface = {
        success: false,
        message: "",
      };
      helper.start();
      await handleRequest({
        request: () =>
          api.post("/students", student, {
            headers: { "X-Idempotency-Key": idempotentKey },
          }),
        onSuccess: async () => {
          const { fetchStudents } = get();
          response = {
            success: true,
            message: "Student created successfully",
          };
          await fetchStudents();
        },
        onError: (error) => {
          const errorResponse = error.response?.data?.errors as ErrorResponse[];
          helper.error(errorResponse);
          response = {
            success: false,
            message: "Failed to create student",
          };
        },
        showToast: true,
      });
      return response;
    },
    fetchStudents: async () => {
      const helper = createStudentHelper(set);
      helper.start();
      await handleRequest({
        request: () => api.get("/students"),
        onSuccess: (data) => helper.success(data.data as studentResponse),
        showToast: false,
      });
    },
    updateStudent: async (
      studentId: string,
      updateData: Partial<updateStudentDTO>,
    ) => {
      const helper = createStudentHelper(set);
      let response: responseInterface = {
        success: false,
        message: "",
      };
      helper.start();
      await handleRequest({
        request: () => api.put(`/students/${studentId}`, updateData),
        onSuccess: async () => {
          const { fetchStudents } = get();
          response = {
            success: true,
            message: "Student updated successfully",
          };
          await fetchStudents();
        },
        onError: (error) => {
          const errorResponse = error.response?.data?.errors as ErrorResponse[];
          helper.error(errorResponse);
          response = {
            success: false,
            message: "Failed to update student",
          };
        },
        showToast: true,
      });
      return response;
    },
    getStudentById: async (id: string) => {
      const helper = createStudentHelper(set);
      helper.start();
      let response: { success: boolean; data?: studentDTO } | null = null;
      await handleRequest({
        request: () => api.get(`/students/${id}`),
        onSuccess: (data) => {
          response = {
            success: true,
            data: data.data as studentDTO,
          };
        },
        showToast: false,
      });
      return response;
    },
    updateStudentStatus: async (studentId: string, action: string) => {
      const helper = createStudentHelper(set);
      let response: responseInterface = {
        success: false,
        message: "",
      };
      helper.start();
      await handleRequest({
        request: () => api.patch(`/students/${studentId}/status`, { action }),
        onSuccess: async () => {
          const { fetchStudents } = get();
          response = {
            success: true,
            message: "Student status updated successfully",
          };
          await fetchStudents();
        },
        onError: (error) => {
          const errorResponse = error.response?.data?.errors as ErrorResponse[];
          helper.error(errorResponse);
          response = {
            success: false,
            message: "Failed to update student status",
          };
        },
        showToast: false,
      });
      return response;
    },
    transferStudent: async (studentId: string, newClassArmId: string) => {
      const helper = createStudentHelper(set);
      let response: responseInterface = {
        success: false,
        message: "",
      };
      helper.start();
      await handleRequest({
        request: () => api.patch(`/students/${studentId}/transfer`, { newClassArmId }),
        onSuccess: async () => {
          const { fetchStudents } = get();
          response = {
            success: true,
            message: "Student transferred successfully",
          };
          await fetchStudents();
        },
        onError: (error) => {
          const errorResponse = error.response?.data?.errors as ErrorResponse[];
          helper.error(errorResponse);
          response = {
            success: false,
            message: "Failed to transfer student",
          };
        },
        showToast: true,
      });
      return response;
    },
     withdrawStudent: async () => {}
  }),

);
