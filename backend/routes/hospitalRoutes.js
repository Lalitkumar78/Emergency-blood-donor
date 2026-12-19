const express = require("express");
const router = express.Router();
const { findNearbyHospitals, findNearbyBloodBanks } = require("../controllers/hospitalController");

router.get("/nearby", findNearbyHospitals);
router.get("/bloodbanks/nearby", findNearbyBloodBanks);

module.exports = router;
