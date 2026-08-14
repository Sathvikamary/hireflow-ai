import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Attempt = {
  id: string;
  assessment_id: string;
  candidate_id: string;
  question_id: string | null;
  language: string | null;
  submitted_code: string | null;
  score: number | null;
  passed: boolean | null;
  started_at: string | null;
  submitted_at: string | null;
};

type Assessment = {
  id: string;
  title: string;
  description: string | null;
  difficulty: string | null;
  question_count: number | null;
  duration: number | null;
};

function AssessmentResult() {
  const { assessmentId } = useParams();

  const [assessment, setAssessment] =
    useState<Assessment | null>(null);

  const [attempts, setAttempts] =
    useState<Attempt[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!assessmentId) {
      setError("Assessment ID is missing.");
      setLoading(false);
      return;
    }

    loadResult();
  }, [assessmentId]);

  async function loadResult() {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please log in to view your result.");
        return;
      }

      const { data: assessmentData, error: assessmentError } =
        await supabase
          .from("assessments")
          .select(
            "id, title, description, difficulty, question_count, duration"
          )
          .eq("id", assessmentId)
          .single();

      if (assessmentError) {
        throw assessmentError;
      }

      const { data: attemptData, error: attemptError } =
        await supabase
          .from("assessment_attempts")
          .select("*")
          .eq("assessment_id", assessmentId)
          .eq("candidate_id", user.id)
          .order("submitted_at", {
            ascending: true,
          });

      if (attemptError) {
        throw attemptError;
      }

      setAssessment(assessmentData as Assessment);
      setAttempts((attemptData as Attempt[]) || []);
    } catch (err) {
      console.error("Assessment result error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load assessment result."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     RESULT CALCULATIONS
  ========================================================= */

  const answeredQuestions = attempts.filter((attempt) =>
    Boolean(attempt.submitted_code?.trim())
  ).length;

  const totalQuestions =
    assessment?.question_count || attempts.length || 1;

  const scores = attempts
    .map((attempt) => attempt.score)
    .filter(
      (score): score is number =>
        typeof score === "number"
    );

  const hasScore = scores.length > 0;

  const averageScore = hasScore
    ? Math.round(
        scores.reduce(
          (total, score) => total + score,
          0
        ) / scores.length
      )
    : null;

  const passedAttempts = attempts.filter(
    (attempt) => attempt.passed === true
  ).length;

  const completionPercentage = Math.round(
    (answeredQuestions /
      Math.max(totalQuestions, 1)) *
      100
  );

  /* =========================================================
     EXAM ANALYSIS
  ========================================================= */

  const analysis = useMemo(() => {
    if (averageScore === null) {
      return {
        level: "Evaluation Pending",
        levelColor: "text-yellow-300",
        levelBg: "bg-yellow-400/10",
        summary:
          "Your assessment has been submitted successfully. Detailed technical analysis will become available once evaluation is completed.",
        strengths: [
          "Assessment successfully submitted",
          "Responses recorded",
          "Ready for technical evaluation",
        ],
        improvements: [
          "Complete AI evaluation",
          "Review individual question feedback",
          "Practice consistently across technical topics",
        ],
        recommendations: [
          "Review core programming concepts",
          "Practice problem solving",
          "Strengthen algorithmic thinking",
        ],
      };
    }

    if (averageScore >= 85) {
      return {
        level: "Excellent",
        levelColor: "text-emerald-300",
        levelBg: "bg-emerald-400/10",
        summary:
          "Excellent performance. Your assessment indicates strong technical understanding and good problem-solving ability.",
        strengths: [
          "Strong technical understanding",
          "Good problem-solving ability",
          "Consistent assessment performance",
        ],
        improvements: [
          "Continue practicing advanced problems",
          "Focus on optimization techniques",
          "Explore system-level concepts",
        ],
        recommendations: [
          "Advanced algorithms",
          "System design",
          "Performance optimization",
        ],
      };
    }

    if (averageScore >= 70) {
      return {
        level: "Good",
        levelColor: "text-cyan-300",
        levelBg: "bg-cyan-400/10",
        summary:
          "Good performance. You demonstrate a solid technical foundation with some opportunities for deeper improvement.",
        strengths: [
          "Solid programming fundamentals",
          "Good understanding of technical concepts",
          "Able to solve standard problems",
        ],
        improvements: [
          "Improve complex problem solving",
          "Practice optimization",
          "Strengthen advanced concepts",
        ],
        recommendations: [
          "Data structures",
          "Algorithms",
          "Time and space complexity",
        ],
      };
    }

    if (averageScore >= 60) {
      return {
        level: "Developing",
        levelColor: "text-blue-300",
        levelBg: "bg-blue-400/10",
        summary:
          "You have a developing technical foundation. With focused practice, your performance can improve significantly.",
        strengths: [
          "Basic concepts are developing",
          "Able to complete some technical tasks",
          "Shows potential for improvement",
        ],
        improvements: [
          "Strengthen programming fundamentals",
          "Practice coding problems regularly",
          "Improve debugging skills",
        ],
        recommendations: [
          "Programming fundamentals",
          "Arrays and strings",
          "Basic data structures",
        ],
      };
    }

    return {
      level: "Needs Improvement",
      levelColor: "text-red-300",
      levelBg: "bg-red-400/10",
      summary:
        "Your current score indicates that additional preparation would be beneficial before attempting advanced technical assessments.",
      strengths: [
        "Assessment successfully completed",
        "Technical areas have been identified",
        "There is clear room for improvement",
      ],
      improvements: [
        "Strengthen programming fundamentals",
        "Practice basic coding problems",
        "Improve logical problem solving",
      ],
      recommendations: [
        "Programming fundamentals",
        "Data structures",
        "Algorithms",
        "Debugging and problem solving",
      ],
    };
  }, [averageScore]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] text-white">
        <div className="text-center">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

          <p className="text-sm text-white/50">
            Analyzing your assessment...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (error || !assessment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6 text-white">
        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.05] p-8 text-center backdrop-blur-2xl">
          <div className="mb-5 text-5xl">⚠️</div>

          <h1 className="text-2xl font-bold">
            Result unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/40">
            {error ||
              "We couldn't find your assessment result."}
          </p>

          <Link
            to="/candidate"
            className="mt-7 inline-block rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-6 py-3 text-sm font-semibold"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN
  ========================================================= */

  return (
    <div className="min-h-screen overflow-hidden bg-[#020617] text-white">

      {/* BACKGROUND GLOW */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="absolute right-0 top-1/3 h-[500px] w-[500px] animate-pulse rounded-full bg-violet-500/10 blur-[140px]" />

        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-500/10 blur-[120px]" />
      </div>

      {/* HEADER */}

      <header className="relative z-20 border-b border-white/[0.08] bg-black/20 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            to="/candidate"
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-lg shadow-[0_0_30px_rgba(34,211,238,0.12)] transition duration-300 group-hover:scale-105">
              ✦
            </div>

            <div className="text-xl font-bold">
              HireFlow{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                AI
              </span>
            </div>
          </Link>

          <Link
            to="/candidate"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white/50 transition hover:border-cyan-400/30 hover:bg-white/[0.08] hover:text-white"
          >
            ← Candidate Dashboard
          </Link>

        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 py-10">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-8 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:p-12">

          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-[100px] transition duration-700 group-hover:bg-cyan-400/20" />

          <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-pink-500/10 blur-[100px]" />

          <div className="relative">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <span className="animate-pulse">●</span>
              Assessment Submitted
            </div>

            <h1 className="text-3xl font-black tracking-tight md:text-5xl">
              {assessment.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-white/40">
              {assessment.description ||
                "Your technical assessment has been completed and your performance has been analyzed."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">

              {assessment.difficulty && (
                <span className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-white/50">
                  Difficulty:{" "}
                  <span className="font-semibold text-white/80">
                    {assessment.difficulty}
                  </span>
                </span>
              )}

              {assessment.duration && (
                <span className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-white/50">
                  ⏱ {assessment.duration} minutes
                </span>
              )}

              <span className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-white/50">
                🧠 AI Analysis
              </span>

            </div>

          </div>
        </section>

        {/* =====================================================
            SCORE CARDS
        ===================================================== */}

        <section className="mt-6 grid gap-5 md:grid-cols-3">

          {/* SCORE */}

          <div className="group relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.045] p-7 backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-white/[0.07]">

            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl transition group-hover:bg-cyan-400/20" />

            <p className="relative text-xs uppercase tracking-wider text-white/35">
              Overall Score
            </p>

            {averageScore !== null ? (
              <div className="relative mt-3 flex items-end gap-2">
                <span className="text-6xl font-black bg-gradient-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">
                  {averageScore}
                </span>

                <span className="mb-2 text-white/30">
                  / 100
                </span>
              </div>
            ) : (
              <div className="mt-5 text-2xl font-bold text-yellow-300">
                Pending
              </div>
            )}

            <p className="relative mt-3 text-xs text-white/30">
              {hasScore
                ? "Evaluation completed"
                : "AI evaluation pending"}
            </p>
          </div>

          {/* QUESTIONS */}

          <div className="group relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.045] p-7 backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-violet-400/30 hover:bg-white/[0.07]">

            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-400/10 blur-3xl" />

            <p className="relative text-xs uppercase tracking-wider text-white/35">
              Questions Answered
            </p>

            <div className="relative mt-3 text-5xl font-black">
              {answeredQuestions}
              <span className="ml-1 text-2xl text-white/20">
                /{totalQuestions}
              </span>
            </div>

            <p className="mt-3 text-xs text-white/30">
              {completionPercentage}% completed
            </p>
          </div>

          {/* STATUS */}

          <div className="group relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.045] p-7 backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-pink-400/30 hover:bg-white/[0.07]">

            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-pink-400/10 blur-3xl" />

            <p className="relative text-xs uppercase tracking-wider text-white/35">
              Performance Level
            </p>

            <div className="relative mt-5">
              <span
                className={`inline-flex rounded-full px-5 py-2 text-sm font-bold ${analysis.levelBg} ${analysis.levelColor}`}
              >
                {analysis.level}
              </span>
            </div>

            <p className="mt-4 text-xs text-white/30">
              {passedAttempts} successful question
              {passedAttempts !== 1 ? "s" : ""}
            </p>
          </div>

        </section>

        {/* =====================================================
            EXAM ANALYSIS
        ===================================================== */}

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.08] via-white/[0.04] to-cyan-500/[0.06] p-7 shadow-[0_25px_90px_rgba(139,92,246,0.12)] backdrop-blur-2xl md:p-9">

          <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-violet-500/10 blur-[100px]" />

          <div className="relative">

            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                  AI-Powered Analysis
                </p>

                <h2 className="mt-2 text-3xl font-black">
                  Exam Analysis
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/40">
                  A performance breakdown based on your assessment score,
                  completion, and submitted responses.
                </p>
              </div>

              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.05] text-4xl shadow-[0_0_40px_rgba(139,92,246,0.15)]">
                🧠
              </div>

            </div>

            {/* SUMMARY */}

            <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-6">

              <div className="flex gap-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-xl">
                  ✨
                </div>

                <div>
                  <h3 className="font-bold">
                    Performance Summary
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-white/45">
                    {analysis.summary}
                  </p>
                </div>

              </div>

            </div>

            {/* ANALYSIS GRID */}

            <div className="mt-6 grid gap-5 md:grid-cols-3">

              {/* STRENGTHS */}

              <div className="group rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/25">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10">
                    💪
                  </div>

                  <h3 className="font-bold text-emerald-300">
                    Strengths
                  </h3>
                </div>

                <div className="mt-5 space-y-3">
                  {analysis.strengths.map(
                    (strength) => (
                      <div
                        key={strength}
                        className="flex gap-3 text-sm text-white/50"
                      >
                        <span className="text-emerald-400">
                          ✓
                        </span>

                        <span>{strength}</span>
                      </div>
                    )
                  )}
                </div>

              </div>

              {/* IMPROVEMENTS */}

              <div className="group rounded-2xl border border-yellow-400/10 bg-yellow-400/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-yellow-400/25">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/10">
                    🎯
                  </div>

                  <h3 className="font-bold text-yellow-300">
                    Improve
                  </h3>
                </div>

                <div className="mt-5 space-y-3">
                  {analysis.improvements.map(
                    (item) => (
                      <div
                        key={item}
                        className="flex gap-3 text-sm text-white/50"
                      >
                        <span className="text-yellow-400">
                          →
                        </span>

                        <span>{item}</span>
                      </div>
                    )
                  )}
                </div>

              </div>

              {/* RECOMMENDATIONS */}

              <div className="group rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10">
                    🚀
                  </div>

                  <h3 className="font-bold text-cyan-300">
                    Recommended
                  </h3>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {analysis.recommendations.map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/50"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>

              </div>

            </div>

            {/* SCORE INTERPRETATION */}

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-6">

              <div className="flex items-center justify-between">

                <div>
                  <p className="text-xs uppercase tracking-wider text-white/30">
                    Score Interpretation
                  </p>

                  <h3 className="mt-2 text-lg font-bold">
                    Technical Readiness
                  </h3>
                </div>

                <span className={`text-sm font-bold ${analysis.levelColor}`}>
                  {averageScore !== null
                    ? `${averageScore}%`
                    : "Pending"}
                </span>

              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/[0.06]">

                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 transition-all duration-1000"
                  style={{
                    width: `${averageScore ?? 0}%`,
                  }}
                />

              </div>

              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider text-white/20">
                <span>Beginner</span>
                <span>Developing</span>
                <span>Good</span>
                <span>Excellent</span>
              </div>

            </div>

          </div>
        </section>

        {/* =====================================================
            PERFORMANCE OVERVIEW
        ===================================================== */}

        <section className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-2xl md:p-9">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            Performance
          </p>

          <h2 className="mt-2 text-2xl font-black">
            Assessment Overview
          </h2>

          <div className="mt-8 space-y-7">

            {/* COMPLETION */}

            <div>

              <div className="mb-3 flex items-center justify-between">

                <span className="text-sm text-white/60">
                  Completion
                </span>

                <span className="text-sm font-bold">
                  {completionPercentage}%
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">

                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-1000"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />

              </div>

            </div>

            {/* SCORE */}

            <div>

              <div className="mb-3 flex items-center justify-between">

                <span className="text-sm text-white/60">
                  Technical Score
                </span>

                <span className="text-sm font-bold">
                  {averageScore !== null
                    ? `${averageScore}%`
                    : "Pending"}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">

                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-400 to-pink-500 transition-all duration-1000"
                  style={{
                    width: `${averageScore ?? 0}%`,
                  }}
                />

              </div>

            </div>

          </div>
        </section>

        {/* =====================================================
            SUBMISSIONS
        ===================================================== */}

        <section className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-2xl md:p-9">

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
            Submission
          </p>

          <h2 className="mt-2 text-2xl font-black">
            Your Responses
          </h2>

          <div className="mt-7 space-y-4">

            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-8 text-center text-sm text-white/30">
                No responses found.
              </div>
            ) : (
              attempts.map((attempt, index) => (
                <div
                  key={attempt.id}
                  className="group rounded-2xl border border-white/10 bg-black/20 p-5 transition duration-300 hover:border-cyan-400/20"
                >

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>

                      <p className="font-bold">
                        Question {index + 1}
                      </p>

                      <p className="mt-1 text-xs text-white/30">
                        Language:{" "}
                        {attempt.language ||
                          "JavaScript"}
                      </p>

                    </div>

                    {attempt.score !== null ? (
                      <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-300">
                        Score: {attempt.score}
                      </span>
                    ) : (
                      <span className="rounded-full bg-yellow-400/10 px-4 py-2 text-xs font-bold text-yellow-300">
                        Evaluation Pending
                      </span>
                    )}

                  </div>

                  <div className="mt-4 overflow-hidden rounded-xl border border-white/10">

                    <pre className="max-h-64 overflow-auto bg-[#01040a] p-5 text-xs leading-6 text-white/40">
                      <code>
                        {attempt.submitted_code ||
                          "// No code submitted"}
                      </code>
                    </pre>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>

        {/* =====================================================
            NEXT STEPS
        ===================================================== */}

        <section className="mt-6 rounded-[2rem] border border-cyan-400/15 bg-cyan-400/[0.04] p-7 backdrop-blur-2xl md:p-9">

          <div className="flex gap-5">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
              ✨
            </div>

            <div>

              <h2 className="text-xl font-bold">
                What happens next?
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/40">
                Your assessment performance can now be used to
                understand your technical strengths and identify
                areas that need improvement. Recruiters can also
                review your assessment performance during the
                hiring process.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">

                <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  🧠 AI Evaluation
                </span>

                <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  📊 Skill Analytics
                </span>

                <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  💬 Feedback
                </span>

                <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  👤 Recruiter Review
                </span>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            ACTIONS
        ===================================================== */}

        <div className="mt-8 flex flex-wrap gap-4 pb-12">

          <Link
            to="/candidate"
            className="rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-6 py-3 text-sm font-bold shadow-[0_0_30px_rgba(139,92,246,0.2)] transition hover:scale-[1.02]"
          >
            ← Back to Dashboard
          </Link>

          <Link
            to="/candidate/find-jobs"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/60 transition hover:border-cyan-400/30 hover:bg-white/[0.08] hover:text-white"
          >
            Find More Jobs
          </Link>

        </div>

      </main>
    </div>
  );
}

export default AssessmentResult;