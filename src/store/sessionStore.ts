import { create } from "zustand";
import type { SessionInterface } from "../interface/session";
import { createSessionHelper } from "./helper/session.helper";
import api from "../lib/axios";
import { handleRequest } from "../lib/request";
import type { TermInterface } from "./sessionTermsStore";

export interface SessionState {
  sessions: SessionInterface[];
  sessionTerm: Partial<TermInterface>[];
  sessionLoading: boolean;
  sessionError: string | null;
}
export interface SessionActions {
  fetchSessions: () => Promise<void>;

  createSession: (
    sessionData: Omit<SessionInterface, "id" | "createdAt" | "updatedAt">,
    idempotencyKey?: string,
  ) => Promise<responseInterface>;
  updateSession: (
    sessionId: string,
    sessionData: Partial<
      Omit<SessionInterface, "id" | "createdAt" | "updatedAt">
    >,
  ) => Promise<responseInterface>;
  deleteSession: (sessionId: string) => Promise<responseInterface>;
  activateSession: (sessionId: string) => Promise<responseInterface>;
}

const initialSessionState: SessionState = {
  sessions: [],
  sessionTerm: [],
  sessionLoading: false,
  sessionError: null,
};
interface responseInterface {
  success: boolean;
  message: string;
}
export const useSessionStore = create<SessionState & SessionActions>(
  (set, get) => {
    const helper = createSessionHelper(set);
    return {
      ...initialSessionState,
      fetchSessions: async () => {
        helper.start();
        let sessions: SessionInterface[] = [];
        await handleRequest({
          request: () => api.get("/academic-sessions"),
          onSuccess: (data) => {
            console.log("Fetched sessions:", data.data);
            sessions = data.data as SessionInterface[];
            helper.success(sessions);
          },
          onError: (data) => {
            helper.error(data.message as string);
          },
          showToast: false,
        });
      },



      createSession: async (sessionData, idempotencyKey) => {
        helper.start();
        let response = { success: false, message: "" };
        await handleRequest({
          request: () =>
            api.post("/academic-sessions", sessionData, {
              headers: idempotencyKey
                ? { "X-Idempotency-Key": idempotencyKey }
                : undefined,
            }),

          onSuccess: (data) => {
            const { sessions } = get();
            response = { success: true, message: data.message as string };
            helper.success([...sessions, data.data as SessionInterface]);
          },
          onError: (data) => {
            helper.error(data.message as string);
            response = { success: false, message: data.message as string };
          },
          showToast: true,
        });
        return response;
      },
      updateSession: async (sessionId, sessionData) => {
        helper.start();
        let response = { success: false, message: "" };
        await handleRequest({
          request: () =>
            api.put(`/academic-sessions/${sessionId}`, sessionData),
          onSuccess: (data) => {
            const { sessions } = get();
            response = { success: true, message: data.message as string };
            const updated = sessions.map((s) =>
              s.id === sessionId ? (data.data as SessionInterface) : s,
            );
            helper.success(updated);
          },
          onError: (data) => {
            helper.error(data.message as string);
            response = { success: false, message: data.message as string };
          },
          showToast: true,
        });
        return response;
      },
      deleteSession: async (sessionId) => {
        helper.start();
        let response = { success: false, message: "" };
        await handleRequest({
          request: () => api.delete(`/academic-sessions/${sessionId}`),
          onSuccess: () => {
            response = {
              success: true,
              message: "Session deleted successfully",
            };
            const { sessions } = get();
            helper.success(sessions.filter((s) => s.id !== sessionId));
          },
          onError: (data) => {
            helper.error(data.message as string);
            response = { success: false, message: data.message as string };
          },
          showToast: true,
        });
        return response;
      },
      activateSession: async (sessionId) => {
        helper.start();
        let response = { success: false, message: "" };
        await handleRequest({
          request: () => api.patch(`/academic-sessions/${sessionId}/activate`),
          onSuccess: (data) => {
            const { sessions } = get();
            response = { success: true, message: data.message as string };
            const updated = sessions.map((s) =>
              s.id === sessionId ? (data.data as SessionInterface) : s,
            );
            helper.success(updated);
          },
          onError: (data) => {
            helper.error(data.message as string);
            response = { success: false, message: data.message as string };
          },
          showToast: false,
        });
        return response;
      },
    };
  },
);
