import { create } from "zustand";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";

export interface SchoolProfileData {
  id?: string;
  name: string;
  motto: string;
  vision: string;
  mission: string;
  establishedAt: string;
  principalName: string;
  logoUrl: string;
  signatureUrl: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  website: string;
  currency: string;
  timezone: string;
  createdAt?: string;
  updatedAt?: string;
}
export interface SchoolProfileState {
  profile: SchoolProfileData | null;
  loading: boolean;
  error: string | null;
}
export interface SchoolProfileActions {
  fetchSchoolProfile: () => Promise<{
    success: boolean;
    data: SchoolProfileData | null;
    message?: string;
  }>;
  createSchoolProfile: (data: SchoolProfileData) => Promise<{
    success: boolean;
    data: SchoolProfileData | null;
    message?: string;
  }>;
  updateSchoolProfile: (
    profileData: Partial<SchoolProfileData>,
    type: "GENERAL" | "BRANDING" | "ADMINISTRATIVE",
  ) => Promise<{
    success: boolean;
    data: SchoolProfileData | null;
    message?: string;
  }>;
}
const initialState: SchoolProfileState = {
  profile: null,
  loading: false,
  error: null,
};
export const useSchoolProfileStore = create<
  SchoolProfileState & SchoolProfileActions
>()((set) => ({
  ...initialState,
  fetchSchoolProfile: async () => {
    set({ loading: true, error: null });
    let response = {
      success: false,
      data: null as SchoolProfileData | null,
      message: "",
    };
    await handleRequest({
      request: () => api.get("/school/profile"),
      onSuccess: (data) => {
        set({ profile: data.data as SchoolProfileData, loading: false });
        response = {
          success: true,
          data: data.data as SchoolProfileData,
          message: "School profile fetched successfully",
        };
      },
      onError: (error) => {
        set({ loading: false, error: error.message });
        response = {
          success: false,
          data: null,
          message:
            (error.message as string) || "Failed to fetch school profile",
        };
      },
      showToast: false,
    });
    return response;
  },
  createSchoolProfile: async (data: SchoolProfileData) => {
    set({ loading: true, error: null });
    let response = {
      success: false,
      data: null as SchoolProfileData | null,
      message: "",
    };
    await handleRequest({
      request: () => api.post("/school/profile", data),
      onSuccess: (data) => {
        set({ profile: data.data as SchoolProfileData, loading: false });
        response = {
          success: true,
          data: data.data as SchoolProfileData,
          message: "School profile created successfully",
        };
      },
      onError: (error) => {
        set({ loading: false, error: error.message });
        response = {
          success: false,
          data: null,
          message:
            (error.message as string) || "Failed to create school profile",
        };
      },
      showToast: true,
    });
    return response;
  },

  updateSchoolProfile: async (
    profileData: Partial<SchoolProfileData>,
    type: "GENERAL" | "BRANDING" | "ADMINISTRATIVE",
  ) => {
    set({ loading: true, error: null });
    let response = {
      success: false,
      data: null as SchoolProfileData | null,
      message: "",
    };
    const endpoint =
      type === "GENERAL"
        ? "/school/profile/general"
        : type === "BRANDING"
          ? "/school/profile/branding"
          : "/school/profile/administrative";
    await handleRequest({
      request: () => api.put(endpoint, { ...profileData }),
      onSuccess: (data) => {
        set({ profile: data.data as SchoolProfileData, loading: false });
        response = {
          success: true,
          data: data.data as SchoolProfileData,
          message: "School profile updated successfully",
        };
      },
      onError: (error) => {
        set({ loading: false, error: error.message });
        response = {
          success: false,
          data: null,
          message:
            (error.message as string) || "Failed to update school profile",
        };
      },
      showToast: true,
    });
    return response;
  },
}));
