const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');

const listWorkflows = async (ownerId, { search, status, tag, page = 1, limit = 10 }) => {
  const query = { owner: ownerId };
  if (status) query.status = status;
  if (tag) query.tags = tag;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const workflows = await Workflow.find(query)
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Workflow.countDocuments(query);

  return {
    workflows,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    }
  };
};

const createWorkflow = async (ownerId, workflowData) => {
  const workflow = await Workflow.create({
    ...workflowData,
    owner: ownerId,
    version: 1
  });
  return workflow;
};

const getWorkflowById = async (ownerId, workflowId) => {
  const workflow = await Workflow.findOne({ _id: workflowId, owner: ownerId });
  if (!workflow) {
    const error = new Error('Workflow not found');
    error.statusCode = 404;
    throw error;
  }
  return workflow;
};

const updateWorkflow = async (ownerId, workflowId, updateData) => {
  const workflow = await Workflow.findOne({ _id: workflowId, owner: ownerId });
  if (!workflow) {
    const error = new Error('Workflow not found');
    error.statusCode = 404;
    throw error;
  }

  // Increment version if nodes or edges change
  if (updateData.nodes || updateData.edges) {
    workflow.version = (workflow.version || 1) + 1;
  }

  Object.assign(workflow, updateData);
  await workflow.save();
  return workflow;
};

const duplicateWorkflow = async (ownerId, workflowId) => {
  const original = await Workflow.findOne({ _id: workflowId, owner: ownerId });
  if (!original) {
    const error = new Error('Workflow not found');
    error.statusCode = 404;
    throw error;
  }

  const copy = await Workflow.create({
    name: `${original.name} (Copy)`,
    description: original.description,
    owner: ownerId,
    status: 'draft',
    triggerConfig: original.triggerConfig,
    nodes: original.nodes,
    edges: original.edges,
    tags: original.tags,
    version: 1
  });

  return copy;
};

const deleteWorkflow = async (ownerId, workflowId) => {
  const workflow = await Workflow.findOneAndDelete({ _id: workflowId, owner: ownerId });
  if (!workflow) {
    const error = new Error('Workflow not found');
    error.statusCode = 404;
    throw error;
  }
  return { success: true, message: 'Workflow deleted successfully' };
};

const getDashboardStats = async (ownerId) => {
  const totalWorkflows = await Workflow.countDocuments({ owner: ownerId });
  const activeWorkflows = await Workflow.countDocuments({ owner: ownerId, status: 'active' });
  
  const totalExecutions = await Execution.countDocuments({ owner: ownerId });
  const completedExecutions = await Execution.countDocuments({ owner: ownerId, status: 'COMPLETED' });
  const failedExecutions = await Execution.countDocuments({ owner: ownerId, status: 'FAILED' });

  const successRate = totalExecutions > 0 ? ((completedExecutions / totalExecutions) * 100).toFixed(1) : 100;

  const recentExecutions = await Execution.find({ owner: ownerId })
    .populate('workflowId', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    totalWorkflows,
    activeWorkflows,
    totalExecutions,
    completedExecutions,
    failedExecutions,
    successRate: parseFloat(successRate),
    recentExecutions
  };
};

module.exports = {
  listWorkflows,
  createWorkflow,
  getWorkflowById,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  getDashboardStats
};
