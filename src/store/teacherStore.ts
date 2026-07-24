import { create } from "zustand";
import { createTeacherHelper } from "./helper/teacher.helper";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";
import type { responseInterface } from "./subjectStore";
import type { TeacherProfileInterface } from "../interface/Teacher";
import type { ErrorResponse } from "./sessionTermsStore";

export interface TeacherUser {
  id: string;
  fullName: string;
  identifier: string | null;
  role: "TEACHER";
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  userId: string;
  employeeNumber: string;
  department: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  user: TeacherUser;
}

export interface TeacherState {
  teachers: Teacher[];
  loadingTeacher: boolean;
  errorTeacher: ErrorResponse[] | null;
}
const initialState: TeacherState = {
  teachers: [],
  loadingTeacher: false,
  errorTeacher: null,
};
export interface TeacherActions {
  fetchTeachers: () => Promise<void>;
  getTeacher: (
    teacherId: string,
  ) => Promise<responseInterface & { data: TeacherProfileInterface | null }>;
  createTeacher: (
    teacherData: Omit<
      Teacher,
      "id" | "createdAt" | "updatedAt" | "user" | "userId"
    >,
  ) => Promise<responseInterface>;
  updateTeacher: (
    teacherId: string,
    teacherData: Partial<{
      userId: string;
      fullName: string;
      email: string;
      employeeNumber: string;
      department: string;
    }>,
  ) => Promise<responseInterface>;
  deleteTeacher: (teacherId: string) => Promise<responseInterface>;
}

export const useTeacherStore = create<TeacherState & TeacherActions>((set) => {
  const helper = createTeacherHelper(set);
  return {
    ...initialState,
    fetchTeachers: async () => {
      helper.start();
      await handleRequest({
        request: () => api.get("/teachers"),
        onSuccess: (data) => {
          helper.success(data.data as Teacher[]);
        },
        showToast: false,
      });
    },
    getTeacher: async (teacherId: string) => {
      helper.start();
      let result: TeacherProfileInterface | null = null;
      let response = {
        success: false,
        message: "",
        data: null as TeacherProfileInterface | null,
      };
      await handleRequest({
        request: () => api.get(`/teachers/${teacherId}`),
        onSuccess: (data) => {
          const teacher = data.data as TeacherProfileInterface;
          result = teacher;
          response = {
            success: true,
            message: "Teacher fetched successfully",
            data: teacher,
          };
        },
        showToast: false,
      });
      return response;
    },
    createTeacher: async (teacherData) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.post("/teachers", teacherData),
        onSuccess: (data) => {
          const { fetchTeachers } = useTeacherStore.getState();
          fetchTeachers();
          response = {
            success: true,
            message: data.message || "Teacher created successfully",
          };
        },
        onError: (error) => {
          helper.error(error.response?.data?.errors);
          response = {
            success: false,
            message: error.message || "Failed to create teacher",
          };
        },
        showToast: true,
      });
      return response;
    },
    updateTeacher: async (teacherId, teacherData) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.patch(`/teachers/${teacherId}`, teacherData),
        onSuccess: (data) => {
          response = {
            success: true,
            message: data.message || "Teacher updated successfully",
          };
        },
        onError: (error) => {
          helper.error(error.response?.data?.errors);
          response = {
            success: false,
            message: error.message || "Failed to update teacher",
          };
        },
        showToast: true,
      });
      return response;
    },
    deleteTeacher: async (teacherId: string) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.delete(`/teachers/${teacherId}`),
        onSuccess: () => {
          const { teachers } = useTeacherStore.getState();
          response = { success: true, message: "Teacher deleted successfully" };
          helper.success(teachers.filter((t) => t.id !== teacherId));
        },
        onError: (error) => {
          helper.error(error.response?.data?.errors);
          response = {
            success: false,
            message: error.message || "Failed to delete teacher",
          };
        },
        showToast: true,
      });
      return response;
    },
  };
});
