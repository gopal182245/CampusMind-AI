const mongoose = require("mongoose");
const Workflow = require("../models/Workflow");
const Execution = require("../models/Execution");
const ExecutionLog = require("../models/ExecutionLog");
const Notification = require("../models/Notification");
const { makeId, clone, state } = require("./memoryStore");

function isMongoReady() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

function normalizedWorkflowRecord(wf) {
  const obj = wf && wf.toObject ? wf.toObject() : wf;
  return {
    ...obj,
    id: obj._id ? obj._id.toString() : obj.id,
    owner: obj.owner ? obj.owner.toString() : obj.owner,
  };
}

async function listWorkflows(userId, search = "") {
  if (!isMongoReady()) {
    const items = state.workflows.filter((item) => item.owner === userId.toString());
    const query = String(search || "").trim().toLowerCase();
    return query
      ? items.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(query))
      : items;
  }

  const query = { owner: userId };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const workflows = await Workflow.find(query).sort({ updatedAt: -1 });
  return workflows;
}

async function createWorkflow(userId, data = {}) {
  if (!isMongoReady()) {
    const record = {
      _id: makeId("flow"),
      name: data.name || "Untitled workflow",
      description: data.description || "",
      nodes: Array.isArray(data.nodes) ? data.nodes : [],
      edges: Array.isArray(data.edges) ? data.edges : [],
      trigger: data.trigger || {},
      tags: Array.isArray(data.tags) ? data.tags : [],
      version: Number(data.version || 1),
      owner: userId.toString(),
      status: data.status || "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.workflows.push(record);
    return normalizedWorkflowRecord(record);
  }

  const workflow = await Workflow.create({
    name: data.name || "Untitled workflow",
    description: data.description || "",
    nodes: Array.isArray(data.nodes) ? data.nodes : [],
    edges: Array.isArray(data.edges) ? data.edges : [],
    trigger: data.trigger || {},
    tags: Array.isArray(data.tags) ? data.tags : [],
    version: Number(data.version || 1),
    owner: userId,
    status: data.status || "draft",
  });
  return workflow;
}

async function updateWorkflow(userId, workflowId, data = {}) {
  if (!isMongoReady()) {
    const workflow = state.workflows.find((item) => item._id.toString() === workflowId.toString() && item.owner === userId.toString());
    if (!workflow) {
      const error = new Error("Workflow not found.");
      error.code = "WORKFLOW_NOT_FOUND";
      error.statusCode = 404;
      throw error;
    }

    Object.assign(workflow, {
      name: data.name || workflow.name,
      description: data.description ?? workflow.description,
      nodes: Array.isArray(data.nodes) ? data.nodes : workflow.nodes,
      edges: Array.isArray(data.edges) ? data.edges : workflow.edges,
      trigger: data.trigger || workflow.trigger,
      tags: Array.isArray(data.tags) ? data.tags : workflow.tags,
      status: data.status || workflow.status,
      version: data.version || workflow.version,
      updatedAt: new Date().toISOString(),
    });
    return normalizedWorkflowRecord(workflow);
  }

  const workflow = await Workflow.findOne({ _id: workflowId, owner: userId });
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  workflow.name = data.name || workflow.name;
  workflow.description = data.description ?? workflow.description;
  workflow.nodes = Array.isArray(data.nodes) ? data.nodes : workflow.nodes;
  workflow.edges = Array.isArray(data.edges) ? data.edges : workflow.edges;
  workflow.trigger = data.trigger || workflow.trigger;
  workflow.tags = Array.isArray(data.tags) ? data.tags : workflow.tags;
  workflow.status = data.status || workflow.status;
  workflow.version = data.version || workflow.version;
  await workflow.save();
  return workflow;
}

async function duplicateWorkflow(userId, workflowId) {
  if (!isMongoReady()) {
    const workflow = state.workflows.find((item) => item._id.toString() === workflowId.toString() && item.owner === userId.toString());
    if (!workflow) throw Object.assign(new Error("Workflow not found."), { code: "WORKFLOW_NOT_FOUND", statusCode: 404 });
    const copy = {
      ...clone(workflow),
      _id: makeId("flow"),
      name: `${workflow.name} Copy`,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.workflows.push(copy);
    return normalizedWorkflowRecord(copy);
  }

  const workflow = await Workflow.findOne({ _id: workflowId, owner: userId });
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  const copy = await Workflow.create({
    name: `${workflow.name} Copy`,
    description: workflow.description,
    nodes: clone(workflow.nodes),
    edges: clone(workflow.edges),
    trigger: clone(workflow.trigger),
    tags: clone(workflow.tags),
    version: 1,
    owner: userId,
    status: "draft",
  });
  return copy;
}

async function versionWorkflow(userId, workflowId) {
  if (!isMongoReady()) {
    const workflow = state.workflows.find((item) => item._id.toString() === workflowId.toString() && item.owner === userId.toString());
    if (!workflow) throw Object.assign(new Error("Workflow not found."), { code: "WORKFLOW_NOT_FOUND", statusCode: 404 });
    workflow.version = (workflow.version || 1) + 1;
    workflow.updatedAt = new Date().toISOString();
    return normalizedWorkflowRecord(workflow);
  }

  const workflow = await Workflow.findOne({ _id: workflowId, owner: userId });
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  workflow.version = (workflow.version || 1) + 1;
  await workflow.save();
  return workflow;
}

async function deleteWorkflow(userId, workflowId) {
  if (!isMongoReady()) {
    const index = state.workflows.findIndex((item) => item._id.toString() === workflowId.toString() && item.owner === userId.toString());
    if (index === -1) throw Object.assign(new Error("Workflow not found."), { code: "WORKFLOW_NOT_FOUND", statusCode: 404 });
    state.workflows.splice(index, 1);
    return { deleted: true };
  }

  const workflow = await Workflow.findOneAndDelete({ _id: workflowId, owner: userId });
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }
  return { deleted: true };
}

async function getWorkflowById(userId, workflowId) {
  if (!isMongoReady()) {
    const workflow = state.workflows.find((item) => item._id.toString() === workflowId.toString() && item.owner === userId.toString());
    if (!workflow) throw Object.assign(new Error("Workflow not found."), { code: "WORKFLOW_NOT_FOUND", statusCode: 404 });
    return normalizedWorkflowRecord(workflow);
  }

  const workflow = await Workflow.findOne({ _id: workflowId, owner: userId });
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }
  return workflow;
}

