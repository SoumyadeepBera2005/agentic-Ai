import { Mail, MessageSquare, Disc, FileSpreadsheet, Sparkles, GitCommit, Zap } from 'lucide-react';

export default function NodePalette({ onAddNode }) {
  const paletteItems = [
    {
      type: 'trigger',
      label: 'Webhook Trigger',
      icon: Zap,
      color: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
      data: { label: 'Webhook Trigger', triggerType: 'webhook', config: { path: '/webhook' } }
    },
    {
      type: 'integration',
      provider: 'gmail',
      action: 'send_email',
      label: 'Send Gmail Email',
      icon: Mail,
      color: 'border-red-500/30 text-red-400 bg-red-500/10',
      data: { label: 'Send Gmail', provider: 'gmail', action: 'send_email', config: { to: 'recipient@example.com', subject: 'Notification' } }
    },
    {
      type: 'integration',
      provider: 'slack',
      action: 'post_message',
      label: 'Post to Slack',
      icon: MessageSquare,
      color: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
      data: { label: 'Post to Slack', provider: 'slack', action: 'post_message', config: { channel: '#general', message: 'Workflow update' } }
    },
    {
      type: 'integration',
      provider: 'discord',
      action: 'post_message',
      label: 'Post to Discord',
      icon: Disc,
      color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
      data: { label: 'Post to Discord', provider: 'discord', action: 'post_message', config: { channelId: 'general', message: 'Alert' } }
    },
    {
      type: 'integration',
      provider: 'google-sheets',
      action: 'append_row',
      label: 'Append Google Sheet',
      icon: FileSpreadsheet,
      color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
      data: { label: 'Append Google Sheet', provider: 'google-sheets', action: 'append_row', config: { spreadsheetId: 'sheet1', range: 'A1:D1' } }
    },
    {
      type: 'ai',
      label: 'AI Step Processor',
      icon: Sparkles,
      color: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
      data: { label: 'AI Step Processor', action: 'ai_process', config: { prompt: 'Analyze payload' } }
    },
    {
      type: 'condition',
      label: 'Branch Condition',
      icon: GitCommit,
      color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
      data: { label: 'Branch Condition', config: { field: 'status', equals: 'success' } }
    }
  ];

  return (
    <div className="w-64 bg-dark-card border-r border-dark-border p-4 flex flex-col h-full">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Node Palette</h3>
      <p className="text-xs text-gray-500 mb-4">Click any component below to append it to your active canvas.</p>
      
      <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
        {paletteItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onAddNode(item)}
              className={`w-full flex items-center p-3 rounded-lg border text-left text-xs font-medium transition hover:scale-[1.02] ${item.color}`}
            >
              <Icon className="w-4 h-4 mr-3 flex-shrink-0" />
              <span className="truncate text-gray-200">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
