import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import NodePalette from '../../components/NodePalette/NodePalette';
import NodeConfigPanel from '../../components/NodeConfigPanel/NodeConfigPanel';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import { useWorkflowStore } from '../../store/workflowStore';
import api from '../../services/api';
import { addEdge, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import { Save, Play, ArrowLeft, Check, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;

  const {
    currentWorkflow,
    nodes,
    edges,
    selectedNode,
    setNodes,
    setEdges,
    setSelectedNode,
    fetchWorkflowById,
    saveWorkflow,
    updateSelectedNodeConfig
  } = useWorkflowStore();

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (id) {
      fetchWorkflowById(id);
    }
  }, [id]);

  const onNodesChange = useCallback(
    (changes) => setNodes(applyNodeChanges(changes, nodes)),
    [nodes, setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges(applyEdgeChanges(changes, edges)),
    [edges, setEdges]
  );

  const onConnect = useCallback(
    (connection) => setEdges(addEdge({ ...connection, animated: true }, edges)),
    [edges, setEdges]
  );

  const handleAddNodeFromPalette = (paletteItem) => {
    const newNode = {
      id: `node-${paletteItem.type}-${Date.now()}`,
      type: paletteItem.type,
      position: { x: 250 + (nodes.length * 40), y: 150 + (nodes.length * 30) },
      data: { ...paletteItem.data }
    };
    setNodes([...nodes, newNode]);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveWorkflow(id, { name: currentWorkflow?.name });
    setSaving(false);
    if (res.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }
  };

  const handleExecute = async () => {
    try {
      const res = await api.post(`/workflows/${id}/execute`, { inputs: {} });
      if (res.data.success) {
        router.push(`/executions/${res.data.executionId}`);
      }
    } catch (err) {
      alert(`Trigger failed: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="h-[calc(100vh-100px)] flex flex-col">
          {/* Top Bar Controls */}
          <div className="h-14 border-b border-dark-border px-4 flex items-center justify-between bg-dark-card rounded-t-2xl">
            <div className="flex items-center space-x-3">
              <Link href="/workflows" className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-dark-hover">
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h2 className="font-bold text-white text-sm">{currentWorkflow?.name || 'Workflow Editor'}</h2>
                <p className="text-[10px] text-gray-400">Version {currentWorkflow?.version || 1}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-3.5 py-1.5 bg-dark-hover hover:bg-gray-800 text-gray-200 border border-dark-border rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                {saving ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : saveSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Graph</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExecute}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition shadow-lg shadow-emerald-600/30"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Workflow</span>
              </button>
            </div>
          </div>

          {/* Editor Body */}
          <div className="flex-1 flex overflow-hidden rounded-b-2xl border-x border-b border-dark-border">
            {/* Left Node Palette */}
            <NodePalette onAddNode={handleAddNodeFromPalette} />

            {/* Central Canvas */}
            <div className="flex-1 relative">
              <WorkflowCanvas
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeSelect={(node) => setSelectedNode(node)}
              />
            </div>

            {/* Right Config Panel */}
            {selectedNode && (
              <NodeConfigPanel
                selectedNode={selectedNode}
                onClose={() => setSelectedNode(null)}
                onSaveConfig={(nodeId, updatedData) => {
                  updateSelectedNodeConfig(updatedData.config);
                  setSelectedNode(null);
                }}
              />
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
