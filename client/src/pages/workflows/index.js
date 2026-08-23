import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { GitBranch, Plus, Search, Sparkles, Play, Copy, Trash2, Edit3, Tag } from 'lucide-react';

export default function WorkflowsListPage() {
  const [workflows, setWorkflows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchWorkflows();
  }, [search]);

  const fetchWorkflows = async () => {
    setLoading(true);
    try {
      const res = await api.get('/workflows', { params: { search } });
      if (res.data.success) {
        setWorkflows(res.data.workflows || []);
      }
    } catch (err) {
      console.warn('Failed to fetch workflows');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/workflows', {
        name,
        description,
        status: 'draft',
        nodes: [
          {
            id: 'node-trigger-1',
            type: 'trigger',
            position: { x: 150, y: 150 },
            data: { label: 'Manual Trigger', triggerType: 'manual' }
          }
        ],
        edges: []
      });
      if (res.data.success) {
        setShowCreateModal(false);
        setName('');
        setDescription('');
        fetchWorkflows();
      }
    } catch (err) {
      console.warn('Failed to create workflow');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/workflows/${id}/duplicate`);
      fetchWorkflows();
    } catch (err) {
      console.warn('Failed to duplicate workflow');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    try {
      await api.delete(`/workflows/${id}`);
      fetchWorkflows();
    } catch (err) {
      console.warn('Failed to delete workflow');
    }
  };

  const handleExecute = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/execute`, { inputs: {} });
      if (res.data.success) {
        window.location.href = `/executions/${res.data.executionId}`;
      }
    } catch (err) {
      alert(`Execution failed to queue: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Workflows</h1>
              <p className="text-xs text-gray-400 mt-1">Manage, edit, and trigger your visual automation workflows</p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/workflows/builder"
                className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Builder</span>
              </Link>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Workflow</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workflows by name..."
              className="w-full bg-dark-card border border-dark-border rounded-xl pl-10 pr-4 py-2 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Workflow Cards Grid */}
          {loading ? (
            <div className="py-12 text-center text-xs text-gray-500">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center border border-dark-border">
              <GitBranch className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white">No workflows created yet</h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto mt-1 mb-6">
                Start by describing your desired automation in natural language using the AI Builder or create a manual graph.
              </p>
              <Link
                href="/workflows/builder"
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                <Sparkles className="w-4 h-4" />
                <span>Try AI Prompt Generator</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {workflows.map((wf) => (
                <div key={wf._id} className="glass-panel rounded-2xl p-5 border border-dark-border flex flex-col justify-between glass-panel-hover">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        wf.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                        wf.status === 'paused' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                        'bg-gray-500/10 text-gray-400 border-gray-500/30'
                      }`}>
                        {wf.status}
                      </span>
                      <span className="text-[10px] text-gray-500">v{wf.version || 1}</span>
                    </div>

                    <h3 className="font-bold text-white text-base truncate mb-1">{wf.name}</h3>
                    <p className="text-xs text-gray-400 line-clamp-2 mb-4">{wf.description || 'No description provided.'}</p>

                    <div className="flex items-center space-x-2 text-[11px] text-gray-500 mb-4">
                      <span>{wf.nodes?.length || 0} Nodes</span>
                      <span>•</span>
                      <span>{wf.edges?.length || 0} Connections</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-dark-border flex items-center justify-between">
                    <button
                      onClick={() => handleExecute(wf._id)}
                      className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Run</span>
                    </button>

                    <div className="flex items-center space-x-2">
                      <Link
                        href={`/workflows/${wf._id}`}
                        className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-dark-hover rounded-lg transition"
                        title="Edit Canvas"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDuplicate(wf._id)}
                        className="p-1.5 text-gray-400 hover:text-purple-400 hover:bg-dark-hover rounded-lg transition"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(wf._id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-dark-hover rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Create Modal */}
          {showCreateModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-dark-card border border-dark-border rounded-2xl p-6 glass-panel shadow-2xl space-y-4">
                <h3 className="text-base font-bold text-white">Create New Workflow</h3>
                <form onSubmit={handleCreate} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Workflow Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Lead Invoice Processing"
                      className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-400 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Short summary of what this automation accomplishes"
                      className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="flex items-center justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 text-gray-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30"
                    >
                      Create Canvas
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
