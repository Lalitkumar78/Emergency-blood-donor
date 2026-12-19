const BloodRequest = require("../models/BloodRequest");
const Donor = require("../models/Donor");
const Notification = require("../models/Notification");
const DonationHistory = require("../models/DonationHistory");
const { predictUrgency, rankDonors } = require("../utils/aiService");

const SEARCH_RADIUS_METERS = 20 * 1000; // 20km
const MAX_DONORS_TO_NOTIFY = 20;

// @desc  Create emergency blood request (SOS)
// @route POST /api/requests
const createRequest = async (req, res) => {
  try {
    const {
      patientName, bloodGroup, unitsNeeded, hospital, hospitalName,
      coordinates, contactPhone, notes,
    } = req.body;

    const { aiUrgencyScore, urgencyLevel } = predictUrgency({ unitsNeeded, bloodGroup, notes });

    const request = await BloodRequest.create({
      requester: req.user._id,
      patientName,
      bloodGroup,
      unitsNeeded,
      hospital,
      hospitalName,
      location: { type: "Point", coordinates },
      contactPhone,
      notes,
      aiUrgencyScore,
      urgencyLevel,
    });

    // Find nearby available donors (compatible groups fetched broadly, filtered by AI ranking)
    const nearbyDonors = await Donor.find({
      isAvailable: true,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates },
          $maxDistance: SEARCH_RADIUS_METERS,
        },
      },
    }).populate("user", "name phone");

    const ranked = rankDonors(nearbyDonors, request).slice(0, MAX_DONORS_TO_NOTIFY);

    request.notifiedDonors = ranked.map((r) => ({
      donor: r.donor._id,
      aiPriorityScore: r.aiPriorityScore,
    }));
    await request.save();

    // Real-time notify via Socket.IO + persist Notification docs
    const io = req.app.get("io");
    const notifDocs = ranked.map((r) => ({
      user: r.donor.user._id,
      type: "emergency_request",
      title: "Emergency Blood Request Nearby",
      message: `${patientName} needs ${unitsNeeded} unit(s) of ${bloodGroup} blood, ~${r.distanceKm}km away.`,
      relatedRequest: request._id,
    }));
    const savedNotifs = await Notification.insertMany(notifDocs);

    ranked.forEach((r, idx) => {
      io?.to(`user:${r.donor.user._id}`).emit("emergency_request", {
        requestId: request._id,
        patientName,
        bloodGroup,
        unitsNeeded,
        urgencyLevel,
        distanceKm: r.distanceKm,
        aiPriorityScore: r.aiPriorityScore,
        notification: savedNotifs[idx],
      });
    });

    res.status(201).json({
      request,
      notifiedCount: ranked.length,
      topMatches: ranked.slice(0, 5).map((r) => ({
        donorId: r.donor._id,
        name: r.donor.user.name,
        distanceKm: r.distanceKm,
        aiPriorityScore: r.aiPriorityScore,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Donor responds (accept/decline) to a request
// @route POST /api/requests/:id/respond
const respondToRequest = async (req, res) => {
  try {
    const { response } = req.body; // "accepted" | "declined"
    const request = await BloodRequest.findById(req.params.id).populate("requester", "name phone");
    if (!request) return res.status(404).json({ message: "Request not found" });

    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(404).json({ message: "Donor profile not found" });

    const entry = request.notifiedDonors.find((n) => n.donor.toString() === donor._id.toString());
    if (!entry) return res.status(403).json({ message: "You were not notified for this request" });

    entry.response = response;

    if (response === "accepted" && request.status === "open") {
      request.status = "matched";
      request.acceptedDonor = donor._id;

      const io = req.app.get("io");
      const notif = await Notification.create({
        user: request.requester._id,
        type: "request_accepted",
        title: "Donor Found!",
        message: `A donor has accepted your request for ${request.bloodGroup} blood.`,
        relatedRequest: request._id,
      });
      io?.to(`user:${request.requester._id}`).emit("request_accepted", {
        requestId: request._id,
        donorName: req.user.name,
        donorPhone: req.user.phone,
        notification: notif,
      });
    }

    await request.save();
    res.json({ message: `Response recorded: ${response}`, request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Mark a request as fulfilled + log donation history
// @route POST /api/requests/:id/fulfill
const fulfillRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the requester can mark this fulfilled" });
    }

    request.status = "fulfilled";
    await request.save();

    if (request.acceptedDonor) {
      await DonationHistory.create({
        donor: request.acceptedDonor,
        bloodRequest: request._id,
        unitsGiven: request.unitsNeeded,
        certificateIssued: true,
      });
      await Donor.findByIdAndUpdate(request.acceptedDonor, {
        lastDonationDate: new Date(),
        $inc: { donationCount: 1 },
      });
    }

    res.json({ message: "Request marked as fulfilled", request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get requests created by logged-in user
// @route GET /api/requests/mine
const getMyRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find({ requester: req.user._id }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get single request by id
// @route GET /api/requests/:id
const getRequestById = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id)
      .populate("requester", "name phone")
      .populate("notifiedDonors.donor");
    if (!request) return res.status(404).json({ message: "Request not found" });
    res.json({ request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRequest, respondToRequest, fulfillRequest, getMyRequests, getRequestById };
