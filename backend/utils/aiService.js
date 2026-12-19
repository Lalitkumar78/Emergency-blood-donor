const { getDistanceKm } = require("./geoUtils");

// Blood compatibility: who CAN donate to a given recipient blood group
const COMPATIBLE_DONORS = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], // universal recipient
  "AB-": ["A-", "B-", "AB-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"], // can only receive O-
};

const RARE_GROUPS = ["AB-", "B-", "A-", "O-"];

function isCompatible(donorGroup, recipientGroup) {
  return (COMPATIBLE_DONORS[recipientGroup] || []).includes(donorGroup);
}

/**
 * AI-based donor priority ranking.
 * Rule-based scoring (transparent + fast, no external API dependency).
 * Score components (0-100 total):
 *  - Proximity (closer = higher, up to 40 pts)
 *  - Blood group exact match bonus (15 pts) vs compatible-only (5 pts)
 *  - Availability & recency since last donation (20 pts)
 *  - Donor rating / reliability history (15 pts)
 *  - Verified badge (10 pts)
 */
function rankDonors(donors, request) {
  const requestCoords = request.location.coordinates;

  const scored = donors
    .filter((d) => d.isAvailable && isCompatible(d.bloodGroup, request.bloodGroup))
    .map((donor) => {
      const distanceKm = getDistanceKm(requestCoords, donor.location.coordinates);

      // Proximity score - linear decay, 0km=40pts, >=20km=0pts
      const proximityScore = Math.max(0, 40 - (distanceKm / 20) * 40);

      // Exact match bonus
      const matchScore = donor.bloodGroup === request.bloodGroup ? 15 : 5;

      // Recency score - longer since last donation (but eligible) = more ready
      let recencyScore = 20;
      if (donor.lastDonationDate) {
        const daysSince = (Date.now() - new Date(donor.lastDonationDate).getTime()) / 86400000;
        recencyScore = daysSince >= 90 ? 20 : Math.max(0, (daysSince / 90) * 20);
      }

      const ratingScore = ((donor.rating ?? 5) / 5) * 15;
      const verifiedScore = donor.verified ? 10 : 0;

      const totalScore =
        proximityScore + matchScore + recencyScore + ratingScore + verifiedScore;

      return {
        donor,
        distanceKm: Math.round(distanceKm * 10) / 10,
        aiPriorityScore: Math.round(totalScore),
      };
    })
    .sort((a, b) => b.aiPriorityScore - a.aiPriorityScore);

  return scored;
}

/**
 * AI-based urgency prediction for an incoming blood request.
 * Rule-based heuristic (works offline). If GEMINI_API_KEY is set, this can be
 * upgraded to send `notes` text to Gemini for nuanced classification - see
 * predictUrgencyWithGemini() below for that optional path.
 */
function predictUrgency({ unitsNeeded = 1, bloodGroup, notes = "" }) {
  let score = 40;

  if (unitsNeeded >= 4) score += 25;
  else if (unitsNeeded >= 2) score += 15;

  if (RARE_GROUPS.includes(bloodGroup)) score += 10;

  const criticalKeywords = ["accident", "emergency", "critical", "surgery", "icu", "child", "infant", "trauma", "bleeding"];
  const lowerNotes = (notes || "").toLowerCase();
  const matchedKeywords = criticalKeywords.filter((kw) => lowerNotes.includes(kw));
  score += matchedKeywords.length * 8;

  score = Math.min(100, Math.max(0, score));

  let urgencyLevel = "low";
  if (score >= 80) urgencyLevel = "critical";
  else if (score >= 60) urgencyLevel = "high";
  else if (score >= 40) urgencyLevel = "medium";

  return { aiUrgencyScore: score, urgencyLevel };
}

/**
 * Optional: call Gemini API for chatbot responses / richer urgency text analysis.
 * Falls back to a canned response if GEMINI_API_KEY is not configured.
 */
async function askGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null; // caller should use fallback
  }

  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.error("Gemini API error:", err.message);
    return null;
  }
}

const FALLBACK_CHATBOT_RESPONSES = {
  en: {
    eligibility:
      "Generally, you can donate blood if you are 18-65 years old, weigh at least 50kg, and haven't donated in the last 90 days. Please consult the eligibility checker for a personalized answer.",
    default:
      "I'm LifeLink's assistant. Ask me about blood donation eligibility, the donation process, or how to find nearby donors.",
  },
  hi: {
    eligibility:
      "Aam taur par, agar aapki age 18-65 saal ke beech hai, weight kam se kam 50kg hai, aur pichhle 90 dino me donate nahi kiya hai, to aap blood donate kar sakte hain.",
    default: "Main LifeLink ka assistant hoon. Blood donation, eligibility, ya nearby donors ke baare me pucho.",
  },
};

async function chatbotReply(message, lang = "en") {
  const geminiPrompt = `You are LifeLink's helpful assistant for a blood donation app in India. Answer concisely (2-4 sentences) in ${lang === "hi" ? "Hindi" : "English"}. User question: "${message}"`;
  const aiAnswer = await askGemini(geminiPrompt);
  if (aiAnswer) return aiAnswer;

  const fallback = FALLBACK_CHATBOT_RESPONSES[lang] || FALLBACK_CHATBOT_RESPONSES.en;
  if (/eligib|can i donate|qualify/i.test(message)) return fallback.eligibility;
  return fallback.default;
}

module.exports = {
  isCompatible,
  rankDonors,
  predictUrgency,
  chatbotReply,
  COMPATIBLE_DONORS,
  RARE_GROUPS,
};
