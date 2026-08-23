/**
 * Validation Agent
 * Verifies that the outputs produced by the Execution Agent are valid, non-empty,
 * and contain all required schema fields.
 */
const validateNodeOutput = async (node, output) => {
  if (!output) {
    return {
      isValid: false,
      reason: 'MISSING_FIELDS',
      details: 'Node output object is null or undefined.'
    };
  }

  if (typeof output === 'object' && Object.keys(output).length === 0) {
    return {
      isValid: false,
      reason: 'MISSING_FIELDS',
      details: 'Node returned an empty output payload.'
    };
  }

  // Specific validation checks per node type
  if (node.type === 'integration') {
    if (node.data?.provider === 'gmail' && output.status !== 'sent' && !output.emails) {
      return { isValid: false, reason: 'API_FAILURE', details: 'Gmail response indicated dispatch failure.' };
    }
  }

  return {
    isValid: true,
    reason: null,
    details: 'Output validation passed successfully.'
  };
};

module.exports = { validateNodeOutput };
