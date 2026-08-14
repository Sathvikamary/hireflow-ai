import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type ResumeAnalysis = {
  id: string;
  resume_url: string | null;
  match_percentage: number | null;
  strong_skills: string[] | null;
  missing_skills: string[] | null;
  strengths: string[] | null;
  weak_areas: string[] | null;
  recommendations: string[] | null;
  created_at: string;
};

function ResumeHistory() {
  const [analyses, setAnalyses] = useState<ResumeAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError(null);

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
            "Please log in as a candidate to view your resume history."
          );
        }

        const { data, error: queryError } = await supabase
          .from("resume_analyses")
          .select(
            `
              id,
              resume_url,
              match_percentage,
              strong_skills,
              missing_skills,
              strengths,
              weak_areas,
              recommendations,
              created_at
            `
          )
          .eq("candidate_id", session.user.id)
          .order("created_at", { ascending: false });

        if (queryError) {
          throw queryError;
        }

        setAnalyses((data ?? []) as ResumeAnalysis[]);
      } catch (err: unknown) {
        console.error("RESUME HISTORY ERROR:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unable to load resume analysis history.");
        }
      } finally {
        setLoading(false);
      }
    };

    void loadHistory();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getMatchMessage = (score: number) => {
    if (score >= 80) {
      return "Excellent match";
    }

    if (score >= 60) {
      return "Good match";
    }

    return "Needs improvement";
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#081225]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/candidate"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              to="/candidate"
              className="text-slate-300 transition hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              to="/candidate/jobs"
              className="text-slate-300 transition hover:text-white"
            >
              Find Jobs
            </Link>

            <Link
              to="/candidate/applications"
              className="text-slate-300 transition hover:text-white"
            >
              Applications
            </Link>

            <Link
              to="/candidate/resume-analysis"
              className="text-slate-300 transition hover:text-white"
            >
              Resume Analysis
            </Link>

            <Link
              to="/candidate/resume-history"
              className="font-semibold text-blue-400"
            >
              History
            </Link>

            <Link
              to="/candidate/profile"
              className="text-slate-300 transition hover:text-white"
            >
              Profile
            </Link>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            AI Resume Analysis
          </p>

          <h1 className="text-4xl font-bold">
            Resume Analysis History
          </h1>

          <p className="mt-3 max-w-2xl text-lg text-slate-400">
            View your previous resume analyses, match scores,
            strengths, missing skills, and AI recommendations.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
            <p className="font-medium text-red-400">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-10 text-center">
            <p className="text-lg text-slate-300">
              Loading your resume history...
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && analyses.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-10 text-center">
            <div className="text-5xl">📄</div>

            <h2 className="mt-5 text-2xl font-bold">
              No Resume Analyses Yet
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-slate-400">
              Upload your resume and compare it with a job
              description to get your first AI-powered analysis.
            </p>

            <Link
              to="/candidate/resume-analysis"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
            >
              Analyze Resume →
            </Link>
          </div>
        )}

        {/* History */}
        {!loading && analyses.length > 0 && (
          <div className="space-y-8">
            {analyses.map((analysis, index) => {
              const matchScore = Number(
                analysis.match_percentage ?? 0
              );

              return (
                <section
                  key={analysis.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-7"
                >
                  {/* Top */}
                  <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                        Analysis #{analyses.length - index}
                      </p>

                      <p className="mt-2 text-sm text-slate-500">
                        {formatDate(analysis.created_at)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 px-8 py-5 text-center">
                      <p className="text-sm text-slate-400">
                        Overall Match
                      </p>

                      <p className="mt-1 text-5xl font-bold text-blue-400">
                        {matchScore}%
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        {getMatchMessage(matchScore)}
                      </p>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {/* Strong Skills */}
                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
                      <h3 className="font-bold text-green-400">
                        ✓ Strong Skills
                      </h3>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {analysis.strong_skills &&
                        analysis.strong_skills.length > 0 ? (
                          analysis.strong_skills.map(
                            (skill, skillIndex) => (
                              <span
                                key={`${skill}-${skillIndex}`}
                                className="rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-300"
                              >
                                {skill}
                              </span>
                            )
                          )
                        ) : (
                          <p className="text-sm text-slate-500">
                            No strong skills recorded.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                      <h3 className="font-bold text-red-400">
                        ✕ Missing Skills
                      </h3>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {analysis.missing_skills &&
                        analysis.missing_skills.length > 0 ? (
                          analysis.missing_skills.map(
                            (skill, skillIndex) => (
                              <span
                                key={`${skill}-${skillIndex}`}
                                className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300"
                              >
                                {skill}
                              </span>
                            )
                          )
                        ) : (
                          <p className="text-sm text-slate-500">
                            No missing skills recorded.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Strengths */}
                  <div className="mt-6 rounded-xl border border-slate-800 bg-[#081225] p-5">
                    <h3 className="text-lg font-bold">
                      Resume Strengths
                    </h3>

                    <div className="mt-4 space-y-3">
                      {analysis.strengths &&
                      analysis.strengths.length > 0 ? (
                        analysis.strengths.map(
                          (strength, strengthIndex) => (
                            <div
                              key={`${strength}-${strengthIndex}`}
                              className="rounded-lg bg-slate-900/60 p-3"
                            >
                              <span className="mr-2 text-green-400">
                                ✓
                              </span>

                              <span className="text-slate-300">
                                {strength}
                              </span>
                            </div>
                          )
                        )
                      ) : (
                        <p className="text-sm text-slate-500">
                          No strengths recorded.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Weak Areas */}
                  <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
                    <h3 className="font-bold text-yellow-400">
                      ⚠ Weak Areas
                    </h3>

                    <div className="mt-4 space-y-3">
                      {analysis.weak_areas &&
                      analysis.weak_areas.length > 0 ? (
                        analysis.weak_areas.map(
                          (area, areaIndex) => (
                            <div
                              key={`${area}-${areaIndex}`}
                              className="rounded-lg bg-yellow-500/10 p-3 text-yellow-300"
                            >
                              {area}
                            </div>
                          )
                        )
                      ) : (
                        <p className="text-sm text-slate-500">
                          No weak areas recorded.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="mt-6 rounded-xl border border-slate-800 bg-[#081225] p-5">
                    <h3 className="text-lg font-bold">
                      AI Recommendations
                    </h3>

                    <div className="mt-4 space-y-3">
                      {analysis.recommendations &&
                      analysis.recommendations.length > 0 ? (
                        analysis.recommendations.map(
                          (recommendation, recommendationIndex) => (
                            <div
                              key={`${recommendation}-${recommendationIndex}`}
                              className="flex gap-3 rounded-lg bg-slate-900/60 p-4"
                            >
                              <span className="font-bold text-blue-400">
                                {recommendationIndex + 1}.
                              </span>

                              <p className="text-slate-300">
                                {recommendation}
                              </p>
                            </div>
                          )
                        )
                      ) : (
                        <p className="text-sm text-slate-500">
                          No recommendations recorded.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Resume */}
                  {analysis.resume_url && (
                    <div className="mt-6">
                      <a
                        href={analysis.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                      >
                        View Uploaded Resume ↗
                      </a>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* New Analysis */}
        {!loading && (
          <div className="mt-8 text-center">
            <Link
              to="/candidate/resume-analysis"
              className="inline-block rounded-xl bg-blue-600 px-7 py-3 font-semibold transition hover:bg-blue-500"
            >
              Analyze Another Resume →
            </Link>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800 bg-[#081225]">
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-slate-500">
          © {new Date().getFullYear()} HireFlow AI — AI-powered
          recruitment platform
        </div>
      </footer>
    </div>
  );
}

export default ResumeHistory;