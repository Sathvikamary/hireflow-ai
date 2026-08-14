import "dotenv/config";

import express from "express";
import cors from "cors";
import multer from "multer";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

const app = express();

const PORT = 5050;

const GEMINI_API_KEY: string =
  process.env.GEMINI_API_KEY || "";

const GEMINI_MODEL: string =
  process.env.GEMINI_MODEL || "gemini-3.5-flash";

if (!GEMINI_API_KEY) {
  console.error("ERROR: GEMINI_API_KEY is missing from .env");
  process.exit(1);
}

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json({ limit: "20mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

type AnalysisResult = {
  overallMatch: number;
  strongSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weakAreas: string[];
  recommendations: string[];
};

function cleanText(text: string): string {
  return text
    .replace(/\r/g, "")
    .replace(/\t+/g, " ")
    .replace(/[ ]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractPdfText(
  buffer: Buffer
): Promise<string> {
  const parser = new PDFParse({
    data: buffer,
  });

  try {
    const result = await parser.getText();

    return cleanText(result.text || "");
  } finally {
    await parser.destroy();
  }
}

async function extractDocxText(
  buffer: Buffer
): Promise<string> {
  const result = await mammoth.extractRawText({
    buffer,
  });

  return cleanText(result.value || "");
}

async function extractResumeText(
  file: Express.Multer.File
): Promise<string> {
  const fileName = file.originalname.toLowerCase();

  if (
    file.mimetype === "application/pdf" ||
    fileName.endsWith(".pdf")
  ) {
    return extractPdfText(file.buffer);
  }

  if (
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.endsWith(".docx")
  ) {
    return extractDocxText(file.buffer);
  }

  throw new Error(
    "Unsupported resume format. Please upload a PDF or DOCX file."
  );
}

function removeCodeFences(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractJsonFromText(text: string): unknown {
  const cleaned = removeCodeFences(text);

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error(
        "Gemini did not return valid JSON."
      );
    }

    const jsonText = cleaned.slice(
      firstBrace,
      lastBrace + 1
    );

    return JSON.parse(jsonText);
  }
}

function normalizeArray(
  value: unknown
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => String(item).trim())
    .filter(Boolean);
}

function normalizeAnalysis(
  value: unknown
): AnalysisResult {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    throw new Error(
      "Gemini returned an invalid analysis format."
    );
  }

  const data = value as Record<string, unknown>;

  const overallMatch = Number(
    data.overallMatch
  );

  if (
    !Number.isFinite(overallMatch)
  ) {
    throw new Error(
      "Gemini returned an invalid overall match score."
    );
  }

  return {
    overallMatch: Math.max(
      0,
      Math.min(100, Math.round(overallMatch))
    ),

    strongSkills: normalizeArray(
      data.strongSkills
    ),

    missingSkills: normalizeArray(
      data.missingSkills
    ),

    strengths: normalizeArray(
      data.strengths
    ),

    weakAreas: normalizeArray(
      data.weakAreas
    ),

    recommendations: normalizeArray(
      data.recommendations
    ),
  };
}

async function analyzeWithGemini(
  resumeText: string,
  jobDescription: string
): Promise<AnalysisResult> {
  const prompt = `
You are an expert AI recruitment assistant for HireFlow AI.

Analyze the candidate resume against the job description.

IMPORTANT:
- Use ONLY the information contained in the resume and job description.
- Do not invent candidate experience.
- Do not assume skills that are not present.
- Give a realistic match percentage.
- Identify skills clearly present in the resume.
- Identify important skills from the job description that are missing.
- Identify resume strengths.
- Identify weak areas.
- Give practical recommendations.

Return ONLY valid JSON.

Do not use markdown.
Do not use code fences.
Do not add explanations before or after the JSON.

The JSON must have exactly this structure:

{
  "overallMatch": 75,
  "strongSkills": [
    "React",
    "JavaScript"
  ],
  "missingSkills": [
    "AWS",
    "Docker"
  ],
  "strengths": [
    "Strong frontend project experience",
    "Good JavaScript knowledge"
  ],
  "weakAreas": [
    "Limited cloud experience"
  ],
  "recommendations": [
    "Add measurable project achievements",
    "Highlight relevant frontend technologies"
  ]
}

RESUME:

${resumeText}

JOB DESCRIPTION:

${jobDescription}
`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
      },

      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],

        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  const responseText =
    await response.text();

  if (!response.ok) {
    console.error(
      "GEMINI API ERROR:",
      response.status,
      responseText
    );

    let message =
      "Gemini API request failed.";

    try {
      const errorData =
        JSON.parse(responseText);

      if (
        errorData?.error?.message
      ) {
        message =
          errorData.error.message;
      }
    } catch {
      if (responseText.trim()) {
        message = responseText;
      }
    }

    throw new Error(message);
  }

  let data: any;

  try {
    data = JSON.parse(responseText);
  } catch {
    console.error(
      "INVALID GEMINI RESPONSE:",
      responseText
    );

    throw new Error(
      "Gemini returned an invalid response."
    );
  }

  const generatedText =
    data?.candidates?.[0]?.content?.parts
      ?.map((part: any) => part?.text || "")
      .join("")
      .trim();

  if (!generatedText) {
    console.error(
      "EMPTY GEMINI RESPONSE:",
      JSON.stringify(data, null, 2)
    );

    throw new Error(
      "Gemini did not return any analysis."
    );
  }

  let parsed: unknown;

  try {
    parsed =
      extractJsonFromText(
        generatedText
      );
  } catch (error) {
    console.error(
      "GEMINI INVALID JSON:",
      generatedText
    );

    throw new Error(
      "Gemini returned an invalid analysis format."
    );
  }

  return normalizeAnalysis(parsed);
}

