import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { Settings, User, Shield, Key, Activity, Database, CheckCircle2, Lock } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [healthData, setHealthData] = useState(null);

  useEffect(() => {
    fetchHealth();
  }, []);

  const fetchHealth = async () => {
    try {
      const res = await api.get('/health');
      setHealthData(res.data);
    } catch (err) {
      console.warn('Health check failed');
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-6 max-w-4xl">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">System Settings & Health</h1>
            <p className="text-xs text-gray-400 mt-1">Profile overview, encryption status, and backend system health metrics</p>
          </div>

          {/* Profile Card */}
          <div className="glass-panel rounded-2xl p-6 border border-dark-border space-y-4">
            <h3 className="font-bold text-white text-base flex items-center">
              <User className="w-4 h-4 mr-2 text-indigo-400" /> Operator Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-gray-500 block">Operator Name</span>
                <span className="font-semibold text-gray-200">{user?.name || 'Operator'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Email Address</span>
                <span className="font-semibold text-gray-200">{user?.email || 'operator@agentflow.ai'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Assigned Role</span>
                <span className="font-semibold text-indigo-400 capitalize">{user?.role || 'operator'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Security Hashing</span>
                <span className="font-semibold text-emerald-400">Bcrypt Cost Factor 12</span>
              </div>
            </div>
          </div>

          {/* Security & Health Check Card */}
          <div className="glass-panel rounded-2xl p-6 border border-dark-border space-y-4">
            <h3 className="font-bold text-white text-base flex items-center">
              <Activity className="w-4 h-4 mr-2 text-emerald-400" /> System Diagnostics & AI Engines
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-dark-bg/60 border border-dark-border rounded-xl space-y-1">
                <span className="text-gray-400 font-semibold block">Database Status</span>
                <p className="text-emerald-400 font-bold flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  {healthData?.db?.connected ? 'Connected' : 'Active In-Memory Fallback'}
                </p>
                <span className="text-[10px] text-gray-500 block">Host: {healthData?.db?.host || 'localhost'}</span>
              </div>

              <div className="p-4 bg-dark-bg/60 border border-dark-border rounded-xl space-y-1">
                <span className="text-gray-400 font-semibold block">Queue Engine</span>
                <p className="text-indigo-400 font-bold flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  {healthData?.queue?.queueType || 'Async Queue'}
                </p>
                <span className="text-[10px] text-gray-500 block">BullMQ / ioredis substrate</span>
              </div>

              <div className="p-4 bg-dark-bg/60 border border-dark-border rounded-xl space-y-1">
                <span className="text-gray-400 font-semibold block">LangGraph Substrate</span>
                <p className="text-purple-400 font-bold capitalize">
                  {healthData?.langGraph || 'not-installed'}
                </p>
                <span className="text-[10px] text-gray-500 block">Orchestration Substrate Probe</span>
              </div>

              <div className="p-4 bg-dark-bg/60 border border-dark-border rounded-xl space-y-1">
                <span className="text-gray-400 font-semibold block">Credential Encryption</span>
                <p className="text-emerald-400 font-bold flex items-center">
                  <Lock className="w-3.5 h-3.5 mr-1" />
                  AES-256 CBC Encrypted
                </p>
                <span className="text-[10px] text-gray-500 block">Application key at rest</span>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
