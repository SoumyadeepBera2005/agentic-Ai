import { useState, useEffect } from 'react';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';
import api from '../services/api';
import { Mail, MessageSquare, Disc, FileSpreadsheet, ShieldCheck, AlertTriangle, Link2, CheckCircle2, RefreshCw, Key } from 'lucide-react';

export default function IntegrationsPage() {
  const [integrationsStatus, setIntegrationsStatus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get('/integrations/status');
      if (res.data.success) {
        setIntegrationsStatus(res.data.status || []);
      }
    } catch (err) {
      console.warn('Failed to fetch integration status');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectOAuth = async (provider) => {
    try {
      const res = await api.get(`/integrations/oauth/${provider}/start`);
      if (res.data.success && res.data.authUrl) {
        // Trigger simulated/actual OAuth flow
        window.location.href = res.data.authUrl;
      }
    } catch (err) {
      alert(`OAuth initiation error for ${provider}`);
    }
  };

  const handleConnectManual = async (provider) => {
    const apiKey = prompt(`Enter API Key / Token for ${provider}:`);
    if (!apiKey) return;

    try {
      await api.post('/integrations', {
        provider,
        credentials: { apiKey, connectedAt: new Date() },
        scopes: ['full_access']
      });
      fetchStatus();
    } catch (err) {
      alert('Failed to save credentials');
    }
  };

  const handleDisconnect = async (provider) => {
    if (!confirm(`Disconnect ${provider} integration?`)) return;
    try {
      await api.post(`/integrations/${provider}/disconnect`);
      fetchStatus();
    } catch (err) {
      alert('Disconnect failed');
    }
  };

  const providersConfig = [
    {
      provider: 'gmail',
      title: 'Gmail API',
      description: 'Send automated emails, parse inbox queries, and read attachments.',
      icon: Mail,
      color: 'border-red-500/30 text-red-400 bg-red-500/10'
    },
    {
      provider: 'slack',
      title: 'Slack Webhooks & Bots',
      description: 'Post automated messages, channel updates, and receive event webhooks.',
      icon: MessageSquare,
      color: 'border-purple-500/30 text-purple-400 bg-purple-500/10'
    },
    {
      provider: 'discord',
      title: 'Discord Bot API',
      description: 'Send notifications to Discord servers, post webhooks, and trigger bot actions.',
      icon: Disc,
      color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10'
    },
    {
      provider: 'google-sheets',
      title: 'Google Sheets API',
      description: 'Append rows, write cell ranges, and read spreadsheet metadata.',
      icon: FileSpreadsheet,
      color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
    }
  ];

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Third-Party Integrations</h1>
            <p className="text-xs text-gray-400 mt-1">Connect Gmail, Slack, Discord, and Google Sheets with AES-256 encrypted OAuth tokens</p>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {providersConfig.map((item) => {
              const Icon = item.icon;
              const statusObj = integrationsStatus.find(s => s.provider === item.provider);
              const isConnected = statusObj?.isConnected || false;

              return (
                <div key={item.provider} className="glass-panel rounded-2xl p-6 border border-dark-border flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-3 rounded-xl ${item.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-base">{item.title}</h3>
                          <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">OAuth 2.0 Provider</span>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border flex items-center space-x-1 ${
                        isConnected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-gray-500/10 text-gray-400 border-gray-500/30'
                      }`}>
                        {isConnected ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            <span>Connected</span>
                          </>
                        ) : (
                          <span>Disconnected</span>
                        )}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 leading-relaxed mb-4">{item.description}</p>
                  </div>

                  <div className="pt-4 border-t border-dark-border flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">
                      {isConnected ? 'Tokens encrypted at rest' : 'Action required'}
                    </span>

                    <div className="flex items-center space-x-2">
                      {isConnected ? (
                        <button
                          onClick={() => handleDisconnect(item.provider)}
                          className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-semibold transition"
                        >
                          Disconnect
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleConnectManual(item.provider)}
                            className="px-3 py-1.5 bg-dark-hover hover:bg-gray-800 text-gray-300 border border-dark-border rounded-xl text-xs font-semibold flex items-center space-x-1 transition"
                            title="Set API Key"
                          >
                            <Key className="w-3.5 h-3.5" />
                            <span>API Key</span>
                          </button>
                          <button
                            onClick={() => handleConnectOAuth(item.provider)}
                            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>OAuth Connect</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
