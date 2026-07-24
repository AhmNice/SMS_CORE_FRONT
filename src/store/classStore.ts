export interface classInterface {
  id: string;
  name: string;
  classArms?: classArmInterface[];
  createdAt: string;
  updatedAt: string;
}

export interface classArmInterface {
  id: string;
  name: string;
  classLevelId: string;
  classLevel?: classInterface;
  createdAt: string;
  updatedAt: string;
}

export interface classState {
  classes: classInterface[];
  classArms: classArmInterface[];
  classLoading: boolean;
  classError: string | null;
}

export interface classActions {
  fetchClasses: () => Promise<void>;
  createClass: (
    classData: {
      name: string;
    },
    idempotencyKey?: string,
  ) => Promise<{ success: boolean; message: string }>;
  updateClass: (
    classId: string,
    classData: { name: string },
  ) => Promise<{ success: boolean; message: string }>;
  deleteClass: (
    classId: string,
  ) => Promise<{ success: boolean; message: string }>;
  fetchClassArms: () => Promise<void>;
  fetchClassStudents: (classArmId: string) => Promise<{
    success: boolean;
    message: string;
    data: ClassStudentInterface[];
  }>;
  createClassArm: (
    classArmData: {
      name: string;
      classLevelId: string;
    },
    idempotencyKey?: string,
  ) => Promise<{ success: boolean; message: string }>;
  updateClassArm: (
    classArmId: string,
    classArmData: { name: string; classLevelId: string },
  ) => Promise<{ success: boolean; message: string }>;
  deleteClassArm: (
    classArmId: string,
  ) => Promise<{ success: boolean; message: string }>;
}

import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import { createClassHelper } from "./helper/class.helper";

const initialClassState: classState = {
  classes: [],
  classArms: [],
  classLoading: false,
  classError: null,
};

interface responseInterface {
  success: boolean;
  message: string;
}
export interface ClassStudentInterface {
  id: string;
  admissionNumber: string;
  user: {
    fullName: string;
    identifier: string;
  };
}
export const useClassStore = create<classState & classActions>((set, get) => {
  const helper = createClassHelper(set);

  return {
    ...initialClassState,

    fetchClasses: async () => {
      helper.start();
      await handleRequest({
        request: () => api.get("/classes/levels"),
        onSuccess: (data) => {
          helper.success(data.data as any[]);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to fetch classes");
        },
        showToast: false,
      });
    },
    fetchClassStudents: async (classArmId: string) => {
      helper.start();
      let response: {
        success: boolean;
        message: string;
        data: ClassStudentInterface[];
      } = { success: false, message: "", data: [] };
      await handleRequest({
        request: () => api.get(`/classes/arms/${classArmId}/students`),
        onSuccess: (data) => {
          const students = data.data as ClassStudentInterface[];
          response = {
            success: true,
            message: "Students fetched successfully",
            data: students,
          };
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to fetch class students");
        },
        showToast: false,
      });
      return response;
    },
    createClass: async (classData, idempotencyKey) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () =>
          api.post("/classes/levels", classData, {
            headers: idempotencyKey
              ? { "X-Idempotency-Key": idempotencyKey }
              : undefined,
          }),
        onSuccess: (data) => {
          const { classes } = get();
          response = {
            success: true,
            message: data.message || "Class created",
          };
          helper.success([...classes, data.data] as any[]);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to create class");
          response = {
            success: false,
            message: err?.message || "Failed to create class",
          };
        },
        showToast: true,
      });
      return response;
    },

    updateClass: async (classId, classData) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.put(`/classes/levels/${classId}`, classData),
        onSuccess: (data) => {
          const { classes } = get();
          response = {
            success: true,
            message: data.message || "Class updated",
          };
          const updated = classes.map((c) =>
            c.id === classId ? (data.data as classInterface) : c,
          );
          helper.success(updated as any[]);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to update class");
          response = {
            success: false,
            message: err?.message || "Failed to update class",
          };
        },
        showToast: true,
      });
      return response;
    },

    deleteClass: async (classId) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.delete(`/classes/levels/${classId}`),
        onSuccess: () => {
          const { classes } = get();
          response = { success: true, message: "Class deleted successfully" };
          helper.success(classes.filter((c) => c.id !== classId) as any[]);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to delete class");
          response = {
            success: false,
            message: err?.message || "Failed to delete class",
          };
        },
        showToast: true,
      });
      return response;
    },

    fetchClassArms: async () => {
      helper.start();
      await handleRequest({
        request: () => api.get("/classes/arms"),
        onSuccess: (data) => {
          helper.success(data.data as any[], true);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to fetch class arms");
        },
        showToast: false,
      });
    },

    createClassArm: async (classArmData, idempotencyKey) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () =>
          api.post("/classes/arms", classArmData, {
            headers: idempotencyKey
              ? { "X-Idempotency-Key": idempotencyKey }
              : undefined,
          }),
        onSuccess: async (data) => {
          const { classArms, fetchClasses } = get();
          await fetchClasses(); // Refresh classes to get updated arms
          response = {
            success: true,
            message: data.message || "Class arm created",
          };
          helper.success([...classArms, data.data] as any[], true);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to create class arm");
          response = {
            success: false,
            message: err?.message || "Failed to create class arm",
          };
        },
        showToast: true,
      });
      return response;
    },

    updateClassArm: async (classArmId, classArmData) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.put(`/classes/arms/${classArmId}`, classArmData),
        onSuccess: (data) => {
          const { classArms } = get();
          response = {
            success: true,
            message: data.message || "Class arm updated",
          };
          const updated = classArms.map((a) =>
            a.id === classArmId ? (data.data as classArmInterface) : a,
          );
          helper.success(updated as any[], true);
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to update class arm");
          response = {
            success: false,
            message: err?.message || "Failed to update class arm",
          };
        },
        showToast: true,
      });
      return response;
    },

    deleteClassArm: async (classArmId) => {
      helper.start();
      let response: responseInterface = { success: false, message: "" };
      await handleRequest({
        request: () => api.delete(`/classes/arms/${classArmId}`),
        onSuccess: () => {
          const { classArms } = get();
          response = {
            success: true,
            message: "Class arm deleted successfully",
          };
          helper.success(
            classArms.filter((a) => a.id !== classArmId) as any[],
            true,
          );
        },
        onError: (err) => {
          helper.error(err?.message || "Failed to delete class arm");
          response = {
            success: false,
            message: err?.message || "Failed to delete class arm",
          };
        },
        showToast: true,
      });
      return response;
    },
  };
});

export default useClassStore;
