const { chatbotReply } = require("../utils/aiService");

// @desc  AI chatbot for blood donation queries
// @route POST /api/chatbot
const chat = async (req, res) => {
  try {
    const { message, lang } = req.body;
    if (!message) return res.status(400).json({ message: "message is required" });

    const reply = await chatbotReply(message, lang || "en");
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { chat };
