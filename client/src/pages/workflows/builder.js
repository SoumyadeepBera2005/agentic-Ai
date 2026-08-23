import { useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import api from '../../services/api';
import { useWorkflowStore } from '../../store/workflowStore';
import { Sparkles, Save, ArrowRight, RefreshCw, Zap, CheckCircle } from 'lucide-react';

export default function AIWorkflowBuilderPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('Extract incoming invoices from Gmail, summarize key items with AI, and post alert to Slack channel #billing');
  const [isGenerating, setIsGenerating] = useState(false);
  const [engineUsed, setEngineUsed] = useState(null);
  const [workflowName, setWorkflowName] = useState('');

  const { nodes, edges, setNodes, setEdges } = useWorkflowStore();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      const res = await api.post('/workflows/generate', { prompt });
      if (res.data.success) {
        const graph = res.data.data;
        setNodes(graph.nodes || []);
        setEdges(graph.edges || []);
        setWorkflowName(graph.name || 'AI Generated Automation');
        setEngineUsed(graph.generationEngine || 'openrouter');
      }
    } catch (err) {
      alert('AI Generation error: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAndEdit = async () => {
    if (nodes.length === 0) return;
    try {
      const res = await api.post('/workflows', {
        name: workflowName || 'AI Generated Automation',
        description: `Generated from prompt: "${prompt}"`,
        nodes,
        edges,
        status: 'active',
        tags: ['ai-generated']
      });
      if (res.data.success) {
        router.push(`/workflows/${res.data.workflow._id}`);
      }
    } catch (err) {
      alert('Failed to save generated workflow');
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="h-[calc(100vh-100px)] flex flex-col space-y-4">
          {/* Prompt Control Header */}
          <div className="glass-panel p-4 rounded-2xl border border-dark-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h2 className="font-bold text-white text-base">Prompt-to-Workflow Engine</h2>
              </div>
              {engineUsed && (
                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30 flex items-center space-x-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Engine: {engineUsed}</span>
                </span>
              )}
            </div>

            <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your automation in plain English (e.g. Read emails, parse with AI, post to Slack)..."
                className="flex-1 bg-dark-bg border border-dark-border rounded-xl px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={isGenerating}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 flex-shrink-0"
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Graph</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Canvas Preview Area */}
          <div className="flex-1 bg-dark-card rounded-2xl border border-dark-border relative overflow-hidden flex flex-col">
            <div className="h-12 border-b border-dark-border px-4 flex items-center justify-between bg-dark-bg/60">
              <span className="text-xs font-semibold text-gray-400">Interactive Canvas Preview</span>
              {nodes.length > 0 && (
                <button
                  onClick={handleSaveAndEdit}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-md flex items-center space-x-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save & Open Editor</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              )}
            </div>

            <div className="flex-1">
              {nodes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                  <Zap className="w-12 h-12 text-indigo-400/40 mb-3" />
                  <p className="text-sm font-bold text-gray-300">No Graph Generated Yet</p>
                  <p className="text-xs text-gray-500 max-w-sm mt-1">
                    Enter a prompt above and click "Generate Graph" to synthesize a complete visual workflow.
                  </p>
                </div>
              ) : (
                <WorkflowCanvas
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={() => {}}
                  onEdgesChange={() => {}}
                  onConnect={() => {}}
                  onNodeSelect={() => {}}
                />
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
