const mongoose = require("mongoose");

const workflowSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    nodes: [{ type: Object }],
    edges: [{ type: Object }],
    trigger: { type: Object, default: {} },
    tags: [{ type: String }],
    version: { type: Number, default: 1 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, default: "draft" },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Workflow || mongoose.model("Workflow", workflowSchema);
