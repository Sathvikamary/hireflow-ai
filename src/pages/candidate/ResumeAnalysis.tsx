import { useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";

type AnalysisResult = {
  overallMatch: number;
  strongSkills: string[];
  missingSkills: string[];
  strengths: string[];
  weakAreas: string[];
  recommendations: string[];
};

const API_URL = "http://localhost:5050";

function ResumeAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setError(null);
    setResult(null);

    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const fileName = selectedFile.name.toLowerCase();

    const isPDF =
      selectedFile.type === "application/pdf" ||
      fileName.endsWith(".pdf");

    const isDOCX =
      selectedFile.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx");

    if (!isPDF && !isDOCX) {
      setError("Please upload a PDF or DOCX resume.");
      setFile(null);
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (selectedFile.size > maxSize) {
      setError("Resume must be smaller than 10 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const uploadResume = async (userId: string) => {
    if (!file) {
      throw new Error("Please upload your resume first.");
    }

    setUploading(true);

    try {
      const extension =
        file.name.split(".").pop()?.toLowerCase() || "pdf";

      const fileName = `${userId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(fileName, file, {
          upsert: true,
          contentType:
            file.type || "application/octet-stream",
        });

      if (uploadError) {
        const message = uploadError.message.toLowerCase();

        if (message.includes("bucket not found")) {
          throw new Error(
            'Supabase Storage bucket "resumes" was not found.'
          );
        }

        if (
          message.includes("row-level security") ||
          message.includes("permission")
        ) {
          throw new Error(
            "Supabase Storage permission denied. Check the Storage policies for the resumes bucket."
          );
        }

        throw new Error(
          `Resume upload failed: ${uploadError.message}`
        );
      }

      const { data } = supabase.storage
        .from("resumes")
        .getPublicUrl(fileName);

      if (!data?.publicUrl) {
        throw new Error(
          "Could not generate the resume URL."
        );
      }

      return {
        fileName,
        resumeUrl: data.publicUrl,
      };
    } finally {
      setUploading(false);
    }
  };

  const saveResumeRecord = async (
    userId: string,
    resumeUrl: string
  ) => {
    if (!file) return;

    const { error } = await supabase
      .from("resumes")
      .insert({
        candidate_id: userId,
        resume_url: resumeUrl,
        file_name: file.name,
      });

    if (error) {
      console.warn(
        "Resume record was not saved:",
        error.message
      );
    }
  };

  const analyzeWithGemini = async (
    resumeFile: File,
    jobDescriptionText: string
  ): Promise<AnalysisResult> => {
    const formData = new FormData();

    formData.append("resume", resumeFile);
    formData.append(
      "jobDescription",
      jobDescriptionText
    );

    let response: Response;

    try {
      response = await fetch(
        `${API_URL}/api/analyze-resume`,
        {
          method: "POST",
          body: formData,
        }
      );
    } catch (fetchError) {
      console.error(
        "BACKEND CONNECTION ERROR:",
        fetchError
      );

      throw new Error(
        "Failed to connect to the Gemini server. Make sure the backend is running on http://localhost:5050."
      );
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "The resume analysis server returned an invalid response."
      );
    }

    if (!response.ok) {
      let serverError =
        "Gemini analysis failed.";

      if (
        typeof data === "object" &&
        data !== null
      ) {
        const objectData =
          data as Record<string, unknown>;

        if (
          typeof objectData.error === "string"
        ) {
          serverError = objectData.error;
        } else if (
          typeof objectData.message === "string"
        ) {
          serverError = objectData.message;
        }
      }

      throw new Error(serverError);
    }

    if (
      typeof data === "object" &&
      data !== null
    ) {
      const objectData =
        data as Record<string, unknown>;

      if (
        objectData.success === true &&
        objectData.analysis
      ) {
        return objectData.analysis as AnalysisResult;
      }
    }

    throw new Error(
      "Gemini returned an invalid analysis result."
    );
  };

  const saveAnalysis = async (
    userId: string,
    resumeUrl: string,
    analysis: AnalysisResult
  ) => {
    const { error } = await supabase
      .from("resume_analyses")
      .insert({
        candidate_id: userId,
        resume_url: resumeUrl,
        match_percentage: analysis.overallMatch,
        strong_skills: analysis.strongSkills,
        missing_skills: analysis.missingSkills,
        strengths: analysis.strengths,
        weak_areas: analysis.weakAreas,
        recommendations:
          analysis.recommendations,
      });

    if (error) {
      console.warn(
        "Analysis could not be saved:",
        error.message
      );
    }
  };

  const analyzeResume = async () => {
    setError(null);
    setResult(null);

    if (!file) {
      setError(
        "Please upload your resume first."
      );
      return;
    }

    if (!jobDescription.trim()) {
      setError(
        "Please enter the job description."
      );
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session?.user) {
        throw new Error(
          "Please log in as a candidate before analyzing your resume."
        );
      }

      const userId = session.user.id;

      const { resumeUrl } =
        await uploadResume(userId);

      await saveResumeRecord(
        userId,
        resumeUrl
      );

      const analysis =
        await analyzeWithGemini(
          file,
          jobDescription
        );

      setResult(analysis);

      await saveAnalysis(
        userId,
        resumeUrl,
        analysis
      );
    } catch (err: unknown) {
      console.error(
        "RESUME ANALYSIS ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to analyze the resume. Please try again."
        );
      }
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const getMatchMessage = (score: number) => {
    if (score >= 80) {
      return "Excellent match for this position.";
    }

    if (score >= 60) {
      return "Good match with some areas to improve.";
    }

    return "Consider improving your skills for this role.";
  };

  return (
    <PremiumPageLayout>
      <div className="min-h-screen bg-transparent text-white">

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <header className="relative z-30 border-b border-white/[0.08] bg-black/10 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

            <Link
              to="/candidate"
              className="group flex items-center gap-3"
            >
              <div
                className="
                  flex h-11 w-11 items-center justify-center
                  rounded-2xl
                  border border-white/10
                  bg-gradient-to-br
                  from-pink-500/20
                  via-violet-500/20
                  to-cyan-400/20
                  text-xl
                  shadow-[0_0_30px_rgba(168,85,247,0.2)]
                  transition duration-300
                  group-hover:scale-105
                "
              >
                ✦
              </div>

              <div>
                <div className="text-lg font-bold">
                  HireFlow{" "}
                  <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    AI
                  </span>
                </div>

                <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                  Candidate Intelligence
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-6 md:flex">
              <Link
                to="/candidate"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                to="/candidate/jobs"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Find Jobs
              </Link>

              <Link
                to="/candidate/applications"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Applications
              </Link>

              <Link
                to="/candidate/profile"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Profile
              </Link>
            </nav>

          </div>
        </header>

        {/* =====================================================
            MAIN
        ===================================================== */}

        <main className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:px-10">

          {/* HERO */}

          <section className="mb-10">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-pink-300 backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-[0_0_12px_rgba(244,114,182,1)]" />
              Gemini Intelligence
            </div>

            <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Turn your resume into
              <span className="block bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                hiring intelligence.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-white/45 sm:text-lg">
              Upload your resume, compare it against a target
              job, and let Gemini AI identify your strengths,
              skill gaps, weak areas, and opportunities to
              improve.
            </p>

          </section>

          {/* ERROR */}

          {error && (
            <div className="mb-7 overflow-hidden rounded-2xl border border-red-400/20 bg-red-500/[0.08] p-5 backdrop-blur-xl">

              <div className="flex gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-300">
                  !
                </div>

                <div>
                  <p className="font-semibold text-red-300">
                    Analysis Error
                  </p>

                  <p className="mt-1 text-sm leading-6 text-red-200/70">
                    {error}
                  </p>

                  {error
                    .toLowerCase()
                    .includes("bucket") && (
                    <p className="mt-3 text-xs text-red-200/60">
                      Make sure your Supabase Storage
                      bucket is named{" "}
                      <strong>resumes</strong>.
                    </p>
                  )}

                  {error
                    .toLowerCase()
                    .includes("permission") && (
                    <p className="mt-3 text-xs text-red-200/60">
                      Check the Storage policies for
                      the resumes bucket.
                    </p>
                  )}

                  {error
                    .toLowerCase()
                    .includes("localhost:5050") && (
                    <div className="mt-3 text-xs text-red-200/70">
                      Start the Gemini server in another
                      terminal:
                      <code className="ml-2 rounded-lg bg-black/30 px-2 py-1">
                        npx tsx server/analyze-resume.ts
                      </code>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* =====================================================
              INPUT CARDS
          ===================================================== */}

          <div className="grid gap-6 lg:grid-cols-2">

            {/* RESUME */}

            <section
              className="
                group relative overflow-hidden
                rounded-[2rem]
                border border-white/[0.10]
                bg-white/[0.045]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition duration-500
                hover:-translate-y-1
                hover:border-pink-400/20
              "
            >

              <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-pink-500/10 blur-[70px]" />

              <div className="relative">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">
                      Step 01
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                      Upload Resume
                    </h2>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-400/[0.08] text-2xl">
                    📄
                  </div>

                </div>

                <p className="mt-3 text-sm leading-6 text-white/40">
                  Upload your latest PDF or DOCX resume.
                  Maximum size: 10 MB.
                </p>

                <label
                  className="
                    mt-6 flex min-h-[245px]
                    cursor-pointer flex-col
                    items-center justify-center
                    rounded-2xl
                    border border-dashed
                    border-white/15
                    bg-black/10
                    p-8 text-center
                    transition duration-300
                    hover:border-pink-400/40
                    hover:bg-pink-400/[0.03]
                  "
                >

                  <div
                    className="
                      mb-5 flex h-16 w-16
                      items-center justify-center
                      rounded-2xl
                      bg-gradient-to-br
                      from-pink-500/20
                      via-violet-500/20
                      to-cyan-400/20
                      text-3xl
                      shadow-[0_0_35px_rgba(168,85,247,0.15)]
                    "
                  >
                    {file ? "✓" : "↑"}
                  </div>

                  <p className="max-w-xs break-all font-semibold text-white">
                    {file
                      ? file.name
                      : "Click to upload your resume"}
                  </p>

                  <p className="mt-2 text-sm text-white/30">
                    PDF or DOCX
                  </p>

                  <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                </label>

                {file && (
                  <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                        ✓
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-emerald-300">
                          Resume ready
                        </p>

                        <p className="mt-1 truncate text-xs text-white/35">
                          {file.name}
                        </p>
                      </div>

                    </div>

                    <p className="mt-3 text-xs text-white/30">
                      {(
                        file.size /
                        1024 /
                        1024
                      ).toFixed(2)}{" "}
                      MB
                    </p>

                  </div>
                )}

              </div>

            </section>

            {/* JOB DESCRIPTION */}

            <section
              className="
                group relative overflow-hidden
                rounded-[2rem]
                border border-white/[0.10]
                bg-white/[0.045]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition duration-500
                hover:-translate-y-1
                hover:border-cyan-400/20
              "
            >

              <div className="pointer-events-none absolute -left-20 -top-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-[70px]" />

              <div className="relative">

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                      Step 02
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                      Target Job
                    </h2>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.08] text-2xl">
                    ◈
                  </div>

                </div>

                <p className="mt-3 text-sm leading-6 text-white/40">
                  Paste the job description you want Gemini
                  AI to compare your resume against.
                </p>

                <textarea
                  value={jobDescription}
                  onChange={(event) =>
                    setJobDescription(
                      event.target.value
                    )
                  }
                  placeholder="Example: We are looking for a React developer with TypeScript, Node.js, PostgreSQL and AWS experience..."
                  rows={10}
                  className="
                    mt-6 min-h-[245px] w-full
                    resize-none rounded-2xl
                    border border-white/10
                    bg-black/10
                    p-5
                    text-sm leading-6 text-white
                    outline-none
                    placeholder:text-white/20
                    transition
                    focus:border-cyan-400/40
                    focus:bg-white/[0.03]
                    focus:ring-2
                    focus:ring-cyan-400/10
                  "
                />

                <div className="mt-3 flex items-center justify-between">

                  <span className="text-xs uppercase tracking-wider text-white/20">
                    Job requirements
                  </span>

                  <span className="text-xs text-white/30">
                    {jobDescription.length} characters
                  </span>

                </div>

              </div>

            </section>

          </div>

          {/* =====================================================
              ANALYZE BUTTON
          ===================================================== */}

          <div className="relative mt-7">

            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-500/20 via-violet-500/20 to-cyan-400/20 blur-xl" />

            <button
              type="button"
              onClick={() =>
                void analyzeResume()
              }
              disabled={loading}
              className="
                group relative w-full
                overflow-hidden rounded-2xl
                border border-white/10
                bg-gradient-to-r
                from-pink-500
                via-violet-500
                to-cyan-400
                px-6 py-5
                text-lg font-black
                shadow-[0_0_45px_rgba(168,85,247,0.25)]
                transition duration-300
                hover:scale-[1.01]
                hover:shadow-[0_0_65px_rgba(236,72,153,0.35)]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >

              <span className="relative z-10 flex items-center justify-center gap-3">

                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                    {uploading
                      ? "Uploading Resume..."
                      : "Gemini AI is analyzing..."}
                  </>
                ) : (
                  <>
                    ✦ Analyze Resume with Gemini AI
                    <span className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}

              </span>

              <span className="absolute inset-0 -translate-x-full bg-white/20 transition duration-700 group-hover:translate-x-full" />

            </button>

          </div>

          {/* =====================================================
              RESULTS
          ===================================================== */}

          {result && (
            <section className="mt-12">

              <div className="mb-7">

                <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                  AI Analysis Complete
                </div>

                <h2 className="mt-5 text-3xl font-black sm:text-4xl">
                  Your resume intelligence
                </h2>

                <p className="mt-2 text-white/40">
                  Gemini analyzed your resume against
                  the target position.
                </p>

              </div>

              {/* MATCH SCORE */}

              <div
                className="
                  relative overflow-hidden
                  rounded-[2rem]
                  border border-white/10
                  bg-white/[0.045]
                  p-8
                  text-center
                  backdrop-blur-2xl
                "
              >

                <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-[80px]" />

                <div className="relative">

                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/30">
                    Overall Match
                  </p>

                  <div className="mx-auto mt-6 flex h-44 w-44 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-pink-500/10 via-violet-500/10 to-cyan-400/10 shadow-[0_0_60px_rgba(168,85,247,0.18)]">

                    <div>
                      <div className="text-6xl font-black bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                        {result.overallMatch}%
                      </div>

                      <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/30">
                        Match Score
                      </div>
                    </div>

                  </div>

                  <p className="mx-auto mt-6 max-w-xl text-white/45">
                    {getMatchMessage(
                      result.overallMatch
                    )}
                  </p>

                </div>

              </div>

              {/* SKILL CARDS */}

              <div className="mt-6 grid gap-6 md:grid-cols-3">

                {/* STRONG */}

                <div className="rounded-[1.7rem] border border-emerald-400/15 bg-white/[0.04] p-6 backdrop-blur-xl">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                      ✓
                    </div>

                    <h3 className="text-lg font-bold text-emerald-300">
                      Strong Skills
                    </h3>

                  </div>

                  <div className="mt-5 space-y-3">

                    {result.strongSkills.length > 0 ? (
                      result.strongSkills.map(
                        (skill, index) => (
                          <div
                            key={`${skill}-${index}`}
                            className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.05] px-4 py-3 text-sm text-emerald-200/80"
                          >
                            {skill}
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-sm text-white/30">
                        No strong skills identified.
                      </p>
                    )}

                  </div>

                </div>

                {/* MISSING */}

                <div className="rounded-[1.7rem] border border-pink-400/15 bg-white/[0.04] p-6 backdrop-blur-xl">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-400/10 text-pink-300">
                      ×
                    </div>

                    <h3 className="text-lg font-bold text-pink-300">
                      Missing Skills
                    </h3>

                  </div>

                  <div className="mt-5 space-y-3">

                    {result.missingSkills.length > 0 ? (
                      result.missingSkills.map(
                        (skill, index) => (
                          <div
                            key={`${skill}-${index}`}
                            className="rounded-xl border border-pink-400/10 bg-pink-400/[0.05] px-4 py-3 text-sm text-pink-200/80"
                          >
                            {skill}
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-sm text-white/30">
                        No major missing skills detected.
                      </p>
                    )}

                  </div>

                </div>

                {/* WEAK AREAS */}

                <div className="rounded-[1.7rem] border border-amber-400/15 bg-white/[0.04] p-6 backdrop-blur-xl">

                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                      !
                    </div>

                    <h3 className="text-lg font-bold text-amber-300">
                      Weak Areas
                    </h3>

                  </div>

                  <div className="mt-5 space-y-3">

                    {result.weakAreas.length > 0 ? (
                      result.weakAreas.map(
                        (area, index) => (
                          <div
                            key={`${area}-${index}`}
                            className="rounded-xl border border-amber-400/10 bg-amber-400/[0.05] px-4 py-3 text-sm text-amber-200/80"
                          >
                            {area}
                          </div>
                        )
                      )
                    ) : (
                      <p className="text-sm text-white/30">
                        No weak areas identified.
                      </p>
                    )}

                  </div>

                </div>

              </div>

              {/* STRENGTHS */}

              <div className="mt-6 rounded-[1.7rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                    ✦
                  </div>

                  <div>
                    <h3 className="text-xl font-bold">
                      Resume Strengths
                    </h3>

                    <p className="text-sm text-white/30">
                      What is already working in your resume
                    </p>
                  </div>

                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-2">

                  {result.strengths.length > 0 ? (
                    result.strengths.map(
                      (strength, index) => (
                        <div
                          key={`${strength}-${index}`}
                          className="rounded-xl border border-white/[0.07] bg-black/10 p-4 text-sm leading-6 text-white/60 transition hover:border-cyan-400/20 hover:bg-cyan-400/[0.03]"
                        >
                          <span className="mr-2 text-cyan-300">
                            ✓
                          </span>
                          {strength}
                        </div>
                      )
                    )
                  ) : (
                    <p className="text-sm text-white/30">
                      No specific resume strengths were
                      identified.
                    </p>
                  )}

                </div>

              </div>

              {/* RECOMMENDATIONS */}

              <div className="mt-6 rounded-[1.7rem] border border-violet-400/15 bg-white/[0.04] p-7 backdrop-blur-xl">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
                    ◈
                  </div>

                  <div>
                    <h3 className="text-xl font-bold">
                      AI Recommendations
                    </h3>

                    <p className="text-sm text-white/30">
                      Personalized ways to improve your
                      application
                    </p>
                  </div>

                </div>

                <div className="mt-6 space-y-3">

                  {result.recommendations.length > 0 ? (
                    result.recommendations.map(
                      (
                        recommendation,
                        index
                      ) => (
                        <div
                          key={`${recommendation}-${index}`}
                          className="flex gap-4 rounded-xl border border-white/[0.07] bg-black/10 p-4 transition hover:border-violet-400/20 hover:bg-violet-400/[0.03]"
                        >

                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400/20 to-cyan-400/20 text-xs font-bold text-violet-300">
                            {index + 1}
                          </div>

                          <p className="text-sm leading-6 text-white/60">
                            {recommendation}
                          </p>

                        </div>
                      )
                    )
                  ) : (
                    <p className="text-sm text-white/30">
                      No recommendations were generated.
                    </p>
                  )}

                </div>

              </div>

            </section>
          )}

        </main>

        {/* FOOTER */}

        <footer className="relative z-10 border-t border-white/[0.07] bg-black/10">

          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">

            <div className="flex flex-col gap-3 text-sm text-white/25 sm:flex-row sm:items-center sm:justify-between">

              <span>
                © {new Date().getFullYear()} HireFlow AI
              </span>

              <span className="uppercase tracking-[0.2em]">
                AI-powered recruitment platform
              </span>

            </div>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default ResumeAnalysis;