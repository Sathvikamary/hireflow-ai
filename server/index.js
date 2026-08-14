import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json({ limit: "10mb" }));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not configured.");
}

const ai = new GoogleGenAI({
  apiKey,
});

/*
 * HEALTH CHECK
 */

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "HireFlow AI backend is running",
  });
});

/*
 * RESUME ANALYSIS
 */

app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText) {
      return res.status(400).json({
        success: false,
        message: "Resume text is required.",
      });
    }

    const prompt = `
You are an AI recruitment assistant for HireFlow AI.

Analyze the candidate resume against the provided job description.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription || "No specific job description provided."}

Return ONLY valid JSON with this exact structure:

{
  "candidate": {
    "name": "",
    "email": "",
    "phone": "",
    "location": ""
  },
  "skills": [],
  "education": [],
  "experience": [],
  "projects": [],
  "certifications": [],
  "languages": [],
  "totalExperience": "",
  "resumeScore": 0,
  "matching": {
    "matchPercentage": 0,
    "strongSkills": [],
    "missingSkills": [],
    "weakAreas": [],
    "recommendation": ""
  },
  "summary": ""
}

Rules:

- resumeScore must be a number between 0 and 100.
- matchPercentage must be a number between 0 and 100.
- Do not invent information that is not present in the resume.
- If information is unavailable, use an empty string or empty array.
- Compare the resume against the job description when one is provided.
- Identify skills that are actually present in the resume.
- Identify important skills required by the job description but missing from the resume.
- Identify realistic weak areas.
- Give a short practical recommendation for the recruiter.
- Return JSON only.
`;

    console.log("Sending resume to Gemini...");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    console.log("Gemini response received.");

    let analysis;

    try {
      analysis = JSON.parse(text);
    } catch (parseError) {
      console.error("Gemini returned invalid JSON:");
      console.error(text);
      console.error(parseError);

      return res.status(500).json({
        success: false,
        message: "AI returned an invalid response.",
      });
    }

    /*
     * Keep scores between 0 and 100.
     */

    if (typeof analysis.resumeScore === "number") {
      analysis.resumeScore = Math.max(
        0,
        Math.min(100, Math.round(analysis.resumeScore))
      );
    }

    if (
      analysis.matching &&
      typeof analysis.matching.matchPercentage === "number"
    ) {
      analysis.matching.matchPercentage = Math.max(
        0,
        Math.min(100, Math.round(analysis.matching.matchPercentage))
      );
    }

    return res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("================================");
    console.error("RESUME ANALYSIS ERROR");
    console.error("================================");
    console.error(error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to analyze resume.",
    });
  }
});

/*
 * START SERVER
 */

app.listen(PORT, () => {
  console.log(
    `HireFlow AI backend running on http://localhost:${PORT}`
  );
});