const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const Workflow = require('../models/Workflow');
const { emitExecutionEvent } = require('../config/socket');

const createExecution = async (ownerId, workflowId, initialInputs = {}) => {
  const workflow = await Workflow.findOne({ _id: workflowId, owner: ownerId });
  if (!workflow) {
    const error = new Error('Workflow not found');
    error.statusCode = 404;
    throw error;
  }

  const execution = await Execution.create({
    workflowId: workflow._id,
    owner: ownerId,
    snapshot: {
      name: workflow.name,
      triggerConfig: workflow.triggerConfig,
      nodes: workflow.nodes,
      edges: workflow.edges,
      version: workflow.version
    },
    status: 'PENDING',
    inputs: initialInputs,
    startTime: new Date()
  });

  return execution;
};

const getExecutionById = async (ownerId, executionId) => {
  const execution = await Execution.findOne({ _id: executionId, owner: ownerId }).populate('workflowId', 'name description');
  if (!execution) {
    const error = new Error('Execution run not found');
    error.statusCode = 404;
    throw error;
  }
  return execution;
};

const listExecutions = async (ownerId, { workflowId, status, page = 1, limit = 15 }) => {
  const query = { owner: ownerId };
  if (workflowId) query.workflowId = workflowId;
  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const executions = await Execution.find(query)
    .populate('workflowId', 'name')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Execution.countDocuments(query);

  return {
    executions,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    }
  };
};

const addExecutionLog = async ({ executionId, workflowId, nodeId, agent, level = 'info', message, metadata = {} }) => {
  const log = await ExecutionLog.create({
    executionId,
    workflowId,
    nodeId,
    agent,
    level,
    message,
    metadata
  });

  // Broadcast real-time Socket.IO event to subscribers
  emitExecutionEvent(executionId, {
    executionId,
    logId: log._id,
    nodeId,
    agent,
    level,
    message,
    metadata,
    createdAt: log.createdAt
  });

  return log;
};

const getExecutionTimeline = async (ownerId, executionId) => {
  // Ensure access
  await getExecutionById(ownerId, executionId);
  const logs = await ExecutionLog.find({ executionId }).sort({ createdAt: 1 });
  return logs;
};

const pauseExecution = async (ownerId, executionId) => {
  const execution = await getExecutionById(ownerId, executionId);
  if (execution.status !== 'RUNNING' && execution.status !== 'PENDING') {
    const error = new Error(`Cannot pause execution with status ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  execution.status = 'PAUSED';
  await execution.save();

  await addExecutionLog({
    executionId: execution._id,
    workflowId: execution.workflowId._id || execution.workflowId,
    nodeId: execution.currentNode,
    agent: 'monitoring',
    level: 'warning',
    message: 'Execution manually paused by operator.'
  });

  return execution;
};

const resumeExecution = async (ownerId, executionId) => {
  const execution = await getExecutionById(ownerId, executionId);
  if (execution.status !== 'PAUSED') {
    const error = new Error(`Cannot resume execution with status ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  execution.status = 'RUNNING';
  await execution.save();

  await addExecutionLog({
    executionId: execution._id,
    workflowId: execution.workflowId._id || execution.workflowId,
    nodeId: execution.currentNode,
    agent: 'monitoring',
    level: 'info',
    message: 'Execution resumed by operator.'
  });

  return execution;
};

const cancelExecution = async (ownerId, executionId) => {
  const execution = await getExecutionById(ownerId, executionId);
  if (execution.status === 'COMPLETED' || execution.status === 'CANCELLED') {
    const error = new Error(`Cannot cancel execution with status ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  execution.status = 'CANCELLED';
  execution.endTime = new Date();
  execution.duration = new Date() - new Date(execution.startTime);
  await execution.save();

  await addExecutionLog({
    executionId: execution._id,
    workflowId: execution.workflowId._id || execution.workflowId,
    nodeId: execution.currentNode,
    agent: 'monitoring',
    level: 'error',
    message: 'Execution cancelled by operator.'
  });

  return execution;
};

module.exports = {
  createExecution,
  getExecutionById,
  listExecutions,
  addExecutionLog,
  getExecutionTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution
};