app.get(
  "/",
  (_req, res) => {
    res.json({
      success: true,
      message:
        "HireFlow AI Resume Analysis Server is running.",
      model: GEMINI_MODEL,
      pdfSupport: true,
      docxSupport: true,
    });
  }
);

app.get(
  "/api/health",
  (_req, res) => {
    res.json({
      success: true,
      server: "HireFlow AI Resume Analysis",
      model: GEMINI_MODEL,
      geminiApiKey:
        GEMINI_API_KEY
          ? "FOUND"
          : "NOT FOUND",
      pdfSupport: true,
      docxSupport: true,
    });
  }
);

app.post(
  "/api/analyze-resume",
  upload.single("resume"),
  async (req, res) => {
    try {
      const jobDescription =
        typeof req.body?.jobDescription ===
        "string"
          ? req.body.jobDescription.trim()
          : "";

      const resumeTextFromClient =
        typeof req.body?.resumeText ===
        "string"
          ? req.body.resumeText.trim()
          : "";

      const file =
        req.file;

      if (
        !jobDescription
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Job description is required.",
        });
      }

      let resumeText =
        resumeTextFromClient;

      if (file) {
        console.log(
          "Resume received:",
          file.originalname
        );

        console.log(
          "Resume size:",
          file.size,
          "bytes"
        );

        resumeText =
          await extractResumeText(
            file
          );
      }

      if (!resumeText) {
        return res.status(400).json({
          success: false,
          message:
            "No readable resume content was found. Please upload a PDF or DOCX resume containing selectable text.",
        });
      }

      console.log(
        "Extracted resume characters:",
        resumeText.length
      );

      console.log(
        "Starting Gemini analysis..."
      );

      const analysis =
        await analyzeWithGemini(
          resumeText,
          jobDescription
        );

      console.log(
        "Gemini analysis completed."
      );

      return res.json({
        success: true,
        analysis,
      });
    } catch (error: unknown) {
      console.error(
        "RESUME ANALYSIS ERROR:",
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : "Unable to analyze resume.";

      return res.status(500).json({
        success: false,
        message,
      });
    }
  }
);

app.listen(
  PORT,
  () => {
    console.log(
      `Server: http://localhost:${PORT}`
    );

    console.log(
      `Model: ${GEMINI_MODEL}`
    );

    console.log(
      `Gemini API key: ${
        GEMINI_API_KEY
          ? "FOUND"
          : "NOT FOUND"
      }`
    );

    console.log(
      "PDF support: ENABLED"
    );

    console.log(
      "DOCX support: ENABLED"
    );
  }
);
