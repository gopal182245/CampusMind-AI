const mongoose = require("mongoose");

const executionLogSchema = new mongoose.Schema(
  {
    execution: { type: mongoose.Schema.Types.ObjectId, ref: "Execution", required: true },
    agent: { type: String, required: true },
    event: { type: String, required: true },
    message: { type: String, default: "" },
    data: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.models.ExecutionLog || mongoose.model("ExecutionLog", executionLogSchema);
