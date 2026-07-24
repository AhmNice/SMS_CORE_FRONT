import type {
  classArmInterface,
  classInterface,
  classState,
} from "../classStore";

export const createClassHelper = (
  set: (state: Partial<classState>) => void,
) => ({
  start: () => set({ classLoading: true, classError: null }),
  success: (
    payload: classInterface[] | classArmInterface[] | null,
    isArm = false,
  ) => {
    if (isArm) {
      set({
        classArms: (Array.isArray(payload)
          ? payload
          : []) as classArmInterface[],
        classLoading: false,
        classError: null,
      });
    } else {
      set({
        classes: (Array.isArray(payload) ? payload : []) as classInterface[],
        classLoading: false,
        classError: null,
      });
    }
  },
  error: (message: string) => set({ classLoading: false, classError: message }),
  reset: () =>
    set({ classes: [], classArms: [], classLoading: false, classError: null }),
});

export default createClassHelper;
