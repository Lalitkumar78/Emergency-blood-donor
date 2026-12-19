const crypto = require("crypto");
const Donor = require("../models/Donor");
const User = require("../models/User");

// @desc  Register as donor
// @route POST /api/donors
const registerDonor = async (req, res) => {
  try {
    const {
      bloodGroup,
      age,
      weight,
      gender,
      coordinates, // [lng, lat]
      address,
      city,
      hasChronicIllness,
      isOnMedication,
      recentSurgery,
      recentTattooOrPiercing,
    } = req.body;

    const existing = await Donor.findOne({ user: req.user._id });
    if (existing) return res.status(400).json({ message: "Donor profile already exists" });

    const donor = await Donor.create({
      user: req.user._id,
      bloodGroup,
      age,
      weight,
      gender,
      location: { type: "Point", coordinates },
      address,
      city,
      hasChronicIllness,
      isOnMedication,
      recentSurgery,
      recentTattooOrPiercing,
      qrCodeId: crypto.randomBytes(8).toString("hex"),
    });

    await User.findByIdAndUpdate(req.user._id, { isDonor: true, donorProfile: donor._id });

    const { eligible, reasons } = donor.checkEligibility();

    res.status(201).json({ donor, eligibility: { eligible, reasons } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Update donor profile (location, availability, etc.)
// @route PUT /api/donors/me
const updateDonor = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });

    const updatable = [
      "bloodGroup", "age", "weight", "gender", "address", "city", "isAvailable",
      "hasChronicIllness", "isOnMedication", "recentSurgery", "recentTattooOrPiercing",
      "lastDonationDate",
    ];
    updatable.forEach((field) => {
      if (req.body[field] !== undefined) donor[field] = req.body[field];
    });

    if (req.body.coordinates) {
      donor.location = { type: "Point", coordinates: req.body.coordinates };
    }

    await donor.save();
    res.json({ donor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get my donor profile
// @route GET /api/donors/me
const getMyDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id }).populate("user", "name email phone");
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });
    res.json({ donor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Find nearby donors by blood group + coordinates
// @route GET /api/donors/nearby?lng=..&lat=..&bloodGroup=..&radiusKm=10
const findNearbyDonors = async (req, res) => {
  try {
    const { lng, lat, bloodGroup, radiusKm = 10 } = req.query;
    if (!lng || !lat) return res.status(400).json({ message: "lng and lat are required" });

    const query = {
      isAvailable: true,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radiusKm) * 1000,
        },
      },
    };
    if (bloodGroup) query.bloodGroup = bloodGroup;

    const donors = await Donor.find(query).populate("user", "name phone").limit(50);
    res.json({ count: donors.length, donors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Check eligibility for current donor
// @route GET /api/donors/eligibility
const checkEligibility = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });
    const result = donor.checkEligibility();
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerDonor, updateDonor, getMyDonorProfile, findNearbyDonors, checkEligibility };
