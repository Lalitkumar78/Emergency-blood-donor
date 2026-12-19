const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },

    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: true,
    },
    age: { type: Number, required: true },
    weight: { type: Number, required: true }, // kg
    gender: { type: String, enum: ["male", "female", "other"] },

    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
    address: { type: String },
    city: { type: String },

    isAvailable: { type: Boolean, default: true },
    lastDonationDate: { type: Date, default: null },

    // Eligibility related
    hasChronicIllness: { type: Boolean, default: false },
    isOnMedication: { type: Boolean, default: false },
    recentSurgery: { type: Boolean, default: false },
    recentTattooOrPiercing: { type: Boolean, default: false },

    donationCount: { type: Number, default: 0 },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    verified: { type: Boolean, default: false },
    qrCodeId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

donorSchema.index({ location: "2dsphere" });

// Basic eligibility check (India-standard-ish rules, simplified)
donorSchema.methods.checkEligibility = function () {
  const reasons = [];
  if (this.age < 18 || this.age > 65) reasons.push("Age must be between 18 and 65");
  if (this.weight < 50) reasons.push("Weight must be at least 50kg");
  if (this.hasChronicIllness) reasons.push("Chronic illness may prevent donation - consult doctor");
  if (this.recentSurgery) reasons.push("Recent surgery - wait for medical clearance");
  if (this.recentTattooOrPiercing) reasons.push("Recent tattoo/piercing - wait at least 6 months");

  if (this.lastDonationDate) {
    const daysSinceLastDonation =
      (Date.now() - new Date(this.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceLastDonation < 90) {
      reasons.push(
        `Must wait ${Math.ceil(90 - daysSinceLastDonation)} more days since last donation`
      );
    }
  }

  return { eligible: reasons.length === 0, reasons };
};

module.exports = mongoose.model("Donor", donorSchema);
