/**
 * Agent Orchestrator Engine
 * Coordinates execution through Planner, Execution, Validation, Recovery, and Monitoring Agents.
 * Also probes optional LangGraph substrate availability.
 */
const plannerAgent = require('./plannerAgent');
const executionAgent = require('./executionAgent');
const validationAgent = require('./validationAgent');
const recoveryAgent = require('./recoveryAgent');
const monitoringAgent = require('./monitoringAgent');
const Execution = require('../models/Execution');
const Notification = require('../models/Notification');
const { emitNotification } = require('../config/socket');

// Probe LangGraph availability
const probeLangGraph = () => {
  try {
    require.resolve('@langchain/langgraph');
    return 'available';
  } catch (e) {
    return 'not-installed';
  }
};

const runOrchestrator = async (executionId) => {
  const execution = await Execution.findById(executionId);
  if (!execution) {
    throw new Error(`Execution ${executionId} not found`);
  }

  const langGraphStatus = probeLangGraph();
  const workflowId = execution.workflowId;
  const userId = execution.owner;
  const snapshot = execution.snapshot;

  execution.status = 'RUNNING';
  await execution.save();

  // 1. MONITORING AGENT: Start Event
  await monitoringAgent.logAgentStep({
    executionId,
    workflowId,
    nodeId: null,
    agent: 'monitoring',
    level: 'info',
    message: `Orchestrator initialized. LangGraph status: ${langGraphStatus}.`,
    metadata: { langGraph: langGraphStatus }
  });

  // 2. PLANNER AGENT: Topological Ordering & Confidence Score
  await monitoringAgent.logAgentStep({
    executionId,
    workflowId,
    nodeId: null,
    agent: 'planner',
    level: 'info',
    message: 'Planner Agent analyzing workflow topology...'
  });

  const planResult = await plannerAgent.planExecution(snapshot);
  
  await monitoringAgent.logAgentStep({
    executionId,
    workflowId,
    nodeId: null,
    agent: 'planner',
    level: 'success',
    message: `Plan generated (${planResult.plan.length} steps). Confidence Score: ${planResult.confidenceScore}`,
    metadata: { confidenceScore: planResult.confidenceScore, plan: planResult.plan }
  });

  // Map nodes by ID for fast lookup
  const nodeMap = new Map((snapshot.nodes || []).map(n => [n.id, n]));
  const accumulatedOutputs = {};

  // 3. EXECUTION LOOP
  for (const nodeId of planResult.plan) {
    // Check if execution was manually paused or cancelled
    const latestState = await Execution.findById(executionId);
    if (latestState.status === 'PAUSED' || latestState.status === 'CANCELLED') {
      await monitoringAgent.logAgentStep({
        executionId,
        workflowId,
        nodeId,
        agent: 'monitoring',
        level: 'warning',
        message: `Execution halted due to state: ${latestState.status}`
      });
      return;
    }

    const node = nodeMap.get(nodeId);
    if (!node) continue;

    execution.currentNode = nodeId;
    await execution.save();

    await monitoringAgent.logAgentStep({
      executionId,
      workflowId,
      nodeId,
      agent: 'execution',
      level: 'info',
      message: `Executing node '${node.data?.label || nodeId}' (${node.type})...`
    });

    let stepSuccess = false;
    let stepOutput = null;
    let currentRetries = 0;

    while (!stepSuccess) {
      try {
        // Execute step
        const execRes = await executionAgent.executeNodeStep(node, userId, {
          initialInputs: execution.inputs,
          previousOutputs: accumulatedOutputs
        });

        // 4. VALIDATION AGENT
        await monitoringAgent.logAgentStep({
          executionId,
          workflowId,
          nodeId,
          agent: 'validation',
          level: 'info',
          message: `Validation Agent verifying output schema for node '${nodeId}'...`
        });

        const validationRes = await validationAgent.validateNodeOutput(node, execRes.output);

        if (!validationRes.isValid) {
          throw { message: validationRes.details, code: validationRes.reason };
        }

        await monitoringAgent.logAgentStep({
          executionId,
          workflowId,
          nodeId,
          agent: 'validation',
          level: 'success',
          message: `Validation passed for node '${nodeId}'.`,
          metadata: { output: execRes.output }
        });

        accumulatedOutputs[nodeId] = execRes.output;
        stepOutput = execRes.output;
        stepSuccess = true;
      } catch (err) {
        // 5. RECOVERY AGENT
        await monitoringAgent.logAgentStep({
          executionId,
          workflowId,
          nodeId,
          agent: 'recovery',
          level: 'warning',
          message: `Recovery Agent analyzing failure: ${err.message || 'Unknown error'}`
        });

        const recoveryRes = await recoveryAgent.classifyAndRecover(err, currentRetries, 3);

        await monitoringAgent.logAgentStep({
          executionId,
          workflowId,
          nodeId,
          agent: 'recovery',
          level: recoveryRes.action === 'escalate' ? 'error' : 'warning',
          message: `Recovery decision: ${recoveryRes.action}. ${recoveryRes.reason}`,
          metadata: recoveryRes
        });

        if (recoveryRes.action === 'retry_with_backoff') {
          currentRetries++;
          execution.retryCount += 1;
          execution.status = 'RETRYING';
          await execution.save();

          await new Promise(res => setTimeout(res, Math.min(recoveryRes.nextRetryDelayMs, 2000)));
        } else {
          // Escalation / Permanent failure
          execution.status = 'FAILED';
          execution.endTime = new Date();
          execution.duration = new Date() - new Date(execution.startTime);
          execution.error = {
            message: err.message,
            code: err.code || 'EXECUTION_FAILED',
            category: recoveryRes.category,
            failedNodeId: nodeId
          };
          await execution.save();

          // Create notification for user
          const notification = await Notification.create({
            owner: userId,
            workflowId,
            executionId,
            type: 'failure',
            title: `Execution Failed: ${snapshot.name}`,
            message: `Workflow run failed at node '${node.data?.label || nodeId}'. Error: ${err.message}`
          });
          emitNotification(userId, notification);

          return;
        }
      }
    }
  }

  // 6. FINISH EXECUTION SUCCESSFULLY
  execution.status = 'COMPLETED';
  execution.endTime = new Date();
  execution.duration = new Date() - new Date(execution.startTime);
  execution.outputs = accumulatedOutputs;
  await execution.save();

  await monitoringAgent.logAgentStep({
    executionId,
    workflowId,
    nodeId: null,
    agent: 'monitoring',
    level: 'success',
    message: `Workflow execution completed successfully in ${execution.duration}ms.`,
    metadata: { duration: execution.duration }
  });

  const notification = await Notification.create({
    owner: userId,
    workflowId,
    executionId,
    type: 'success',
    title: `Execution Succeeded: ${snapshot.name}`,
    message: `Workflow executed successfully across all ${planResult.plan.length} nodes.`
  });
  emitNotification(userId, notification);
};

module.exports = { runOrchestrator, probeLangGraph };
