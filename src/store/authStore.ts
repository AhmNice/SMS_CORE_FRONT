import { create } from "zustand";
import { createAuthHelper } from "./helper/auth.helper";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";
import type { UserInterface } from "../interface/user";

export interface AuthState {
  user: UserInterface | null;
  isCheckingAuth: boolean;
  authenticated: boolean;
  accessToken: string | null;
  authLoading: boolean;
  authSuccess: boolean;
  authError: string | null;
}

interface AuthAction {
  login: (
    identifier: string,
    password: string,
  ) => Promise<{ success: boolean; message: string; route?: string }>;
  logout: () => Promise<{ success: boolean; message: string }>;
  reset: () => void;
  checkAuthentication: () => Promise<void>;
}
const initialState: AuthState = {
  user: null,
  isCheckingAuth: false,
  authenticated: false,
  accessToken: null,
  authSuccess: false,
  authError: null,
  authLoading: false,
};

export const useAuthStore = create<AuthState & AuthAction>((set) => ({
  ...initialState,
  login: async (identifier: string, password: string) => {
    const authHelper = createAuthHelper(set);

    authHelper.start();
    let user: UserInterface | null = null;
    const res = await handleRequest({
      request: () => api.post("/auth/login", { identifier, password }),
      onSuccess: (data) => {
        user = data.data as UserInterface;
        authHelper.success(user);
      },
      onError: (error) => {
        const errMsg =
          error?.response?.data?.message ||
          "Login failed. Please check your credentials.";
        authHelper.error(errMsg);
      },
      showToast: true,
    });
    return {
      route:
        (user as UserInterface | null)?.role === "ADMIN"
          ? "/admin/dashboard"
          : "/teacher/dashboard",
      success: res.success,
      message: res.success ? "Login successful" : "Login failed",
    };
  },
  logout: async () => {
    const authHelper = createAuthHelper(set);
    let response: { success: boolean; message: string } = {
      success: false,
      message: "Logout failed",
    };
    authHelper.start();
    await handleRequest({
      request: () => api.post("/auth/logout"),
      onSuccess: (data) => {
        console.log("Logout response:", data);
        authHelper.reset();
        response = { success: true, message: "Logout successful" };
      },
      onError: (error) => {
        const errMsg =
          error?.response?.data?.message || "Logout failed. Please try again.";
        authHelper.error(errMsg);
        response = { success: false, message: errMsg };
      },
      showToast: true,
    });
    return response;
  },
  reset: () => set({ ...initialState }),
  checkAuthentication: async () => {
    const authHelper = createAuthHelper(set);
    authHelper.start(true);
    const res = await handleRequest({
      request: () => api.get("/auth/me"),
      onSuccess: (data) => {
        const user = data.data as UserInterface;
        authHelper.success(user);
      },
      onError: (error) => {
        const errMsg =
          error?.response?.data?.message ||
          "Authentication check failed. Please try again.";
        authHelper.error(errMsg);
      },
      showToast: false,
    });
  },
}));
