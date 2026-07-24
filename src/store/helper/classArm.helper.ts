import type { ClassArm, classArmState } from "../classArmStore";

export const createClassArmHelper = (
  set: (state: Partial<classArmState>) => void,
) => ({
  start: () => set({ classArmLoading: true, classArmError: null }),
  success: (payload: ClassArm[] | null) =>
    set({
      classArms: payload || [],
      classArmLoading: false,
      classArmError: null,
    }),
  error: (error: string) =>
    set({ classArmLoading: false, classArmError: error }),
});
