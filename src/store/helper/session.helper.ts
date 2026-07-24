import type { SessionInterface } from "../../interface/session";
import type { SessionState } from "../sessionStore";
import type { TermInterface } from "../sessionTermsStore";

export const createSessionHelper = (
  set: (state: Partial<SessionState>) => void,
) => ({
  start: () => set({ sessionLoading: true, sessionError: null }),
  success: (
    session: SessionInterface | SessionInterface[],
    term: boolean = false,
  ) => {
    console.log("Session helper success called with:", session);
    if (term) {
      set({
        sessionTerm: Array.isArray(session) ? session : [session],
        sessionLoading: false,
        sessionError: null,
      });
    } else {
      set({
        sessions: Array.isArray(session) ? session : [session],
        sessionLoading: false,
        sessionError: null,
      });
    }
  },
  error: (errorMessage: string) =>
    set({
      sessionLoading: false,
      sessionError: errorMessage,
    }),
  reset: () => {
    set({
      sessions: [],
      sessionLoading: false,
      sessionError: null,
    });
  },
});
