import { create } from 'zustand';
import api from '../services/api';

export const useWorkflowStore = create((set, get) => ({
  workflows: [],
  currentWorkflow: null,
  nodes: [],
  edges: [],
  selectedNode: null,
  isLoading: false,
  isSaving: false,
  error: null,

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setSelectedNode: (node) => set({ selectedNode: node }),

  fetchWorkflows: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get('/workflows', { params });
      set({ workflows: res.data.workflows, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch workflows', isLoading: false });
    }
  },

  fetchWorkflowById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get(`/workflows/${id}`);
      const wf = res.data.workflow;
      set({
        currentWorkflow: wf,
        nodes: wf.nodes || [],
        edges: wf.edges || [],
        isLoading: false
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch workflow details', isLoading: false });
    }
  },

  saveWorkflow: async (id, updateData) => {
    set({ isSaving: true, error: null });
    try {
      const { nodes, edges } = get();
      const payload = {
        nodes,
        edges,
        ...updateData
      };
      const res = await api.put(`/workflows/${id}`, payload);
      set({ currentWorkflow: res.data.workflow, isSaving: false });
      return { success: true, workflow: res.data.workflow };
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to save workflow', isSaving: false });
      return { success: false };
    }
  },

  updateSelectedNodeConfig: (configData) => {
    const { selectedNode, nodes } = get();
    if (!selectedNode) return;

    const updatedNodes = nodes.map(n => {
      if (n.id === selectedNode.id) {
        return {
          ...n,
          data: {
            ...n.data,
            config: {
              ...n.data.config,
              ...configData
            }
          }
        };
      }
      return n;
    });

    const updatedSelectedNode = updatedNodes.find(n => n.id === selectedNode.id);
    set({ nodes: updatedNodes, selectedNode: updatedSelectedNode });
  },

  generateFromPrompt: async (prompt) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/workflows/generate', { prompt });
      const generated = res.data.data;
      set({
        nodes: generated.nodes || [],
        edges: generated.edges || [],
        isLoading: false
      });
      return { success: true, data: generated };
    } catch (err) {
      set({ error: err.response?.data?.message || 'AI Generation failed', isLoading: false });
      return { success: false };
    }
  }
}));
