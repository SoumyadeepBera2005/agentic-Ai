import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { PlayCircle, Filter, ArrowRight, Clock, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function ExecutionsListPage() {
  const [executions, setExecutions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExecutions();

    const socket = getSocket();
    if (socket) {
      socket.on('global_execution_event', () => {
        fetchExecutions();
      });
    }

    return () => {
      if (socket) socket.off('global_execution_event');
    };
  }, [statusFilter]);

  const fetchExecutions = async () => {
    try {
      const res = await api.get('/executions', { params: { status: statusFilter } });
      if (res.data.success) {
        setExecutions(res.data.executions || []);
      }
    } catch (err) {
      console.warn('Failed to fetch executions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Execution History</h1>
              <p className="text-xs text-gray-400 mt-1">Audit log of all triggered agent workflow runs</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center space-x-3">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">All Statuses</option>
                <option value="RUNNING">RUNNING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="FAILED">FAILED</option>
                <option value="PAUSED">PAUSED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {/* Executions Table */}
          <div className="glass-panel rounded-2xl p-6 border border-dark-border">
            {loading ? (
              <div className="py-12 text-center text-xs text-gray-500">Loading executions...</div>
            ) : executions.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-500">No execution runs found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300">
                  <thead className="border-b border-dark-border text-[11px] font-semibold uppercase text-gray-500">
                    <tr>
                      <th className="pb-3">Execution ID</th>
                      <th className="pb-3">Workflow Name</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Retries</th>
                      <th className="pb-3">Duration</th>
                      <th className="pb-3">Started At</th>
                      <th className="pb-3 text-right">Audit Log</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-border">
                    {executions.map((exec) => (
                      <tr key={exec._id} className="hover:bg-dark-hover/50 transition">
                        <td className="py-3.5 font-mono text-[11px] text-gray-400">
                          {exec._id.substring(0, 8)}...
                        </td>
                        <td className="py-3.5 font-semibold text-white">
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
                          {exec.retryCount || 0}
                        </td>
                        <td className="py-3.5 text-gray-400">
                          {exec.duration ? `${exec.duration}ms` : 'In Progress'}
                        </td>
                        <td className="py-3.5 text-gray-400">
                          {new Date(exec.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href={`/executions/${exec._id}`}
                            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center justify-end space-x-1"
                          >
                            <span>Inspect Timeline</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
