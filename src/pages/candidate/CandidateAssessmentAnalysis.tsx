import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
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

type CandidateProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
};

function CandidateAssessmentAnalysis() {
  const { candidateId, assessmentId } = useParams();

  const [assessment, setAssessment] =
    useState<Assessment | null>(null);

  const [attempts, setAttempts] =
    useState<Attempt[]>([]);

  const [candidate, setCandidate] =
    useState<CandidateProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAnalysis();
  }, [candidateId, assessmentId]);

  async function loadAnalysis() {
    try {
      setLoading(true);
      setError("");

      if (!candidateId || !assessmentId) {
        setError("Candidate or assessment ID is missing.");
        return;
      }

      /*
       * Check recruiter authentication
       */

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please log in as a recruiter.");
        return;
      }

      /*
       * Get assessment
       */

      const {
        data: assessmentData,
        error: assessmentError,
      } = await supabase
        .from("assessments")
        .select(
          "id, title, description, difficulty, question_count, duration"
        )
        .eq("id", assessmentId)
        .single();

      if (assessmentError) {
        throw assessmentError;
      }

      /*
       * Get candidate attempts
       */

      const {
        data: attemptData,
        error: attemptError,
      } = await supabase
        .from("assessment_attempts")
        .select("*")
        .eq("assessment_id", assessmentId)
        .eq("candidate_id", candidateId)
        .order("submitted_at", {
          ascending: true,
        });

      if (attemptError) {
        throw attemptError;
      }

      /*
       * Try to get candidate profile.
       *
       * This supports a profiles table if you have one.
       */

      const { data: profileData } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("id", candidateId)
        .maybeSingle();

      setAssessment(assessmentData as Assessment);
      setAttempts((attemptData as Attempt[]) || []);

      if (profileData) {
        setCandidate(profileData as CandidateProfile);
      } else {
        setCandidate({
          id: candidateId,
          full_name: "Candidate",
          email: null,
        });
      }
    } catch (err) {
      console.error(
        "Candidate assessment analysis error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load candidate analysis."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ===============================
   * PERFORMANCE CALCULATIONS
   * ===============================
   */

  const scores = attempts
    .map((attempt) => attempt.score)
    .filter(
      (score): score is number =>
        typeof score === "number"
    );

  const averageScore =
    scores.length > 0
      ? Math.round(
          scores.reduce(
            (total, score) => total + score,
            0
          ) / scores.length
        )
      : null;

  const passedQuestions = attempts.filter(
    (attempt) => attempt.passed === true
  ).length;

  const failedQuestions = attempts.filter(
    (attempt) => attempt.passed === false
  ).length;

  const answeredQuestions = attempts.filter(
    (attempt) =>
      Boolean(attempt.submitted_code?.trim())
  ).length;

  const totalQuestions =
    assessment?.question_count ||
    attempts.length ||
    1;

  const completionPercentage = Math.round(
    (answeredQuestions /
      Math.max(totalQuestions, 1)) *
      100
  );

  const passPercentage =
    attempts.length > 0
      ? Math.round(
          (passedQuestions / attempts.length) * 100
        )
      : 0;

  /*
   * Determine recommendation
   */

  const recommendation = useMemo(() => {
    if (averageScore === null) {
      return {
        title: "Evaluation Pending",
        description:
          "Candidate responses have not been fully evaluated yet.",
        color: "yellow",
        icon: "⏳",
      };
    }

    if (averageScore >= 80) {
      return {
        title: "Strong Candidate",
        description:
          "Candidate demonstrates strong technical performance and is recommended for the next stage.",
        color: "green",
        icon: "⭐",
      };
    }

    if (averageScore >= 60) {
      return {
        title: "Consider for Interview",
        description:
          "Candidate demonstrates reasonable technical ability. Further interview evaluation is recommended.",
        color: "cyan",
        icon: "👍",
      };
    }

    return {
      title: "Needs Improvement",
      description:
        "Candidate performance is below the recommended technical threshold.",
      color: "red",
      icon: "⚠️",
    };
  }, [averageScore]);

  /*
   * Loading
   */

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="flex min-h-screen items-center justify-center bg-[#020617] text-white">
          <div className="text-center">
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

            <p className="text-sm text-white/40">
              Loading candidate analysis...
            </p>
          </div>
        </div>
      </PremiumPageLayout>
    );
  }

  /*
   * Error
   */

  if (error || !assessment) {
    return (
      <PremiumPageLayout>
        <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6 text-white">
          <div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center backdrop-blur-2xl">
            <div className="mb-5 text-5xl">
              ⚠️
            </div>

            <h1 className="text-2xl font-black">
              Analysis unavailable
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/40">
              {error ||
                "Unable to find the candidate assessment."}
            </p>

            <Link
              to="/recruiter"
              className="mt-7 inline-flex rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-6 py-3 text-sm font-bold"
            >
              Back to Recruiter Dashboard
            </Link>
          </div>
        </div>
      </PremiumPageLayout>
    );
  }

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#020617] text-white">

        {/* BACKGROUND */}

        <div className="pointer-events-none fixed inset-0 overflow-hidden">

          <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.08] blur-[130px] animate-pulse" />

          <div className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-500/[0.10] blur-[130px] animate-pulse" />

          <div className="absolute bottom-[-200px] left-[30%] h-[500px] w-[500px] rounded-full bg-pink-500/[0.07] blur-[130px] animate-pulse" />

          <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:80px_80px]" />
        </div>

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* HEADER */}

          <div className="mb-8">
            <Link
              to="/recruiter"
              className="text-sm text-white/40 transition hover:text-cyan-300"
            >
              ← Back to Recruiter Dashboard
            </Link>
          </div>

          {/* CANDIDATE HERO */}

          <section className="relative mb-6 overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.04] p-8 shadow-[0_35px_100px_rgba(0,0,0,0.3)] backdrop-blur-2xl md:p-10">

            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-500/[0.12] blur-[110px]" />

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div className="flex items-center gap-5">

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/20 via-violet-500/20 to-pink-500/20 text-3xl shadow-[0_0_50px_rgba(34,211,238,0.10)]">
                  👤
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                    Candidate Analysis
                  </p>

                  <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                    {candidate?.full_name ||
                      "Candidate"}
                  </h1>

                  {candidate?.email && (
                    <p className="mt-2 text-sm text-white/40">
                      {candidate.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.035] px-6 py-5 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Assessment
                </p>

                <p className="mt-2 text-lg font-bold">
                  {assessment.title}
                </p>

                <p className="mt-1 text-xs text-white/40">
                  {assessment.difficulty ||
                    "Technical Assessment"}
                </p>
              </div>
            </div>
          </section>

          {/* SCORE CARDS */}

          <section className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {/* SCORE */}

            <div className="group relative overflow-hidden rounded-[2rem] border border-cyan-400/15 bg-white/[0.04] p-6 backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/30">

              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/10 blur-[60px]" />

              <div className="relative">
                <p className="text-sm text-white/40">
                  Overall Score
                </p>

                <p className="mt-3 text-5xl font-black text-cyan-300">
                  {averageScore !== null
                    ? averageScore
                    : "--"}
                </p>

                <p className="mt-2 text-xs text-white/25">
                  out of 100
                </p>
              </div>
            </div>

            {/* PASSED */}

            <div className="group relative overflow-hidden rounded-[2rem] border border-emerald-400/15 bg-white/[0.04] p-6 backdrop-blur-2xl transition duration-500 hover:-translate-y-2">

              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-400/10 blur-[60px]" />

              <div className="relative">
                <p className="text-sm text-white/40">
                  Passed
                </p>

                <p className="mt-3 text-5xl font-black text-emerald-300">
                  {passedQuestions}
                </p>

                <p className="mt-2 text-xs text-white/25">
                  {passPercentage}% success rate
                </p>
              </div>
            </div>

            {/* FAILED */}

            <div className="group relative overflow-hidden rounded-[2rem] border border-red-400/10 bg-white/[0.04] p-6 backdrop-blur-2xl transition duration-500 hover:-translate-y-2">

              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-red-400/10 blur-[60px]" />

              <div className="relative">
                <p className="text-sm text-white/40">
                  Failed
                </p>

                <p className="mt-3 text-5xl font-black text-red-300">
                  {failedQuestions}
                </p>

                <p className="mt-2 text-xs text-white/25">
                  Questions requiring review
                </p>
              </div>
            </div>

            {/* COMPLETION */}

            <div className="group relative overflow-hidden rounded-[2rem] border border-violet-400/15 bg-white/[0.04] p-6 backdrop-blur-2xl transition duration-500 hover:-translate-y-2">

              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-400/10 blur-[60px]" />

              <div className="relative">
                <p className="text-sm text-white/40">
                  Completion
                </p>

                <p className="mt-3 text-5xl font-black text-violet-300">
                  {completionPercentage}%
                </p>

                <p className="mt-2 text-xs text-white/25">
                  Assessment completed
                </p>
              </div>
            </div>
          </section>

          {/* AI RECOMMENDATION */}

          <section className="mb-6 relative overflow-hidden rounded-[2.5rem] border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.10] via-white/[0.035] to-cyan-400/[0.06] p-8 backdrop-blur-2xl md:p-10">

            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/15 blur-[110px]" />

            <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

              <div className="flex gap-5">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-2xl">
                  🤖
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
                    AI Hiring Recommendation
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    {recommendation.icon}{" "}
                    {recommendation.title}
                  </h2>

                  <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
                    {recommendation.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 rounded-2xl border border-white/10 bg-black/20 px-6 py-5 text-center backdrop-blur-xl">
                <p className="text-xs uppercase tracking-wider text-white/25">
                  Recommendation
                </p>

                <p className="mt-2 text-lg font-black text-cyan-300">
                  {averageScore !== null &&
                  averageScore >= 60
                    ? "INTERVIEW"
                    : "REVIEW"}
                </p>
              </div>
            </div>
          </section>

          {/* PERFORMANCE ANALYSIS */}

          <section className="mb-6 grid gap-6 lg:grid-cols-2">

            {/* STRENGTHS */}

            <div className="rounded-[2rem] border border-emerald-400/10 bg-white/[0.035] p-7 backdrop-blur-2xl">

              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10">
                  💪
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-emerald-300">
                    Candidate Strengths
                  </p>

                  <h2 className="text-xl font-black">
                    What went well
                  </h2>
                </div>
              </div>

              <div className="space-y-3">

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <p className="font-semibold">
                    Technical Knowledge
                  </p>

                  <p className="mt-1 text-sm text-white/35">
                    Candidate successfully solved{" "}
                    {passedQuestions}{" "}
                    assessment question
                    {passedQuestions !== 1
                      ? "s"
                      : ""}.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <p className="font-semibold">
                    Assessment Completion
                  </p>

                  <p className="mt-1 text-sm text-white/35">
                    {completionPercentage}% of the
                    assessment was completed.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <p className="font-semibold">
                    Problem Solving
                  </p>

                  <p className="mt-1 text-sm text-white/35">
                    Performance indicates the
                    candidate can work through
                    technical programming tasks.
                  </p>
                </div>
              </div>
            </div>

            {/* IMPROVEMENT */}

            <div className="rounded-[2rem] border border-orange-400/10 bg-white/[0.035] p-7 backdrop-blur-2xl">

              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-400/10">
                  📈
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-orange-300">
                    Areas to Review
                  </p>

                  <h2 className="text-xl font-black">
                    Improvement Areas
                  </h2>
                </div>
              </div>

              <div className="space-y-3">

                {failedQuestions > 0 ? (
                  <div className="rounded-xl border border-red-400/10 bg-red-400/[0.04] p-4">
                    <p className="font-semibold">
                      Failed Questions
                    </p>

                    <p className="mt-1 text-sm text-white/35">
                      {failedQuestions} question
                      {failedQuestions !== 1
                        ? "s"
                        : ""}{" "}
                      should be reviewed during
                      the interview.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.04] p-4">
                    <p className="font-semibold text-emerald-300">
                      No major failures
                    </p>

                    <p className="mt-1 text-sm text-white/35">
                      Candidate passed all recorded
                      questions.
                    </p>
                  </div>
                )}

                {averageScore !== null &&
                  averageScore < 80 && (
                    <div className="rounded-xl border border-orange-400/10 bg-orange-400/[0.04] p-4">
                      <p className="font-semibold">
                        Technical Depth
                      </p>

                      <p className="mt-1 text-sm text-white/35">
                        Consider evaluating the
                        candidate's depth of knowledge
                        during the interview.
                      </p>
                    </div>
                  )}

                <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <p className="font-semibold">
                    Interview Validation
                  </p>

                  <p className="mt-1 text-sm text-white/35">
                    Use the interview stage to validate
                    communication, reasoning and
                    practical experience.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* QUESTION ANALYSIS */}

          <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.035] p-7 backdrop-blur-2xl md:p-9">

            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Detailed Evaluation
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Question-by-Question Analysis
              </h2>

              <p className="mt-2 text-sm text-white/35">
                Review the candidate's individual
                responses and scores.
              </p>
            </div>

            <div className="space-y-4">

              {attempts.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/20 p-8 text-center">
                  <p className="text-sm text-white/35">
                    No assessment attempts found.
                  </p>
                </div>
              ) : (
                attempts.map(
                  (attempt, index) => (
                    <div
                      key={attempt.id}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition duration-300 hover:border-cyan-400/20"
                    >

                      <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">

                        <div>
                          <p className="text-sm font-bold">
                            Question {index + 1}
                          </p>

                          <p className="mt-1 text-xs text-white/30">
                            Language:{" "}
                            {attempt.language ||
                              "Not specified"}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">

                          {attempt.score !== null && (
                            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-2 text-xs font-semibold text-cyan-300">
                              Score:{" "}
                              {attempt.score}/100
                            </span>
                          )}

                          {attempt.passed === true && (
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-2 text-xs font-semibold text-emerald-300">
                              ✓ Passed
                            </span>
                          )}

                          {attempt.passed === false && (
                            <span className="rounded-full border border-red-400/20 bg-red-400/[0.06] px-4 py-2 text-xs font-semibold text-red-300">
                              ✕ Failed
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-white/[0.06] p-5">

                        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/25">
                          Submitted Code
                        </p>

                        <div className="overflow-hidden rounded-xl border border-white/10">
                          <pre className="max-h-72 overflow-auto bg-[#01040a] p-5 text-xs leading-6 text-white/45">
                            <code>
                              {attempt.submitted_code ||
                                "// No code submitted"}
                            </code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  )
                )
              )}
            </div>
          </section>

          {/* ACTIONS */}

          <section className="flex flex-wrap gap-4">

            <Link
              to="/recruiter"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/60 transition hover:border-cyan-400/30 hover:text-cyan-300"
            >
              ← Dashboard
            </Link>

            <Link
              to="/recruiter/applications"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/60 transition hover:border-violet-400/30 hover:text-violet-300"
            >
              View Applications
            </Link>
          </section>

        </main>
      </div>
    </PremiumPageLayout>
  );
}

export default CandidateAssessmentAnalysis;