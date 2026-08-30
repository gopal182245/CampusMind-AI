const express = require("express");
const { body, query } = require("express-validator");
const { requireAuth } = require("../middleware/auth");
const {
  listWorkflows,
  createWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  versionWorkflow,
  deleteWorkflow,
  getWorkflowById,
  generateWorkflowFromPrompt,
  createExecution,
  listExecutions,
  getExecution,
  queueWorkflowExecution,
} = require("../services/workflowService");
const { queueWorkflowExecution: enqueueExecution } = require("../services/executionEngine");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const workflows = await listWorkflows(req.user.id, search);
    res.json({ success: true, data: workflows });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  requireAuth,
  [body("name").optional().trim(), body("nodes").optional().isArray()],
  async (req, res, next) => {
    try {
      const workflow = await createWorkflow(req.user.id, req.body);
      res.status(201).json({ success: true, data: workflow });
    } catch (error) {
      next(error);
    }
  }
);

router.post("/generate", requireAuth, async (req, res, next) => {
  try {
    const workflow = await generateWorkflowFromPrompt(req.body.prompt || req.body.description || req.body.text || "");
    res.json({ success: true, data: workflow });
  } catch (error) {
    next(error);
  }
});

router.get("/executions", requireAuth, async (req, res, next) => {
  try {
    const executions = await listExecutions(req.user.id);
    res.json({ success: true, data: executions || [] });
  } catch (error) {
    next(error);
  }
});

router.get("/executions/:executionId", requireAuth, async (req, res, next) => {
  try {
    const execution = await getExecution(req.user.id, req.params.executionId);
    res.json({ success: true, data: execution || null });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const workflow = await getWorkflowById(req.user.id, req.params.id);
    res.json({ success: true, data: workflow });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const workflow = await updateWorkflow(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: workflow });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/duplicate", requireAuth, async (req, res, next) => {
  try {
    const workflow = await duplicateWorkflow(req.user.id, req.params.id);
    res.json({ success: true, data: workflow });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/version", requireAuth, async (req, res, next) => {
  try {
    const workflow = await versionWorkflow(req.user.id, req.params.id);
    res.json({ success: true, data: workflow });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await deleteWorkflow(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/execute", requireAuth, async (req, res, next) => {
  try {
    const execution = await createExecution(req.user.id, req.params.id, req.body || {});
    const result = await enqueueExecution(execution, req.app.get("io"));
    res.status(202).json({ success: true, data: { execution, queue: result } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
