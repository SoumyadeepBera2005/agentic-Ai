import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { ArrowLeft, Pause, Play, XCircle, Activity, CheckCircle2, AlertTriangle, Clock, Terminal } from 'lucide-react';

export default function ExecutionDetailsPage() {
  const router = useRouter();
  const { id } = router.query;

  const [execution, setExecution] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchData();

      const socket = getSocket();
      if (socket) {
        socket.emit('join_execution', id);
        socket.on('execution_event', (eventData) => {
          setTimeline(prev => [...prev, eventData]);
          // Refresh execution document state
          fetchExecutionDoc();
        });
      }

      return () => {
        if (socket) {
          socket.emit('leave_execution', id);
          socket.off('execution_event');
        }
      };
    }
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchExecutionDoc(), fetchTimelineLogs()]);
    setLoading(false);
  };

  const fetchExecutionDoc = async () => {
    try {
      const res = await api.get(`/executions/${id}`);
      if (res.data.success) {
        setExecution(res.data.execution);
      }
    } catch (err) {
      console.warn('Failed to fetch execution');
    }
  };

  const fetchTimelineLogs = async () => {
    try {
      const res = await api.get(`/executions/${id}/timeline`);
      if (res.data.success) {
        setTimeline(res.data.timeline || []);
      }
    } catch (err) {
      console.warn('Failed to fetch timeline');
    }
  };

  const handlePause = async () => {
    try {
      await api.post(`/executions/${id}/pause`);
      fetchData();
    } catch (err) {
      alert('Pause failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleResume = async () => {
    try {
      await api.post(`/executions/${id}/resume`);
      fetchData();
    } catch (err) {
      alert('Resume failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCancel = async () => {
    try {
      await api.post(`/executions/${id}/cancel`);
      fetchData();
    } catch (err) {
      alert('Cancel failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const getAgentBadge = (agent) => {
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
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <Link href="/executions" className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-dark-hover">
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">
                  {execution?.workflowId?.name || 'Execution Run'}
                </h1>
                <p className="text-xs text-gray-400 font-mono">ID: {id}</p>
              </div>
            </div>

            {/* Execution Status & Controls */}
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase border ${
                execution?.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                execution?.status === 'FAILED' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                execution?.status === 'RUNNING' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 animate-pulse' :
                'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {execution?.status || 'PENDING'}
              </span>

              {execution?.status === 'RUNNING' && (
                <button
                  onClick={handlePause}
                  className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-semibold flex items-center space-x-1.5"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </button>
              )}

              {execution?.status === 'PAUSED' && (
                <button
                  onClick={handleResume}
                  className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold flex items-center space-x-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Resume</span>
                </button>
              )}

              {(execution?.status === 'RUNNING' || execution?.status === 'PAUSED') && (
                <button
                  onClick={handleCancel}
                  className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold flex items-center space-x-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </div>

          {/* Timeline Feed & Meta Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Audit Log Feed */}
            <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-dark-border space-y-4">
              <div className="flex items-center justify-between border-b border-dark-border pb-4">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-base">Agent Timeline & Socket.IO Events</h3>
                </div>
                <span className="text-xs text-gray-500">{timeline.length} events logged</span>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {timeline.length === 0 ? (
                  <p className="text-center py-8 text-xs text-gray-500">No agent logs generated yet.</p>
                ) : (
                  timeline.map((log, idx) => (
                    <div key={idx} className="p-4 bg-dark-bg/80 border border-dark-border rounded-xl text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${getAgentBadge(log.agent)}`}>
                            {log.agent}
                          </span>
                          {log.nodeId && (
                            <span className="text-[10px] text-gray-500 font-mono">Node: {log.nodeId}</span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500">
                          {new Date(log.createdAt || Date.now()).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-gray-200 leading-snug font-medium">{log.message}</p>
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <pre className="p-2 bg-dark-card border border-dark-border rounded text-[10px] text-indigo-300 overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Run Snapshot & Metadata */}
            <div className="glass-panel rounded-2xl p-6 border border-dark-border space-y-5">
              <h3 className="font-bold text-white text-base border-b border-dark-border pb-3">Execution Summary</h3>
              
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-500 block">Duration</span>
                  <span className="font-semibold text-gray-200">{execution?.duration ? `${execution.duration}ms` : 'Running...'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Retries Count</span>
                  <span className="font-semibold text-gray-200">{execution?.retryCount || 0}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Started Time</span>
                  <span className="font-semibold text-gray-200">{execution?.startTime ? new Date(execution.startTime).toLocaleString() : 'N/A'}</span>
                </div>
                {execution?.error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl space-y-1">
                    <span className="font-bold text-red-400 block">Failure Reason</span>
                    <p className="text-[11px] text-red-300">{execution.error.message}</p>
                    <span className="text-[10px] text-red-400 uppercase font-mono block">Category: {execution.error.category}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
