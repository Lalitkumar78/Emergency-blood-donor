const express = require("express");
const router = express.Router();
const {
  registerDonor, updateDonor, getMyDonorProfile, findNearbyDonors, checkEligibility,
} = require("../controllers/donorController");
const { protect } = require("../middleware/auth");

router.get("/nearby", findNearbyDonors); // public - for emergency lookup without login too
router.post("/", protect, registerDonor);
router.put("/me", protect, updateDonor);
router.get("/me", protect, getMyDonorProfile);
router.get("/eligibility", protect, checkEligibility);

module.exports = router;
