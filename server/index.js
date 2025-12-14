require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { handleChat } = require("./chatController");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public")); // Serve frontend

// --- CHAT ENDPOINT ---
app.post("/api/chat", async (req, res) => {
  const { message, sessionId } = req.body;
  // In a real app, get token from headers. Here we mock it.
  const authToken = "mock-token-123"; 
  const baseUrl = `http://localhost:${PORT}`; // Bot calls its own mock endpoints

  try {
    const response = await handleChat(sessionId, message, authToken, baseUrl);
    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// --- MOCK BACKEND ENDPOINTS (The "Real" APIs) ---

// 1. Resume Generation
app.post("/api/resume/generate", (req, res) => {
  console.log(">> Backend: Generating resume with params:", req.body);
  setTimeout(() => {
    res.json({ resumeUrl: "https://example.com/resume/user_123.pdf" });
  }, 1000);
});

// 2. Verified Credentials
app.get("/api/credentials/verified", (req, res) => {
  console.log(">> Backend: Fetching credentials");
  res.json([
    { name: "React Developer", verified: true },
    { name: "Node.js Expert", verified: true },
    { name: "Cloud Architect", verified: false }
  ]);
});

// 3. Public Profile
app.get("/api/profile/public", (req, res) => {
  console.log(">> Backend: Fetching profile");
  res.json({ url: "https://platform.com/u/johndoe" });
});

app.listen(PORT, () => {
  console.log(`ActionBot Server running on http://localhost:${PORT}`);
});
