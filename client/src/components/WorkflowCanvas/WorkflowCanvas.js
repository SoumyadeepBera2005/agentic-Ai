import { useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  addEdge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Mail, MessageSquare, Disc, FileSpreadsheet, Sparkles, GitCommit, Zap } from 'lucide-react';

// Custom Node Components
const TriggerNode = ({ data, selected }) => (
  <div className={`px-4 py-3 rounded-xl bg-dark-card border transition shadow-xl flex items-center space-x-3 ${selected ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-amber-500/40'}`}>
    <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
      <Zap className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[10px] text-amber-400 font-bold tracking-wider uppercase">Trigger</p>
      <p className="text-xs font-semibold text-white">{data.label}</p>
    </div>
    <Handle type="source" position={Position.Right} className="!bg-amber-400 !w-3 !h-3" />
  </div>
);

const IntegrationNode = ({ data, selected }) => {
  const getIcon = () => {
    switch (data.provider) {
      case 'gmail': return <Mail className="w-4 h-4 text-red-400" />;
      case 'slack': return <MessageSquare className="w-4 h-4 text-purple-400" />;
      case 'discord': return <Disc className="w-4 h-4 text-indigo-400" />;
      case 'google-sheets': return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
      default: return <Zap className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className={`px-4 py-3 rounded-xl bg-dark-card border transition shadow-xl flex items-center space-x-3 ${selected ? 'border-indigo-400 ring-2 ring-indigo-400/20' : 'border-dark-border'}`}>
      <Handle type="target" position={Position.Left} className="!bg-indigo-400 !w-3 !h-3" />
      <div className="p-2 rounded-lg bg-indigo-500/20">
        {getIcon()}
      </div>
      <div>
        <p className="text-[10px] text-indigo-400 font-bold tracking-wider uppercase">{data.provider || 'Integration'}</p>
        <p className="text-xs font-semibold text-white">{data.label}</p>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-indigo-400 !w-3 !h-3" />
    </div>
  );
};

const AINode = ({ data, selected }) => (
  <div className={`px-4 py-3 rounded-xl bg-dark-card border transition shadow-xl flex items-center space-x-3 ${selected ? 'border-blue-400 ring-2 ring-blue-400/20' : 'border-blue-500/40'}`}>
    <Handle type="target" position={Position.Left} className="!bg-blue-400 !w-3 !h-3" />
    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
      <Sparkles className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[10px] text-blue-400 font-bold tracking-wider uppercase">AI Agent</p>
      <p className="text-xs font-semibold text-white">{data.label}</p>
    </div>
    <Handle type="source" position={Position.Right} className="!bg-blue-400 !w-3 !h-3" />
  </div>
);

const ConditionNode = ({ data, selected }) => (
  <div className={`px-4 py-3 rounded-xl bg-dark-card border transition shadow-xl flex items-center space-x-3 ${selected ? 'border-cyan-400 ring-2 ring-cyan-400/20' : 'border-cyan-500/40'}`}>
    <Handle type="target" position={Position.Left} className="!bg-cyan-400 !w-3 !h-3" />
    <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
      <GitCommit className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">Condition</p>
      <p className="text-xs font-semibold text-white">{data.label}</p>
    </div>
    <Handle type="source" position={Position.Right} className="!bg-cyan-400 !w-3 !h-3" />
  </div>
);

export default function WorkflowCanvas({ nodes, edges, onNodesChange, onEdgesChange, onConnect, onNodeSelect }) {
  const nodeTypes = useMemo(() => ({
    trigger: TriggerNode,
    integration: IntegrationNode,
    ai: AINode,
    condition: ConditionNode
  }), []);

  return (
    <div className="w-full h-full bg-dark-bg relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => onNodeSelect(node)}
        nodeTypes={nodeTypes}
        fitView
        defaultEdgeOptions={{ animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }}
      >
        <Background color="#1f2937" gap={20} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
