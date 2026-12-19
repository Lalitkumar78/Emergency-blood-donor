const express = require("express");
const router = express.Router();
const {
  createRequest, respondToRequest, fulfillRequest, getMyRequests, getRequestById,
} = require("../controllers/requestController");
const { protect } = require("../middleware/auth");

router.post("/", protect, createRequest); // SOS / create emergency request
router.get("/mine", protect, getMyRequests);
router.get("/:id", protect, getRequestById);
router.post("/:id/respond", protect, respondToRequest);
router.post("/:id/fulfill", protect, fulfillRequest);

module.exports = router;
