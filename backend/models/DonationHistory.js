const mongoose = require("mongoose");

const donationHistorySchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
    bloodRequest: { type: mongoose.Schema.Types.ObjectId, ref: "BloodRequest" },
    donationDate: { type: Date, default: Date.now },
    location: { type: String },
    unitsGiven: { type: Number, default: 1 },
    certificateIssued: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DonationHistory", donationHistorySchema);
