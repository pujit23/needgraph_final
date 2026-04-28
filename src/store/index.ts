import { create } from 'zustand';
import type { Need, Alert, Prediction, Volunteer, UrgencyLevel } from '../types';
import {
  needs as mockNeeds,
  alerts as mockAlerts,
  predictions as mockPredictions,
  volunteers as mockVolunteers,
} from '../data/mockData';

// ─── NEEDS STORE ────────────────────────────────────────
interface NeedsState {
  needs: Need[];
  selectedWard: number | null;
  dateRange: [Date, Date];
  addNeed: (need: Need) => void;
  setSelectedWard: (wardId: number | null) => void;
  setDateRange: (range: [Date, Date]) => void;
  getActiveNeeds: () => Need[];
  getNeedsByWard: (wardId: number) => Need[];
  getTotalActive: () => number;
}

export const useNeedsStore = create<NeedsState>((set, get) => ({
  needs: mockNeeds,
  selectedWard: null,
  dateRange: [new Date(Date.now() - 30 * 86400000), new Date()],
  addNeed: (need) => set((state) => ({ needs: [need, ...state.needs] })),
  setSelectedWard: (wardId) => set({ selectedWard: wardId }),
  setDateRange: (range) => set({ dateRange: range }),
  getActiveNeeds: () => get().needs.filter((n) => n.status === 'Active'),
  getNeedsByWard: (wardId) => get().needs.filter((n) => n.wardId === wardId),
  getTotalActive: () => get().needs.filter((n) => n.status === 'Active').length,
}));

// ─── ALERTS STORE ───────────────────────────────────────
interface AlertsState {
  alerts: Alert[];
  filter: UrgencyLevel | 'All';
  addAlert: (alert: Alert) => void;
  setFilter: (filter: UrgencyLevel | 'All') => void;
  resolveAlert: (id: string) => void;
  assignVolunteer: (alertId: string, volunteerName: string) => void;
  getCriticalCount: () => number;
}

export const useAlertsStore = create<AlertsState>((set, get) => ({
  alerts: mockAlerts,
  filter: 'All',
  addAlert: (alert) => set((state) => ({ alerts: [alert, ...state.alerts] })),
  setFilter: (filter) => set({ filter }),
  resolveAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status: 'Resolved' as const } : a)),
    })),
  assignVolunteer: (alertId, volunteerName) =>
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === alertId ? { ...a, status: 'Assigned' as const, assignedVolunteer: volunteerName } : a
      ),
    })),
  getCriticalCount: () => get().alerts.filter((a) => a.urgency === 'Critical' && a.status !== 'Resolved').length,
}));

// ─── PREDICTIONS STORE ──────────────────────────────────
interface PredictionsState {
  predictions: Prediction[];
  addPrediction: (prediction: Prediction) => void;
}

export const usePredictionsStore = create<PredictionsState>((set) => ({
  predictions: mockPredictions,
  addPrediction: (prediction) =>
    set((state) => ({ predictions: [prediction, ...state.predictions] })),
}));

// ─── VOLUNTEERS STORE ───────────────────────────────────
interface VolunteersState {
  volunteers: Volunteer[];
  selectedVolunteer: Volunteer | null;
  searchQuery: string;
  filterSkill: string;
  filterStatus: string;
  setSelectedVolunteer: (vol: Volunteer | null) => void;
  setSearchQuery: (query: string) => void;
  setFilterSkill: (skill: string) => void;
  setFilterStatus: (status: string) => void;
  getDeployedCount: () => number;
  getFilteredVolunteers: () => Volunteer[];
}

export const useVolunteersStore = create<VolunteersState>((set, get) => ({
  volunteers: mockVolunteers,
  selectedVolunteer: null,
  searchQuery: '',
  filterSkill: 'All',
  filterStatus: 'All',
  setSelectedVolunteer: (vol) => set({ selectedVolunteer: vol }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilterSkill: (skill) => set({ filterSkill: skill }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  getDeployedCount: () => get().volunteers.filter((v) => v.status === 'Deployed').length,
  getFilteredVolunteers: () => {
    const { volunteers, searchQuery, filterSkill, filterStatus } = get();
    return volunteers.filter((v) => {
      const matchesSearch = v.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSkill = filterSkill === 'All' || v.skills.includes(filterSkill);
      const matchesStatus = filterStatus === 'All' || v.status === filterStatus;
      return matchesSearch && matchesSkill && matchesStatus;
    });
  },
}));

// ─── UI STORE ───────────────────────────────────────────
interface UIState {
  sidebarOpen: boolean;
  darkMode: boolean;
  toggleSidebar: () => void;
  toggleDarkMode: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  darkMode: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
