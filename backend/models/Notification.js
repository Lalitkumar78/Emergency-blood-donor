const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["emergency_request", "request_accepted", "request_fulfilled", "reminder", "system"],
      default: "system",
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: "BloodRequest" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
