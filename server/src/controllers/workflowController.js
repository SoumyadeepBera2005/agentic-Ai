const workflowService = require('../services/workflowService');
const aiService = require('../services/aiService');
const executionService = require('../services/executionService');
const queueManager = require('../queues/executionQueue');

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await workflowService.getDashboardStats(req.user.id);
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};

const listWorkflows = async (req, res, next) => {
  try {
    const { search, status, tag, page, limit } = req.query;
    const result = await workflowService.listWorkflows(req.user.id, { search, status, tag, page, limit });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

const createWorkflow = async (req, res, next) => {
  try {
    const workflow = await workflowService.createWorkflow(req.user.id, req.body);
    res.status(201).json({ success: true, workflow });
  } catch (err) {
    next(err);
  }
};

const generateFromPrompt = async (req, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, message: 'Prompt is required' });
    }
    const generatedGraph = await aiService.generateWorkflowFromPrompt(prompt);
    res.status(200).json({ success: true, data: generatedGraph });
  } catch (err) {
    next(err);
  }
};

const getWorkflow = async (req, res, next) => {
  try {
    const workflow = await workflowService.getWorkflowById(req.user.id, req.params.id);
    res.status(200).json({ success: true, workflow });
  } catch (err) {
    next(err);
  }
};

const updateWorkflow = async (req, res, next) => {
  try {
    const workflow = await workflowService.updateWorkflow(req.user.id, req.params.id, req.body);
    res.status(200).json({ success: true, workflow });
  } catch (err) {
    next(err);
  }
};

const duplicateWorkflow = async (req, res, next) => {
  try {
    const copy = await workflowService.duplicateWorkflow(req.user.id, req.params.id);
    res.status(201).json({ success: true, workflow: copy });
  } catch (err) {
    next(err);
  }
};

const executeWorkflow = async (req, res, next) => {
  try {
    const execution = await executionService.createExecution(req.user.id, req.params.id, req.body.inputs || {});
    const jobInfo = await queueManager.dispatchExecutionJob(execution._id);
    res.status(202).json({
      success: true,
      message: 'Execution run queued successfully',
      executionId: execution._id,
      jobInfo
    });
  } catch (err) {
    next(err);
  }
};

const deleteWorkflow = async (req, res, next) => {
  try {
    const result = await workflowService.deleteWorkflow(req.user.id, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  listWorkflows,
  createWorkflow,
  generateFromPrompt,
  getWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  executeWorkflow,
  deleteWorkflow
};
