const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    patientName: { type: String, required: true },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: true,
    },
    unitsNeeded: { type: Number, required: true, default: 1 },

    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital" },
    hospitalName: { type: String }, // fallback free-text if not in DB

    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },

    urgencyLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    // AI-generated urgency score 0-100, used for ranking/notification order
    aiUrgencyScore: { type: Number, default: 50 },

    contactPhone: { type: String, required: true },
    notes: { type: String },

    status: {
      type: String,
      enum: ["open", "matched", "fulfilled", "cancelled", "expired"],
      default: "open",
    },

    notifiedDonors: [
      {
        donor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor" },
        notifiedAt: { type: Date, default: Date.now },
        response: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
        aiPriorityScore: { type: Number },
      },
    ],
    acceptedDonor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor" },
  },
  { timestamps: true }
);

bloodRequestSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
