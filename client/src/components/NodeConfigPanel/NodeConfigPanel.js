import { useState, useEffect } from 'react';
import { X, Sliders, Save } from 'lucide-react';

export default function NodeConfigPanel({ selectedNode, onClose, onSaveConfig }) {
  const [config, setConfig] = useState({});
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (selectedNode) {
      setLabel(selectedNode.data?.label || '');
      setConfig(selectedNode.data?.config || {});
    }
  }, [selectedNode]);

  if (!selectedNode) return null;

  const handleChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSaveConfig(selectedNode.id, { label, config });
  };

  const provider = selectedNode.data?.provider;
  const nodeType = selectedNode.type;

  return (
    <div className="w-80 bg-dark-card border-l border-dark-border flex flex-col h-full glass-panel shadow-2xl">
      {/* Panel Header */}
      <div className="p-4 border-b border-dark-border flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Node Inspector</h3>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Configuration Form Body */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto text-xs">
        <div>
          <label className="block font-medium text-gray-400 mb-1">Node Display Label</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Gmail Parameters */}
        {provider === 'gmail' && (
          <>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Recipient Email (To)</label>
              <input
                type="email"
                value={config.to || ''}
                onChange={(e) => handleChange('to', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Email Subject</label>
              <input
                type="text"
                value={config.subject || ''}
                onChange={(e) => handleChange('subject', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Email Body</label>
              <textarea
                rows={4}
                value={config.body || ''}
                onChange={(e) => handleChange('body', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </>
        )}

        {/* Slack Parameters */}
        {provider === 'slack' && (
          <>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Slack Channel</label>
              <input
                type="text"
                value={config.channel || ''}
                onChange={(e) => handleChange('channel', e.target.value)}
                placeholder="#general"
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Message Template</label>
              <textarea
                rows={4}
                value={config.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </>
        )}

        {/* Discord Parameters */}
        {provider === 'discord' && (
          <>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Channel ID / Name</label>
              <input
                type="text"
                value={config.channelId || ''}
                onChange={(e) => handleChange('channelId', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Discord Message</label>
              <textarea
                rows={4}
                value={config.message || ''}
                onChange={(e) => handleChange('message', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </>
        )}

        {/* Google Sheets Parameters */}
        {provider === 'google-sheets' && (
          <>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Spreadsheet ID</label>
              <input
                type="text"
                value={config.spreadsheetId || ''}
                onChange={(e) => handleChange('spreadsheetId', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Target Range (e.g. Sheet1!A1:D1)</label>
              <input
                type="text"
                value={config.range || ''}
                onChange={(e) => handleChange('range', e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </>
        )}

        {/* AI Node Parameters */}
        {nodeType === 'ai' && (
          <div>
            <label className="block font-medium text-gray-400 mb-1">AI Prompt Instruction</label>
            <textarea
              rows={5}
              value={config.prompt || ''}
              onChange={(e) => handleChange('prompt', e.target.value)}
              placeholder="e.g. Extract invoice amount and verify company name"
              className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {/* Condition Parameters */}
        {nodeType === 'condition' && (
          <>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Evaluate Field</label>
              <input
                type="text"
                value={config.field || ''}
                onChange={(e) => handleChange('field', e.target.value)}
                placeholder="status"
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-400 mb-1">Equals Value</label>
              <input
                type="text"
                value={config.equals || ''}
                onChange={(e) => handleChange('equals', e.target.value)}
                placeholder="success"
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </>
        )}
      </div>

      {/* Save Action */}
      <div className="p-4 border-t border-dark-border">
        <button
          onClick={handleSave}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition shadow-lg shadow-indigo-600/30"
        >
          <Save className="w-4 h-4" />
          <span>Apply Changes</span>
        </button>
      </div>
    </div>
  );
}
