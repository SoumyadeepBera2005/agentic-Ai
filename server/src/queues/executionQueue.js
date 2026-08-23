const { Queue, Worker } = require('bullmq');
const env = require('../config/env');
const orchestrator = require('../agents/orchestrator');

let queue = null;
let isInMemoryQueue = false;

const initExecutionQueue = () => {
  try {
    const Redis = require('ioredis');
    const connection = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableOfflineQueue: false,
      connectTimeout: 2000
    });

    connection.on('error', (err) => {
      if (!isInMemoryQueue) {
        console.warn('[Queue] Redis connection error, switching to in-memory execution fallback:', err.message);
        isInMemoryQueue = true;
      }
    });

    queue = new Queue('executionQueue', { connection });

    new Worker('executionQueue', async (job) => {
      console.log(`[Queue] Processing execution job #${job.id} for executionId: ${job.data.executionId}`);
      await orchestrator.runOrchestrator(job.data.executionId);
    }, { connection });

    console.log('[Queue] BullMQ queue initialized on Redis at', env.REDIS_URL);
  } catch (err) {
    console.warn('[Queue] Could not initialize BullMQ Redis queue:', err.message);
    console.log('[Queue] Operating in Async In-Memory Execution Queue mode.');
    isInMemoryQueue = true;
  }
};

const dispatchExecutionJob = async (executionId) => {
  if (queue && !isInMemoryQueue) {
    try {
      await queue.add('runWorkflow', { executionId });
      return { queueType: 'bullmq', jobId: executionId };
    } catch (err) {
      console.warn('[Queue] Redis dispatch failed, using async fallback:', err.message);
    }
  }

  // In-memory async fallback dispatch (non-blocking)
  setImmediate(() => {
    orchestrator.runOrchestrator(executionId).catch(err => {
      console.error(`[Queue] In-memory execution failed for ${executionId}:`, err.message);
    });
  });

  return { queueType: 'in-memory-async', jobId: executionId };
};

const getQueueStatus = () => ({
  queueType: isInMemoryQueue ? 'in-memory-async' : 'bullmq-redis',
  isInMemory: isInMemoryQueue
});

module.exports = { initExecutionQueue, dispatchExecutionJob, getQueueStatus };
