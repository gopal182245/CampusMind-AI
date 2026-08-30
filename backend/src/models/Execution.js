const mongoose = require("mongoose");

const executionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    workflow: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
    workflowSnapshot: { type: Object, default: {} },
    input: { type: Object, default: {} },
    output: { type: Object, default: {} },
    error: { type: String, default: "" },
    status: {
      type: String,
      enum: ["PENDING", "RUNNING", "COMPLETED", "FAILED", "RETRYING", "PAUSED", "CANCELLED"],
      default: "PENDING",
    },
    duration: { type: Number, default: 0 },
    retryCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Execution || mongoose.model("Execution", executionSchema);
