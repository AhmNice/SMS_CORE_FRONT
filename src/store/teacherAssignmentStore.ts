// store/teacherAssignmentStore.ts
import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";

// types/teacherAssignment.interface.ts
export interface TeacherAssignmentInterface {
  id: string;
  teacherId: string;
  classArmId: string;
  subjectId: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  teacher: {
    id: string;
    userId: string;
    employeeNumber: string;
    department: string;
    email: string;
    designation: string;
    phoneNumber: string | null;
    joinDate: string | null;
    address: string | null;
    profilePictureUrl: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    user?: {
      id: string;
      fullName: string;
    };
  };
  classArm: {
    id: string;
    name: string;
    classLevelId: string;
    formMasterId: string | null;
    createdAt: string;
    updatedAt: string;
    classLevel?: {
      id: string;
      name: string;
    };
  };
  subject: {
    id: string;
    name: string;
    code?: string;
    createdAt: string;
    updatedAt: string;
  };
  type: "CLASS_TEACHER" | "SUBJECT_TEACHER";
}

export interface CreateTeacherAssignmentDTO {
  teacherId: string;
  classArmId: string;
  subjectId?: string;
  type?: "CLASS_TEACHER" | "SUBJECT_TEACHER";
}

export interface UpdateAssignmentStatusDTO {
  status: "ACTIVE" | "INACTIVE";
}

interface TeacherAssignmentState {
  assignments: TeacherAssignmentInterface[];
  loading: boolean;
  error: any;
}

interface TeacherAssignmentActions {
  fetchAssignments: () => Promise<any>;
  createAssignment: (data: {
    teacherId: string;
    classArmId: string;
    subjectId?: string;
    type?: "CLASS_TEACHER" | "SUBJECT_TEACHER";
  }) => Promise<any>;
  updateAssignmentStatus: (id: string, status: string) => Promise<any>;
  deleteAssignment: (id: string) => Promise<any>;
}

const initialState: TeacherAssignmentState = {
  assignments: [],
  loading: false,
  error: null,
};

export const useTeacherAssignmentStore = create<
  TeacherAssignmentState & TeacherAssignmentActions
>((set, get) => ({
  ...initialState,

  fetchAssignments: async () => {
    set({ loading: true, error: null });
    let response = {
      success: false,
      message: "",
      data: [] as TeacherAssignmentInterface[],
    };

    await handleRequest({
      request: () => api.get("/teacher-assignments"),
      onSuccess: (data) => {
        set({
          assignments: data.data as TeacherAssignmentInterface[],
          loading: false,
        });
        response = {
          success: true,
          message: "Fetched successfully",
          data: data.data as TeacherAssignmentInterface[],
        };
      },
      onError: (error) => {
        set({ error: error.response?.data?.errors, loading: false });
        response = {
          success: false,
          message: error.message || "Failed to fetch assignments",
          data: [] as TeacherAssignmentInterface[],
        };
      },
      showToast: false,
    });

    return response;
  },

  createAssignment: async (data) => {
    set({ loading: true, error: null });
    let response = { success: false, message: "" };
    const endpoint =
      data.type === "CLASS_TEACHER"
        ? "/teacher-assignments/form-master"
        : "/teacher-assignments/subject-teacher";
    await handleRequest({
      request: () => api.post(endpoint, data),
      onSuccess: (data) => {
        set({ loading: false });
        response = {
          success: true,
          message: data.message || "Assignment created successfully",
        };
      },
      onError: (error) => {
        set({ error: error.response?.data?.errors, loading: false });
        response = {
          success: false,
          message: error.message || "Failed to create assignment",
        };
      },
      showToast: true,
    });

    return response;
  },

  updateAssignmentStatus: async (id, status) => {
    set({ loading: true, error: null });
    let response = { success: false, message: "" };

    await handleRequest({
      request: () => api.patch(`/teacher-assignments/${id}/status`, { status }),
      onSuccess: (data) => {
        set({ loading: false });
        response = {
          success: true,
          message: data.message || "Status updated successfully",
        };
      },
      onError: (error) => {
        set({ error: error.response?.data?.errors, loading: false });
        response = {
          success: false,
          message: error.message || "Failed to update status",
        };
      },
      showToast: true,
    });

    return response;
  },

  deleteAssignment: async (id) => {
    set({ loading: true, error: null });
    let response = { success: false, message: "" };

    await handleRequest({
      request: () => api.delete(`/teacher-assignments/${id}`),
      onSuccess: (data) => {
        set({ loading: false });
        response = {
          success: true,
          message: data.message || "Assignment deleted successfully",
        };
      },
      onError: (error) => {
        set({ error: error.response?.data?.errors, loading: false });
        response = {
          success: false,
          message: error.message || "Failed to delete assignment",
        };
      },
      showToast: true,
    });

    return response;
  },
}));
