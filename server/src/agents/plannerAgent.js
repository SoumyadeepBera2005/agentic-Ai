/**
 * Planner Agent
 * Analyzes the workflow graph topology and produces an ordered list of node IDs to execute,
 * along with an overall plan confidence score.
 */
const planExecution = async (snapshot) => {
  const nodes = snapshot.nodes || [];
  const edges = snapshot.edges || [];

  if (!nodes || nodes.length === 0) {
    return {
      plan: [],
      confidenceScore: 0.0,
      reasoning: 'Empty workflow graph'
    };
  }

  // Build adjacency list & in-degree map for Topological Sort (Kahn's algorithm)
  const inDegree = new Map();
  const adj = new Map();

  nodes.forEach((n) => {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  });

  edges.forEach((e) => {
    if (adj.has(e.source) && inDegree.has(e.target)) {
      adj.get(e.source).push(e.target);
      inDegree.set(e.target, inDegree.get(e.target) + 1);
    }
  });

  const queue = [];
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) queue.push(nodeId);
  });

  const plan = [];
  while (queue.length > 0) {
    const current = queue.shift();
    plan.push(current);

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      inDegree.set(neighbor, inDegree.get(neighbor) - 1);
      if (inDegree.get(neighbor) === 0) {
        queue.push(neighbor);
      }
    }
  }

  // Check if graph has cycles or disconnected parts
  const isComplete = plan.length === nodes.length;
  const confidenceScore = isComplete ? 0.98 : 0.65;

  return {
    plan: isComplete ? plan : nodes.map(n => n.id), // Fallback to raw order if disconnected cycle
    confidenceScore,
    reasoning: isComplete 
      ? `Topological sort produced valid linear plan of ${plan.length} nodes.` 
      : `Partial cycles detected; falling back to sequential node array.`
  };
};

module.exports = { planExecution };
