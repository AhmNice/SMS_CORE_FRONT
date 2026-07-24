import type { ErrorResponse } from "../sessionTermsStore";
import type { Teacher, TeacherState } from "../teacherStore";

export const createTeacherHelper = (
  set: (state: Partial<TeacherState>) => void,
) => ({
  start: () => set({ loadingTeacher: true, errorTeacher: null }),
  success: (teachers: Teacher | Teacher[]) =>
    set({
      teachers: Array.isArray(teachers) ? teachers : [teachers],
      loadingTeacher: false,
      // errorTeacher: null,
    }),
  error: ( errors?: ErrorResponse[]) =>
    set({ loadingTeacher: false, errorTeacher: errors }),
  reset: () => set({ teachers: [], loadingTeacher: false, errorTeacher: null }),
});
