import type { SubjectInterface, subjectState } from "../subjectStore";

export const createSubjectHelper = (set: (state: Partial<subjectState>) => void)=>({
  start: () => set({ subjectLoading: true, subjectError: null }),
  success: (payload: SubjectInterface[] | SubjectInterface) =>
    set({
      subjects: Array.isArray(payload) ? payload : [payload],
      subjectLoading: false,
      subjectError: null
    }),
  error: (message: string) => set({ subjectLoading: false, subjectError: message }),
  reset: () =>  set({ subjects: [], subjectLoading: false, subjectError: null }),
});