async function generateWorkflowFromPrompt(prompt) {
  const normalized = (prompt || "").trim();
  if (!normalized) {
    const error = new Error("A workflow prompt is required.");
    error.code = "VALIDATION_ERROR";
    error.statusCode = 400;
    throw error;
  }

  const lower = normalized.toLowerCase();
  const actionType = lower.includes("slack") ? "Slack" : lower.includes("discord") ? "Discord" : lower.includes("gmail") || lower.includes("email") ? "Gmail" : lower.includes("sheet") || lower.includes("invoice") ? "Google Sheets" : "AI";
  const actionLabel = actionType === "Gmail" ? "Send Gmail notification" : actionType === "Slack" ? "Send Slack update" : actionType === "Discord" ? "Send Discord message" : actionType === "Google Sheets" ? "Append invoice row" : "AI Review";
  const triggerNodeId = makeId("trigger");
  const actionNodeId = makeId("node");
  const outputNodeId = makeId("output");

  return {
    name: `${actionLabel} workflow`,
    description: normalized,
    nodes: [
      { id: triggerNodeId, type: "trigger", position: { x: 80, y: 160 }, data: { label: "Trigger", config: { type: "manual" } } },
      { id: actionNodeId, type: actionType.toLowerCase().replace(/\s+/g, ""), position: { x: 420, y: 160 }, data: { label: actionLabel, config: { prompt: normalized, provider: actionType } } },
      { id: outputNodeId, type: "output", position: { x: 760, y: 160 }, data: { label: "Output", config: { format: "summary" } } },
    ],
    edges: [
      { id: `e-${triggerNodeId}-${actionNodeId}`, source: triggerNodeId, target: actionNodeId, type: "smoothstep" },
      { id: `e-${actionNodeId}-${outputNodeId}`, source: actionNodeId, target: outputNodeId, type: "smoothstep" },
    ],
    trigger: { type: "manual" },
    tags: ["generated", "ai"],
    version: 1,
  };
}

async function createExecution(userId, workflowId, input = {}) {
  if (!isMongoReady()) {
    const workflow = state.workflows.find((item) => item._id.toString() === workflowId.toString());
    if (!workflow) throw Object.assign(new Error("Workflow not found."), { code: "WORKFLOW_NOT_FOUND", statusCode: 404 });
    const execution = {
      _id: makeId("exec"),
      user: userId.toString(),
      workflow: workflow._id,
      workflowSnapshot: clone(workflow),
      input,
      output: {},
      error: "",
      status: "PENDING",
      duration: 0,
      retryCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.executions.push(execution);
    state.notifications.push({ _id: makeId("note"), user: userId.toString(), title: "Execution started", message: `Workflow "${workflow.name}" queued for execution.`, type: "info", read: false, createdAt: new Date().toISOString() });
    return execution;
  }

  const workflow = await Workflow.findById(workflowId);
  if (!workflow) {
    const error = new Error("Workflow not found.");
    error.code = "WORKFLOW_NOT_FOUND";
    error.statusCode = 404;
    throw error;
  }

  const execution = await Execution.create({
    user: userId,
    workflow: workflow._id,
    workflowSnapshot: workflow.toObject(),
    input,
    status: "PENDING",
  });

  await Notification.create({
    user: userId,
    title: "Execution started",
    message: `Workflow "${workflow.name}" queued for execution.`,
    type: "info",
  });

  return execution;
}

async function logExecutionEvent(executionId, agent, event, message = "", data = {}) {
  if (!isMongoReady()) {
    state.executionLogs.push({
      _id: makeId("log"),
      execution: executionId.toString(),
      agent,
      event,
      message,
      data,
      createdAt: new Date().toISOString(),
    });
    return;
  }

  await ExecutionLog.create({
    execution: executionId,
    agent,
    event,
    message,
    data,
  });
}

async function listExecutions(userId) {
  if (!isMongoReady()) {
    return state.executions.filter((item) => item.user === userId.toString()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  return Execution.find({ user: userId }).sort({ createdAt: -1 });
}

async function getExecution(userId, executionId) {
  if (!isMongoReady()) {
    return state.executions.find((item) => item._id.toString() === executionId.toString() && item.user === userId.toString()) || null;
  }
  return Execution.findOne({ _id: executionId, user: userId }).populate("workflow");
}

async function updateExecutionStatus(executionId, status, extra = {}) {
  if (!isMongoReady()) {
    const execution = state.executions.find((item) => item._id.toString() === executionId.toString());
    if (!execution) return null;
    Object.assign(execution, { status, ...extra, updatedAt: new Date().toISOString() });
    return execution;
  }

  const execution = await Execution.findById(executionId);
  if (!execution) return null;
  Object.assign(execution, { status, ...extra });
  await execution.save();
  return execution;
}

module.exports = {
  listWorkflows,
  createWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  versionWorkflow,
  deleteWorkflow,
  getWorkflowById,
  generateWorkflowFromPrompt,
  createExecution,
  logExecutionEvent,
  listExecutions,
  getExecution,
  updateExecutionStatus,
};
