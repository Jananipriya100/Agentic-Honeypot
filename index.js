const express = require("express");
const app = express();

app.use(express.json());

const API_KEY = process.env.API_KEY || "AGENTIC_HONEYPOT_2026_SECRET_KEY";

// API key middleware
app.use((req, res, next) => {
  const key = req.headers["x-api-key"];
  if (key !== API_KEY) {
    return res.status(401).json({ error: "Invalid API Key" });
  }
  next();
});

// Main endpoint
app.post("/scam-message", (req, res) => {
  const { message, history } = req.body;

  const isScam = /otp|upi|bank|verify|click/i.test(message);

  let reply = "Okay, please explain more.";
  let intelligence = {};

  if (isScam) {
    reply = "I’m confused. Can you send the UPI ID again?";
    intelligence = {
      upi_id: message.match(/\b\w+@\w+\b/)?.[0] || null,
      phishing_url: message.match(/https?:\/\/\S+/)?.[0] || null,
      bank_account: message.match(/\b\d{9,18}\b/)?.[0] || null
    };
  }

  res.json({
    scam_detected: isScam,
    agent_active: isScam,
    reply,
    extracted_intelligence: intelligence,
    metrics: {
      conversation_turns: history?.length || 1
    }
  });
});

// Start server
app.listen(3000, () => {
  console.log("API running on port 3000");
});
