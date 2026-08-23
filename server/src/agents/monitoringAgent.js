/**
 * Monitoring Agent
 * Emits audit timeline events and updates execution logs via executionService
 */
const executionService = require('../services/executionService');

const logAgentStep = async ({ executionId, workflowId, nodeId, agent, level, message, metadata }) => {
  return await executionService.addExecutionLog({
    executionId,
    workflowId,
    nodeId,
    agent,
    level,
    message,
    metadata
  });
};

module.exports = { logAgentStep };
