const executionService = require('../services/executionService');

const listExecutions = async (req, res, next) => {
  try {
    const { workflowId, status, page, limit } = req.query;
    const result = await executionService.listExecutions(req.user.id, { workflowId, status, page, limit });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

const getExecution = async (req, res, next) => {
  try {
    const execution = await executionService.getExecutionById(req.user.id, req.params.id);
    res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

const getTimeline = async (req, res, next) => {
  try {
    const timeline = await executionService.getExecutionTimeline(req.user.id, req.params.id);
    res.status(200).json({ success: true, timeline });
  } catch (err) {
    next(err);
  }
};

const pauseExecution = async (req, res, next) => {
  try {
    const execution = await executionService.pauseExecution(req.user.id, req.params.id);
    res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

const resumeExecution = async (req, res, next) => {
  try {
    const execution = await executionService.resumeExecution(req.user.id, req.params.id);
    res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

const cancelExecution = async (req, res, next) => {
  try {
    const execution = await executionService.cancelExecution(req.user.id, req.params.id);
    res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listExecutions,
  getExecution,
  getTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution
};
