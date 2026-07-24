import type { ErrorResponse } from "../../interface/error";
import type { studentState } from "../studentStore";

export const createStudentHelper = (
  set: (state: Partial<studentState>) => void,
) => ({
  start: () => set({ loadingStudent: true, errorStudent: null }),
  success: (students: studentState["students"]) =>
    set({ students, loadingStudent: false, errorStudent: null }),
  error: (errors: ErrorResponse[]) =>
    set({ loadingStudent: false, errorStudent: errors }),
  reset: () => set({ students: [], loadingStudent: false, errorStudent: null }),
});
