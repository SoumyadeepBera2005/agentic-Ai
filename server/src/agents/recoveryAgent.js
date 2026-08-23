/**
 * Recovery Agent
 * Classifies node or workflow execution failures into specific error categories
 * and determines recovery actions (retry_with_backoff vs escalate).
 */
const classifyAndRecover = async (error, currentRetryCount = 0, maxRetries = 3) => {
  let category = 'TRANSIENT';
  const errorMessage = error?.message || error?.details || 'Unknown error occurred';
  const code = error?.code || error?.reason;

  if (code === 'INTEGRATION_NOT_CONNECTED' || code === 'AUTH_EXPIRED' || errorMessage.includes('AUTH_EXPIRED') || errorMessage.includes('not connected')) {
    category = 'AUTH_EXPIRED';
  } else if (code === 'MISSING_FIELDS' || errorMessage.includes('MISSING_FIELDS')) {
    category = 'MISSING_FIELDS';
  } else if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
    category = 'RATE_LIMIT';
  } else if (code === 'API_FAILURE' || errorMessage.includes('API_FAILURE') || errorMessage.includes('500')) {
    category = 'API_FAILURE';
  }

  // Decision logic
  if (category === 'AUTH_EXPIRED' || category === 'MISSING_FIELDS') {
    // Non-recoverable automatically without human interaction / reconnecting
    return {
      category,
      action: 'escalate',
      reason: `Unrecoverable error category '${category}'. Escalating to human operator.`,
      nextRetryDelayMs: 0
    };
  }

  if (currentRetryCount < maxRetries) {
    const backoffMs = Math.pow(2, currentRetryCount) * 1000; // Exponential backoff: 1s, 2s, 4s...
    return {
      category,
      action: 'retry_with_backoff',
      reason: `Transient error classified as '${category}'. Scheduling retry #${currentRetryCount + 1} with ${backoffMs}ms backoff.`,
      nextRetryDelayMs: backoffMs
    };
  }

  return {
    category,
    action: 'escalate',
    reason: `Max retries (${maxRetries}) exhausted for category '${category}'. Escalating.`,
    nextRetryDelayMs: 0
  };
};

module.exports = { classifyAndRecover };
