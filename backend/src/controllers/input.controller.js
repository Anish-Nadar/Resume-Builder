import inputModel from "../models/input.model.js";
import userModel from "../models/User.model.js";
import { extractSkills } from "../utils/resumeparser.js";
import axios from "axios";
import { PDFParse } from "pdf-parse";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

/**
 * Normalizes the multipart `data` field into the object shape expected by the
 * profile upload flow.
 *
 * @param {unknown} data Raw `req.body.data` payload from the upload request.
 * @returns {Record<string, unknown> | null} A plain object for valid payloads,
 * `{}` for omitted payloads, or `null` when the input is invalid JSON or not an object.
 */
function parseInputDataPayload(data) {
  if (data === undefined || data === null) {
    return {};
  }

  if (
    typeof data === "object" &&
    !Array.isArray(data)
  ) {
    return data;
  }

  try {
    if (typeof data !== "string" || data.trim() === "") {
      return null;
    }

    const parsedData = JSON.parse(data);

    if (
      parsedData === null ||
      Array.isArray(parsedData) ||
      typeof parsedData !== "object"
    ) {
      return null;
    }

    return parsedData;
  } catch {
    return null;
  }
}

/**
 * Creates an input profile entry from the uploaded resume and structured form data.
 *
 * @param {import("express").Request} req Express request containing multipart form data.
 * @param {import("express").Response} res Express response used to return upload status.
 * @returns {Promise<import("express").Response>} The JSON response for the upload attempt.
 */
async function inputupload(req, res) {
  try {
    const parsedData = parseInputDataPayload(req.body.data);

    if (parsedData === null) {
      return res.status(400).json({
        message: "Invalid JSON format in request body",
      });
    }

    // In dev-bypass (mock auth) mode the uid is a plain string, not a Mongo ObjectId.
    // Look the user up by email and upsert a local Mongo record so the upload flow works.
    let user = null;
    try {
      user = await userModel.findById(req.user.id);
    } catch {
      user = null;
    }

    if (!user && req.user.email) {
      user = await userModel.findOne({ email: req.user.email });
    }

    if (!user) {
      user = await userModel.create({
        email: req.user.email || `dev-${req.user.uid}@example.com`,
        username: req.user.name || 'Local Dev User',
        password: crypto.randomBytes(32).toString('hex'),
      });
    }

    let experienceLevel = "Entry";

    if (parsedData.experience?.includes("Junior")) {
      experienceLevel = "Junior";
    } else if (parsedData.experience?.includes("Mid")) {
      experienceLevel = "Mid";
    } else if (parsedData.experience?.includes("Senior")) {
      experienceLevel = "Senior";
    }

    let supportingDocumentURL = null;
    let resumeText = "";
    let extractedSkills = [];

    
    if (req.file) {
      supportingDocumentURL = req.file?.path || null;

      let pdfBuffer;
      if (supportingDocumentURL && (supportingDocumentURL.startsWith("http://") || supportingDocumentURL.startsWith("https://"))) {
        // Cloudinary URL => download it
        const response = await axios.get(supportingDocumentURL, {
          responseType: "arraybuffer",
        });
        pdfBuffer = response.data;
      } else if (supportingDocumentURL) {
        // Local disk path => read directly from disk
        pdfBuffer = await fs.readFile(supportingDocumentURL);
      }

      if (pdfBuffer) {
        const parser = new PDFParse({ data: pdfBuffer });
        const pdfData = await parser.getText({ pageJoiner: '\n' });
        await parser.destroy().catch(() => {});

        resumeText = pdfData.text.replace(/\s+/g, " ").trim();

        extractedSkills = extractSkills(resumeText);

        console.log("EXTRACTED SKILLS:", extractedSkills);
      }
    }

    
    const manualSkills = parsedData.techSkills || [];

    
    const combinedSkills = [...manualSkills, ...extractedSkills];

    
    const uniqueSkills = [...new Set(combinedSkills)];

    
    const techSkills = uniqueSkills.map((skill) => ({
      name: skill,
    }));

    
    const newInput = await inputModel.create({
      user: user._id,
      name: parsedData.name,
      jobRole: parsedData.jobRole,
      experienceLevel,
      techSkills,
      softSkills: parsedData.softSkills || [],
      resume: supportingDocumentURL,
      resumeText,
    });

    return res.status(201).json({
      message: "Profile + Resume uploaded successfully",
      data: newInput,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: err.message,
    });
  }
}

/**
 * Returns the most recently created input profile for the authenticated user.
 *
 * @param {import("express").Request} req Express request for the current user.
 * @param {import("express").Response} res Express response used to return the profile data.
 * @returns {Promise<void>} Resolves after the response has been sent.
 */
async function getinput(req, res) {
  try {
    let userId = req.user.id;
    try {
      // Validate ObjectId; if invalid, resolve the user by email
      const { default: mongoose } = await import('mongoose');
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        const user = await userModel.findOne({ email: req.user.email });
        if (user) userId = user._id;
      }
    } catch {
      // fall through with raw id
    }

    const data = await inputModel    
      .findOne({ user: userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "data fetched successfully",
      data,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
}

export {
  parseInputDataPayload,
  inputupload,
  getinput,
};
