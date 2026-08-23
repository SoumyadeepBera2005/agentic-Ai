import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';
import MetricGrid from '../components/MetricGrid/MetricGrid';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { GitBranch, PlayCircle, Sparkles, Plus, ArrowRight, Activity, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentExecutions, setRecentExecutions] = useState([]);
  const [realtimeEvents, setRealtimeEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();

    const socket = getSocket();
    if (socket) {
      socket.on('global_execution_event', (evt) => {
        setRealtimeEvents(prev => [evt, ...prev.slice(0, 9)]);
      });
    }

    return () => {
      if (socket) {
        socket.off('global_execution_event');
      }
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/workflows/dashboard');
      if (res.data.success) {
        setStats(res.data.data);
        setRecentExecutions(res.data.data.recentExecutions || []);
      }
    } catch (err) {
      console.warn('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const getAgentBadgeColor = (agent) => {
    switch (agent) {
      case 'planner': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'execution': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'validation': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'recovery': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'monitoring': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Operator Dashboard</h1>
              <p className="text-xs text-gray-400 mt-1">Real-time status of agentic workflows and execution activity</p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/workflows/builder"
                className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Prompt Builder</span>
              </Link>
              <Link
                href="/workflows"
                className="px-4 py-2.5 bg-dark-card hover:bg-dark-hover border border-dark-border text-gray-200 text-xs font-semibold rounded-xl transition flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>New Workflow</span>
              </Link>
            </div>
          </div>

          {/* Metric Grid */}
          <MetricGrid stats={stats} />

          {/* Activity Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Executions Panel */}
            <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-dark-border flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <PlayCircle className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-base">Recent Execution Runs</h3>
                </div>
                <Link href="/executions" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1">
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300">
                  <thead className="border-b border-dark-border text-[11px] font-semibold uppercase text-gray-500">
                    <tr>
                      <th className="pb-3">Workflow Name</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Duration</th>
                      <th className="pb-3">Started</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-border">
                    {recentExecutions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">
                          No recent executions. Trigger a workflow to see activity.
                        </td>
                      </tr>
                    ) : (
                      recentExecutions.map((exec) => (
                        <tr key={exec._id} className="hover:bg-dark-hover/50 transition">
                          <td className="py-3.5 font-medium text-white">
                            {exec.workflowId?.name || 'Untitled Workflow'}
                          </td>
                          <td className="py-3.5">
                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${
                              exec.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                              exec.status === 'FAILED' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                              exec.status === 'RUNNING' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 animate-pulse' :
                              'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            }`}>
                              {exec.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-gray-400">
                            {exec.duration ? `${exec.duration}ms` : 'In Progress'}
                          </td>
                          <td className="py-3.5 text-gray-400">
                            {new Date(exec.createdAt).toLocaleTimeString()}
                          </td>
                          <td className="py-3.5 text-right">
                            <Link
                              href={`/executions/${exec._id}`}
                              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                            >
                              Timeline
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Real-time Socket.IO Agent Stream Feed */}
            <div className="glass-panel rounded-2xl p-6 border border-dark-border flex flex-col">
              <div className="flex items-center space-x-2 mb-4">
                <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                <h3 className="font-bold text-white text-base">Live Agent Event Stream</h3>
              </div>
              <p className="text-xs text-gray-400 mb-4">Broadcasted Socket.IO agent events across active workflow executions</p>

              <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px] pr-1">
                {realtimeEvents.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-500 border border-dashed border-dark-border rounded-xl">
                    Waiting for live agent events...
                  </div>
                ) : (
                  realtimeEvents.map((evt, idx) => (
                    <div key={idx} className="p-3 bg-dark-bg/60 border border-dark-border rounded-xl text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getAgentBadgeColor(evt.agent)}`}>
                          {evt.agent}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(evt.createdAt || Date.now()).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-gray-200 text-xs font-medium leading-snug">{evt.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
