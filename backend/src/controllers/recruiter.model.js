import recruiterModel from "../models/recruiter.model.js";
import userModel from "../models/User.model.js";
import inputModel from "../models/input.model.js";
import crypto from "crypto";
async function saveAnalysis(req, res) {
  try {
    const { matchPercentage, jobTitle } = req.body;

    // In dev-bypass (mock auth) mode the uid is a plain string, not a Mongo ObjectId.
    // Resolve the user by email and upsert a local Mongo record so the flow works.
    let user = null;
    try {
      user = await userModel.findById(req.user.id).select("username email");
    } catch {
      user = null;
    }

    if (!user && req.user.email) {
      user = await userModel.findOne({ email: req.user.email }).select("username email");
    }

    if (!user) {
      user = await userModel.create({
        email: req.user.email || `dev-${req.user.uid}@example.com`,
        username: req.user.name || 'Local Dev User',
        password: crypto.randomBytes(32).toString('hex'),
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userObjectId = user._id;

    const input = await inputModel
      .findOne({ user: userObjectId })
      .sort({ createdAt: -1 });
    const resumeUrl = input?.resume || "";

    const doc = await recruiterModel.findOneAndUpdate(
      { userId: userObjectId },
      {
        userId: userObjectId,
        username: user.username,
        email: user.email,
        resumeUrl,
        matchPercentage: Math.round(matchPercentage),
        jobTitle: jobTitle || "Software Developer",
      },
      { upsert: true, new: true },
    );

    return res.status(200).json({
      success: true,
      data: doc,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

async function getLeaderboard(req, res) {
  try {
    const results = await recruiterModel.find().sort({ matchPercentage: -1 });

    // console.log(results);

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

export default {
  saveAnalysis,
  getLeaderboard,
};
