const mongoose = require("mongoose");

const integrationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: String, required: true },
    status: { type: String, enum: ["connected", "disconnected", "demo"], default: "disconnected" },
    oauth: { type: Object, default: {} },
    metadata: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Integration || mongoose.model("Integration", integrationSchema);
