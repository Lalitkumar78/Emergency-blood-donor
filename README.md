# LifeLink – AI Powered Emergency Blood Donor Finder

A full-stack MVP: React + Leaflet frontend, Node/Express/MongoDB backend, Socket.IO real-time
alerts, and rule-based AI for donor ranking, urgency prediction, and a chatbot (optional Gemini
upgrade).

## What's implemented (working end-to-end)
- User auth (JWT + bcrypt) with **email-based OTP verification** (free via Nodemailer — no paid SMS gateway needed)
- Donor registration with GPS location, blood group, medical eligibility fields
- Rule-based **eligibility checker** (age, weight, last donation gap, medical flags)
- Geo-based **nearby donor search** (MongoDB `$near` geospatial queries)
- **Emergency SOS**: creates a request, runs **AI urgency prediction** (unit count, rare blood
  group, keyword analysis of notes), then **AI donor ranking** (proximity + blood match +
  availability + rating + verification) and notifies the top matches in real time via Socket.IO
- Donor accept/decline flow, request fulfillment + donation history logging
- Nearby hospital / blood bank lookup with inventory-aware sorting
- AI chatbot endpoint (falls back to canned answers if no Gemini key is set)
- Notifications (in-app), dark mode, Hindi/English toggle
- Live map view (Leaflet + OpenStreetMap, no API key needed)

## What's stubbed / left for you to extend
These were listed as "extra unique features" in the brief — they need external services or more
design time, so they're not wired up yet: QR code profile rendering, voice search, offline
emergency contact list, ambulance integration, donation certificate PDF generation, admin
dashboard UI (the API supports the data model, just needs an admin-only frontend section).

## Project structure
```
lifelink/
├── backend/    Node.js + Express + MongoDB + Socket.IO API
└── frontend/   React (Vite) + Leaflet + Socket.IO client
```

## Backend setup
```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI, JWT_SECRET, etc.
npm run dev            # nodemon, http://localhost:5000
```

You need a MongoDB Atlas cluster (free tier is fine). Get the connection string from Atlas →
Connect → Drivers, and put it in `MONGO_URI`.

Email (Nodemailer) needs an SMTP account — a Gmail App Password works for testing. OTP codes for
registration/verification are sent to the user's **email**, so there's no paid SMS gateway
dependency at all (phone number is still collected/stored for donors and requesters to contact
each other, it's just not used for OTP delivery).

For the AI chatbot to use real generative responses (instead of the built-in fallback answers),
set `GEMINI_API_KEY` in `.env`. Everything else (ranking, urgency scoring, eligibility) is
rule-based and works without any AI API key — that keeps the core app fully functional offline
during a demo.

## Frontend setup
```bash
cd frontend
npm install
cp .env.example .env   # point VITE_API_URL / VITE_SOCKET_URL at your backend
npm run dev            # http://localhost:5173
```

## Try it end-to-end
1. Start backend, then frontend.
2. Register two accounts in two browser windows (e.g. incognito for the second).
3. In account A, go to **Become a Donor**, allow location access, fill the form.
4. In account B, go to **Emergency SOS**, allow location access, submit a request with a
   compatible blood group.
5. Account A should receive a real-time notification (Socket.IO) and see it under
   **Notifications** / the dashboard live-alert banner.
6. Account A can call `POST /api/requests/:id/respond` with `{ "response": "accepted" }` (e.g. via
   Postman, or wire up an "Accept" button in the Notifications page) to complete the loop.

## Seeding hospitals / blood banks
There's no seed script yet — the `Hospital` and `BloodBank` collections are empty by default.
Insert a few documents directly in MongoDB Atlas (or write a quick seed script) with `location`
as a GeoJSON Point, e.g.:
```json
{ "name": "City Hospital", "address": "MG Road", "location": { "type": "Point", "coordinates": [77.4126, 23.2599] } }
```

## Notes on the AI features
The brief asked for 5 "AI features" for placement impressiveness. Here's how each is actually
implemented, so you can explain it confidently in an interview:
- **AI donor matching / ranking** — transparent weighted scoring (`utils/aiService.js:rankDonors`):
  proximity, exact vs. compatible blood group, donation recency, rating, verified badge.
- **AI urgency prediction** — heuristic scoring from units needed, blood group rarity, and keyword
  detection in free-text notes (`predictUrgency`).
- **AI eligibility checker** — rule-based medical eligibility (`Donor.checkEligibility`), not
  strictly "AI" but marketed as an intelligent checker — accurate and explainable, which matters
  more than a black-box model here.
- **AI request prioritization** — the same urgency score drives which requests get shown/handled
  first in an admin view.
- **AI chatbot** — optional Gemini API call with graceful fallback to rule-based canned answers.

Being upfront that these are rule-based (not deep learning) is a strength in interviews: it shows
you understand when a simple, explainable model beats an opaque one, especially for a
safety-critical health app.
