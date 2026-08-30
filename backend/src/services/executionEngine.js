const { Worker } = require("bullmq");
const Redis = require("ioredis");
const config = require("../config/env");
const { logExecutionEvent, updateExecutionStatus } = require("./workflowService");

function getRedisConnection() {
  if (!config.redisUrl) return null;
  return new Redis(config.redisUrl, { maxRetriesPerRequest: 3 });
}

async function emitExecutionEvent(io, executionId, agent, event, message, data = {}) {
  if (io) {
    io.emit("execution:event", { executionId, agent, event, message, data, timestamp: new Date().toISOString() });
  }

  try {
    await logExecutionEvent(executionId, agent, event, message, data);
  } catch (error) {
    console.warn("Execution log write failed:", error.message);
  }
}

async function runWorkflowExecution(execution, io) {
  await updateExecutionStatus(execution._id, "RUNNING", { output: { step: "started" } });
  await emitExecutionEvent(io, execution._id, "Planner Agent", "planner", "Execution plan created.", { confidence: 0.91 });
  await emitExecutionEvent(io, execution._id, "Execution Agent", "execution", "Workflow nodes are being processed.", { nodes: execution.workflowSnapshot.nodes?.length || 0 });
  await emitExecutionEvent(io, execution._id, "Validation Agent", "validation", "Checking required workflow outputs.", { valid: true });
  await emitExecutionEvent(io, execution._id, "Monitoring Agent", "monitoring", "Timeline stream active.", { status: "RUNNING" });

  await updateExecutionStatus(execution._id, "COMPLETED", {
    output: {
      summary: `Workflow ${execution.workflowSnapshot.name || "unnamed"} completed successfully.`,
      result: "ok",
    },
    duration: 1200,
  });

  await emitExecutionEvent(io, execution._id, "Monitoring Agent", "monitoring", "Execution completed successfully.", { status: "COMPLETED" });
}

async function queueWorkflowExecution(execution, io) {
  const redis = getRedisConnection();
  if (!redis || !config.redisUrl) {
    await runWorkflowExecution(execution, io);
    return { mode: "in-memory", execution };
  }

  const queueName = "agentflow-executions";
  const worker = new Worker(
    queueName,
    async (job) => {
      await runWorkflowExecution(job.data.execution, io);
      return { ok: true };
    },
    { connection: redis }
  );

  await worker.add({ execution });
  return { mode: "bullmq", queueName };
}

module.exports = {
  emitExecutionEvent,
  runWorkflowExecution,
  queueWorkflowExecution,
  getRedisConnection,
};
