const Hospital = require("../models/Hospital");
const BloodBank = require("../models/BloodBank");

// @desc  Find nearby hospitals
// @route GET /api/hospitals/nearby?lng=..&lat=..&radiusKm=10
const findNearbyHospitals = async (req, res) => {
  try {
    const { lng, lat, radiusKm = 10 } = req.query;
    const hospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radiusKm) * 1000,
        },
      },
    }).limit(30);
    res.json({ count: hospitals.length, hospitals });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Find nearby blood banks, optionally filtered by blood group availability
// @route GET /api/hospitals/bloodbanks/nearby?lng=..&lat=..&bloodGroup=..&radiusKm=15
const findNearbyBloodBanks = async (req, res) => {
  try {
    const { lng, lat, bloodGroup, radiusKm = 15 } = req.query;
    const query = {
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radiusKm) * 1000,
        },
      },
    };
    let bloodBanks = await BloodBank.find(query).limit(30);

    if (bloodGroup) {
      bloodBanks = bloodBanks
        .map((bb) => ({ ...bb.toObject(), unitsAvailable: bb.inventory[bloodGroup] || 0 }))
        .filter((bb) => bb.unitsAvailable > 0)
        .sort((a, b) => b.unitsAvailable - a.unitsAvailable);
    }

    res.json({ count: bloodBanks.length, bloodBanks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { findNearbyHospitals, findNearbyBloodBanks };
