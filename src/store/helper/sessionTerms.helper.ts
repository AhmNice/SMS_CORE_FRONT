import type { ErrorResponse, sessionTermsState, TermInterface } from "../sessionTermsStore";

export const createSessionTermsHelper = (
  set: (state: Partial<sessionTermsState>) => void,
) => ({
  start: () => set({ loading: true, error: null }),
  success: (
    payload: TermInterface[] | TermInterface | null,
  ) => {
    set({
      loading: false,
      error: null,
      terms: Array.isArray(payload) ? payload : payload ? [payload] : [],
    });
  },
  error: (message: string, errors?: ErrorResponse[]) => {
    set({ loading: false, error: message, errors });
  },
  reset: () => set({ terms: [], sessions: [], loading: false, error: null }),
});
