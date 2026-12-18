import { create } from 'zustand';

interface AppointmentStoreState {
  appointments: any[];
  hasLoaded: boolean;
  setAppointments: (appointments: any[]) => void;
  clearAppointments: () => void;
}

export const useAppointmentStore = create<AppointmentStoreState>((set) => ({
  appointments: [],
  hasLoaded: false,
  setAppointments: (appointments) =>
    set({
      appointments: Array.isArray(appointments) ? appointments : [],
      hasLoaded: true,
    }),
  clearAppointments: () => set({ appointments: [], hasLoaded: false }),
}));
