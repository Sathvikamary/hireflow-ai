import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Assessment = {
  id: string;
  title: string;
  difficulty: string | null;
  duration_minutes: number | null;
  passing_score: number | null;
};

type AssessmentQuestion = {
  id: string;
  assessment_id: string;
  question_number: number;
  title: string;
  description: string | null;
  starter_code: string | null;
  difficulty: string | null;
};

const FALLBACK_CODE = `function twoSum(numbers, target) {
  // Write your solution here

  return [];
}`;

function CodingTest() {
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [question, setQuestion] =
    useState<AssessmentQuestion | null>(null);

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("JavaScript");

  const [timeLeft, setTimeLeft] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [testResult, setTestResult] = useState<
    "idle" | "passed" | "failed"
  >("idle");

  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  // ============================================================
  // LOAD ASSESSMENT
  // ============================================================

  useEffect(() => {
    const loadAssessment = async () => {
      try {
        setLoading(true);
        setError("");

        // Get logged-in candidate
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (!session?.user) {
          throw new Error("Please log in as a candidate.");
        }

        // --------------------------------------------------------
        // 1. Get assessment
        // --------------------------------------------------------

        const {
          data: assessmentData,
          error: assessmentError,
        } = await supabase
          .from("assessments")
          .select(
            "id, title, difficulty, duration_minutes, passing_score"
          )
          .eq("title", "Full Stack Developer Assessment")
          .limit(1)
          .maybeSingle();

        if (assessmentError) {
          throw assessmentError;
        }

        if (!assessmentData) {
          throw new Error(
            "Full Stack Developer Assessment was not found."
          );
        }

        const loadedAssessment =
          assessmentData as Assessment;

        setAssessment(loadedAssessment);

        // --------------------------------------------------------
        // 2. Get first question
        // --------------------------------------------------------

        const {
          data: questionData,
          error: questionError,
        } = await supabase
          .from("assessment_questions")
          .select(
            `
            id,
            assessment_id,
            question_number,
            title,
            description,
            starter_code,
            difficulty
            `
          )
          .eq("assessment_id", loadedAssessment.id)
          .order("question_number", {
            ascending: true,
          })
          .limit(1)
          .maybeSingle();

        if (questionError) {
          throw questionError;
        }

        if (!questionData) {
          throw new Error(
            "No questions were found for this assessment."
          );
        }

        const loadedQuestion =
          questionData as AssessmentQuestion;

        setQuestion(loadedQuestion);

        // --------------------------------------------------------
        // 3. Set starter code
        // --------------------------------------------------------

        setCode(
          loadedQuestion.starter_code?.trim()
            ? loadedQuestion.starter_code
            : FALLBACK_CODE
        );

        // --------------------------------------------------------
        // 4. Set timer
        // --------------------------------------------------------

        const duration =
          loadedAssessment.duration_minutes ?? 20;

        setTimeLeft(duration * 60);
      } catch (err: unknown) {
        console.error("CODING TEST LOAD ERROR:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unable to load coding assessment.");
        }
      } finally {
        setLoading(false);
      }
    };

    void loadAssessment();
  }, []);

  // ============================================================
  // TIMER
  // ============================================================

  useEffect(() => {
    if (loading || submitted || timeLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [loading, submitted, timeLeft]);

  // ============================================================
  // TIME FORMAT
  // ============================================================

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  // ============================================================
  // RUN CODE
  // ============================================================

  const runCode = () => {
    if (!code.trim()) {
      setTestResult("failed");
      return;
    }

    /*
     * IMPORTANT:
     * This is still frontend validation.
     *
     * We are NOT executing arbitrary JavaScript in the browser.
     * A secure backend code execution service will be added later.
     *
     * For now, we check whether the candidate has actually
     * attempted the Two Sum function.
     */

    const hasFunction =
      code.includes("twoSum");

    const hasReturn =
      code.includes("return");

    const hasLogic =
      code.includes("for") ||
      code.includes("while") ||
      code.includes("Map") ||
      code.includes("map") ||
      code.includes("target");

    if (
      hasFunction &&
      hasReturn &&
      hasLogic
    ) {
      setTestResult("passed");
    } else {
      setTestResult("failed");
    }
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const submitChallenge = async () => {
    if (!assessment || !question) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session?.user) {
        throw new Error("Please log in again.");
      }

      /*
       * If the candidate never clicked Run Code,
       * perform the basic validation automatically.
       */

      let passed = testResult === "passed";

      if (testResult === "idle") {
        const hasFunction =
          code.includes("twoSum");

        const hasReturn =
          code.includes("return");

        const hasLogic =
          code.includes("for") ||
          code.includes("while") ||
          code.includes("Map") ||
          code.includes("map") ||
          code.includes("target");

        passed =
          hasFunction &&
          hasReturn &&
          hasLogic;

        setTestResult(
          passed ? "passed" : "failed"
        );
      }

      const finalScore = passed ? 100 : 0;

      // --------------------------------------------------------
      // Save attempt
      // --------------------------------------------------------

      const { error: attemptError } =
        await supabase
          .from("assessment_attempts")
          .insert({
            assessment_id: assessment.id,
            candidate_id: session.user.id,
            score: finalScore,
          });

      if (attemptError) {
        throw attemptError;
      }

      setScore(finalScore);
      setSubmitted(true);

      // Also keep local copy
      localStorage.setItem(
        "hireflow_coding_test_result",
        JSON.stringify({
          assessment_id: assessment.id,
          question_id: question.id,
          challenge: question.title,
          language,
          score: finalScore,
          passed,
          submittedAt: new Date().toISOString(),
        })
      );
    } catch (err: unknown) {
      console.error(
        "CODING TEST SUBMISSION ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to submit assessment.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  // LOADING SCREEN
  // ============================================================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05030f] text-white">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-cyan-400" />

          <p className="mt-5 text-slate-400">
            Loading assessment...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR SCREEN
  // ============================================================

  if (error && !assessment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05030f] px-6 text-white">
        <div className="w-full max-w-xl rounded-3xl border border-red-400/20 bg-red-400/5 p-8 text-center">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-2xl font-black">
            Unable to Load Assessment
          </h1>

          <p className="mt-3 text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-bold text-black hover:bg-cyan-400"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // SUBMITTED SCREEN
  // ============================================================

  if (submitted) {
    const passed =
      score !== null &&
      score >= (assessment?.passing_score ?? 60);

    return (
      <div className="relative min-h-screen overflow-hidden bg-[#05030f] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[-100px] top-[-100px] h-96 w-96 rounded-full bg-fuchsia-500/20 blur-[130px]" />

          <div className="absolute right-[-100px] top-1/3 h-96 w-96 rounded-full bg-cyan-400/20 blur-[130px]" />

          <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-violet-500/20 blur-[130px]" />
        </div>

        <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
            <Link
              to="/candidate"
              className="text-2xl font-black"
            >
              HireFlow{" "}
              <span className="text-cyan-400">
                AI
              </span>
            </Link>

            <Link
              to="/candidate"
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-2 text-sm text-slate-300 hover:bg-white/10"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <main className="relative z-10 flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-12">
          <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-white/[0.05] p-10 text-center shadow-2xl backdrop-blur-2xl">
            <div
              className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full text-4xl ${
                passed
                  ? "bg-emerald-400/10 text-emerald-300"
                  : "bg-rose-400/10 text-rose-300"
              }`}
            >
              {passed ? "✓" : "✕"}
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-cyan-400">
              Assessment Submitted
            </p>

            <h1 className="mt-3 text-4xl font-black">
              {passed
                ? "Assessment Passed!"
                : "Assessment Completed"}
            </h1>

            <p className="mt-3 text-slate-400">
              Your assessment attempt has been saved
              successfully.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-lg font-black text-fuchsia-300">
                  {question?.title}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Challenge
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-2xl font-black text-cyan-300">
                  {score}%
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Score
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                <p
                  className={`text-xl font-black ${
                    passed
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {passed ? "PASSED" : "FAILED"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Result
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate("/candidate")
              }
              className="mt-8 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-8 py-3 font-black transition hover:scale-105"
            >
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ============================================================
  // MAIN TEST PAGE
  // ============================================================

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05030f] text-white">
      {/* Background */}

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-100px] top-[-100px] h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[130px]" />

        <div className="absolute right-[-100px] top-1/4 h-[500px] w-[500px] rounded-full bg-cyan-400/15 blur-[150px]" />

        <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-violet-500/15 blur-[130px]" />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:45px_45px]" />
      </div>

      {/* Header */}

      <header className="relative z-10 border-b border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-4">
          <Link
            to="/candidate"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 font-black">
              H
            </div>

            <div>
              <div className="font-black">
                HireFlow{" "}
                <span className="text-cyan-400">
                  AI
                </span>
              </div>

              <div className="text-[10px] uppercase tracking-[0.25em] text-slate-600">
                Coding Environment
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl border px-5 py-2 text-sm font-black ${
                timeLeft <= 60
                  ? "border-rose-400/40 bg-rose-400/10 text-rose-300"
                  : "border-white/10 bg-white/5 text-cyan-300"
              }`}
            >
              ⏱ {formattedTime}
            </div>

            <Link
              to="/candidate"
              className="hidden rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-400 hover:bg-white/10 sm:block"
            >
              Exit
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}

      <main className="relative z-10 mx-auto max-w-[1500px] px-5 py-6">
        {/* Assessment information */}

        <div className="mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs font-bold text-fuchsia-300">
              CODING CHALLENGE
            </span>

            <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
              {question?.difficulty ??
                assessment?.difficulty ??
                "Medium"}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-black">
            {question?.title ?? "Coding Challenge"}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {question?.description ??
              "Complete the coding challenge."}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Problem */}

          <section className="rounded-3xl border border-white/10 bg-white/[0.045] p-6 backdrop-blur-xl">
            <h2 className="text-lg font-black">
              Problem Statement
            </h2>

            <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-400">
              {question?.description ??
                "Complete the coding challenge according to the requirements."}
            </div>

            <div className="mt-7">
              <h3 className="text-sm font-bold text-white">
                Challenge
              </h3>

              <div className="mt-3 rounded-2xl border border-white/10 bg-black/40 p-5">
                <p className="font-bold text-cyan-300">
                  {question?.title}
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Question {question?.question_number}
                </p>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-violet-400/20 bg-violet-400/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                Assessment
              </p>

              <p className="mt-2 text-sm text-slate-400">
                {assessment?.title}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Passing score:{" "}
                {assessment?.passing_score ?? 60}%
              </p>
            </div>
          </section>

          {/* Editor */}

          <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#090712] shadow-2xl">
            {/* Editor header */}

            <div className="flex flex-col gap-3 border-b border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>

                <span className="text-xs font-bold text-slate-500">
                  solution
                </span>
              </div>

              <select
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value)
                }
                className="rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm text-slate-300 outline-none"
              >
                <option>JavaScript</option>
                <option>TypeScript</option>
                <option>Python</option>
                <option>Java</option>
              </select>
            </div>

            {/* Code editor */}

            <div className="relative">
              <div className="absolute bottom-0 left-0 top-0 w-12 select-none border-r border-white/5 bg-black/20 px-3 py-5 text-right font-mono text-xs leading-6 text-slate-700">
                {Array.from(
                  {
                    length: Math.max(
                      code.split("\n").length,
                      10
                    ),
                  },
                  (_, index) => (
                    <div key={index}>
                      {index + 1}
                    </div>
                  )
                )}
              </div>

              <textarea
                value={code}
                onChange={(event) =>
                  setCode(event.target.value)
                }
                spellCheck={false}
                className="min-h-[480px] w-full resize-none bg-transparent py-5 pl-16 pr-5 font-mono text-sm leading-6 text-cyan-100 outline-none"
              />
            </div>

            {/* Results */}

            <div className="border-t border-white/10 bg-black/20 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  Test Results
                </h3>

                {testResult === "passed" && (
                  <span className="rounded-lg bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                    ✓ Tests Passed
                  </span>
                )}

                {testResult === "failed" && (
                  <span className="rounded-lg bg-rose-400/10 px-3 py-1 text-xs font-bold text-rose-300">
                    ✕ Tests Failed
                  </span>
                )}
              </div>

              {testResult === "idle" && (
                <p className="text-sm text-slate-600">
                  Run your solution to see test results.
                </p>
              )}

              {testResult === "passed" && (
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-300">
                  Your solution passed the current
                  validation.
                </div>
              )}

              {testResult === "failed" && (
                <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-4 text-sm text-rose-300">
                  Your solution needs improvement.
                  Check the problem requirements and
                  try again.
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={runCode}
                  className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-6 py-3 font-bold text-cyan-300 transition hover:bg-cyan-400/20"
                >
                  ▶ Run Code
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void submitChallenge();
                  }}
                  disabled={submitting}
                  className="rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-6 py-3 font-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Challenge →"}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom information */}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-600">
              Language
            </p>

            <p className="mt-1 font-bold text-cyan-300">
              {language}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-600">
              Difficulty
            </p>

            <p className="mt-1 font-bold text-amber-300">
              {question?.difficulty ??
                assessment?.difficulty ??
                "Medium"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-600">
              Time Remaining
            </p>

            <p className="mt-1 font-bold text-fuchsia-300">
              {formattedTime}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CodingTest;