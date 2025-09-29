import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import User from "./models/users.js";
import Poll from "./models/polls.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 3000;

// middleware
app.use(cors());
app.use(express.json());

// connect to db
mongoose
  .connect("mongodb://localhost:27017/sample", {})
  .then(() => {
    console.log("Connected to db");
  })
  .catch((err) => {
    console.error("Mongo connection error:", err);
  });

// auth routes
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already in use." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    return res.status(201).json({
      message: "User created.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    console.error("Signup error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email },
      "xxcxcxcxcxcxcxcxc", 
      { expiresIn: "7d" }
    );

    return res.json({
      message: "Logged in.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    console.error("Login error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

// auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = jwt.verify(token, "xxcxcxcxcxcxcxcxc");
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

// public: list all polls (most recent first)
app.get("/api/polls", async (_req, res) => {
    try {
      const polls = await Poll.find({}, { voters: 0 }) 
        .sort({ createdAt: -1 });
      return res.json({ polls });
    } catch (e) {
      console.error("List all polls error:", e);
      return res.status(500).json({ message: "Server error." });
    }
  });

// polls routes (create, list mine, update mine)
app.post("/api/polls", auth, async (req, res) => {
  try {
    const { title, description, options } = req.body || {};
    if (!title || !description || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: "Title, description and at least 2 options are required." });
    }
    const poll = await Poll.create({
      title,
      description,
      options,
      tally: Array(options.length).fill(0),
      createdBy: req.userId,
    });
    return res.status(201).json({ message: "Poll created.", poll });
  } catch (e) {
    console.error("Create poll error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

app.get("/api/polls/my", auth, async (req, res) => {
  try {
    const polls = await Poll.find({ createdBy: req.userId }).sort({ createdAt: -1 });
    return res.json({ polls });
  } catch (e) {
    console.error("List my polls error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

//edit poll
app.put("/api/polls/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, options } = req.body || {};
    const poll = await Poll.findOne({ _id: id, createdBy: req.userId });
    if (!poll) return res.status(404).json({ message: "Poll not found." });

    if (title) poll.title = title;
    if (description) poll.description = description;
    if (Array.isArray(options) && options.length >= 2) {
      poll.options = options;
      // if options changed, reset tally to match length (simple approach)
      poll.tally = Array(options.length).fill(0);
      poll.voters = [];
    }

    await poll.save();
    return res.json({ message: "Poll updated.", poll });
  } catch (e) {
    console.error("Update poll error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

// public: get a poll by id (to display for voting)
app.get("/api/polls/:id", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: "Poll not found." });
    return res.json({ poll });
  } catch (e) {
    console.error("Get poll error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

// vote on a poll (one vote per user)
app.post("/api/polls/:id/vote", auth, async (req, res) => {
  try {
    const { optionIndex } = req.body || {};
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: "Poll not found." });

    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: "Invalid option." });
    }

    const already = (poll.voters || []).some(v => v.toString() === req.userId);
    if (already) return res.status(400).json({ message: "You already voted." });

    if (!Array.isArray(poll.tally) || poll.tally.length !== poll.options.length) {
      poll.tally = Array(poll.options.length).fill(0);
    }
    poll.tally[optionIndex] += 1;
    poll.voters.push(new mongoose.Types.ObjectId(req.userId));

    await poll.save();
    return res.json({ message: "Vote recorded.", poll });
  } catch (e) {
    console.error("Vote error:", e);
    return res.status(500).json({ message: "Server error." });
  }
});

app.get("/", (_req, res) => {
  res.send("API is running");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});