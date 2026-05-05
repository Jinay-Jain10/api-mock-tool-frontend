import { create } from 'zustand';
import api from '../api';

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  isLoading: false,

  fetchWorkspaces: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/workspaces');
      set({ workspaces: data, isLoading: false });
    } catch (error) {
      console.error(error);
      set({ isLoading: false });
    }
  },

  fetchWorkspaceBySlug: async (slug) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/workspaces/${slug}`);
      set({ currentWorkspace: data, isLoading: false });
    } catch (error) {
      console.error(error);
      set({ isLoading: false });
    }
  },

  createWorkspace: async (name) => {
    const { data } = await api.post('/workspaces', { name });
    set((state) => ({ workspaces: [data, ...state.workspaces] }));
    return data;
  },

  deleteWorkspace: async (id) => {
    await api.delete(`/workspaces/${id}`);
    set((state) => ({
      workspaces: state.workspaces.filter((ws) => ws.id !== id),
    }));
  },
}));
