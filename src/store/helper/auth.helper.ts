import type { UserInterface } from "../../interface/user";
import type { AuthState } from "../authStore";

export const createAuthHelper = (set: (state: Partial<AuthState>) => void) => ({
  start: (isCheckingAuth = false) =>
    set({
      authLoading: true,
      isCheckingAuth,
      authError: null,
      authSuccess: false,
    }),
  success: (user?: UserInterface | null ) =>
    set({
      user: user,
      authenticated: true,
      authLoading: false,
      authSuccess: true,
      authError: null,
      isCheckingAuth:false,
    }),
  error: (errorMessage: string) =>
    set({
      authLoading: false,
      authSuccess: false,
      authError: errorMessage,
    }),
  reset: () =>
    set({
      user: null,
      isCheckingAuth: false,
      authenticated: false,
      accessToken: null,
      authSuccess: false,
      authError: null,
      authLoading: false,
    }),
  stopLoading: () =>
    set({
      authLoading: false,
    }),
});
