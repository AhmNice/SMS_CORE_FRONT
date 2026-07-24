export interface ClassArm {
  id: string;
  name: string;
  classLevelId: string;
  classLevel?: {
    name: string;
  };
  teacherAssignments: {
    teacher: { user: { fullName: string } };
    subject: { name: string };
  };
  formMaster?:{
    user:{
      fullName:string;
      id:string;
    }
  }
}
export interface createClassArmInterface {
  id?: string;
  name: string;
  classLevelId: string;
}

export interface classArmState {
  classArms: ClassArm[];
  classArmLoading: boolean;
  classArmError: string | null;
}
export interface classArmActions {
  fetchClassArms: () => Promise<void>;
  createClassArm: (
    classArmData: createClassArmInterface,
    idempotencyKey: string,
  ) => Promise<responseInterface>;
  updateClassArm: (
    classArmId: string,
    classArmData: { name: string; classLevelId: string },
  ) => Promise<responseInterface>;
  deleteClassArm: (classArmId: string) => Promise<responseInterface>;
}
const initialClassArmState: classArmState = {
  classArms: [],
  classArmLoading: false,
  classArmError: null,
};
import { create } from "zustand";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import { createClassArmHelper } from "./helper/classArm.helper";
import type { responseInterface } from "./subjectStore";

export const useClassArmStore = create<classArmState & classArmActions>(
  (set, get) => {
    const helper = createClassArmHelper(set);
    return {
      ...initialClassArmState,
      fetchClassArms: async () => {
        helper.start();
        await handleRequest({
          request: () => api.get("/classes/arms"),
          onSuccess: (data) => {
            const classArms = data.data as ClassArm[];
            helper.success(classArms);
          },
          onError: (data) => {
            helper.error(data.message || "Failed to fetch class arms");
          },
          showToast: false,
        });
        // fetchClassArms resolves to void; store is updated via helper
      },
      createClassArm: async (classArmData, idempotencyKey) => {
        helper.start();
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () =>
            api.post("/classes/arms", classArmData, {
              headers: {
                "X-Idempotency-Key": idempotencyKey,
              },
            }),
          onSuccess: async (data) => {
            const { fetchClassArms } = get();
            await fetchClassArms(); // Refresh class arms after creation
            response = {
              success: true,
              message: data.message || "Class arm created successfully",
            };
          },
          onError: (data) => {
            helper.error(data.message || "Failed to create class arm");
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
          onSuccess: async (data) => {
            const { fetchClassArms } = get();
            await fetchClassArms(); // Refresh class arms after update
            response = {
              success: true,
              message: data.message || "Class arm updated successfully",
            };
          },
          onError: (data) => {
            helper.error(data.message || "Failed to update class arm");
          },
        });
        return response;
      },
      deleteClassArm: async (classArmId) => {
        helper.start();
        let response: responseInterface = { success: false, message: "" };
        await handleRequest({
          request: () => api.delete(`/classes/arms/${classArmId}`),
          onSuccess: async (data) => {
            const { fetchClassArms } = get();
            await fetchClassArms(); // Refresh class arms after deletion
            response = {
              success: true,
              message: data.message || "Class arm deleted successfully",
            };
          },
          onError: (data) => {
            helper.error(data.message || "Failed to delete class arm");
          },
        });
        return response;
      },
    };
  },
);
