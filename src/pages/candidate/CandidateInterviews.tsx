import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

type Interview = {
  id: string;
  scheduled_at: string | null;
  status: string | null;
  interview_type: string | null;
  meeting_link: string | null;
  notes: string | null;
  job?: {
    title: string;
    company: string;
    location: string;
  } | null;
};

function CandidateInterviews() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadInterviews = async () => {
      try {
        setLoading(true);
        setError("");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          throw authError;
        }

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        const { data, error: interviewError } = await supabase
          .from("interviews")
          .select(`
            id,
            scheduled_at,
            status,
            interview_type,
            meeting_link,
            notes,
            jobs (
              title,
              company,
              location
            )
          `)
          .eq("candidate_id", user.id)
          .order("scheduled_at", {
            ascending: true,
          });

        if (interviewError) {
          throw interviewError;
        }

        const formatted: Interview[] =
          data?.map((item: any) => ({
            id: item.id,
            scheduled_at: item.scheduled_at,
            status: item.status,
            interview_type: item.interview_type,
            meeting_link: item.meeting_link,
            notes: item.notes,
            job: item.jobs ?? null,
          })) ?? [];

        setInterviews(formatted);
      } catch (err: unknown) {
        console.error("INTERVIEWS ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your interviews."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadInterviews();
  }, [navigate]);

  const formatDate = (date: string | null) => {
    if (!date) {
      return "Date not available";
    }

    return new Date(date).toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date: string | null) => {
    if (!date) {
      return "Time not available";
    }

    return new Date(date).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status: string | null) => {
    const value = (status || "scheduled").toLowerCase();

    if (value === "completed") {
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
    }

    if (value === "cancelled" || value === "canceled") {
      return "border-red-400/20 bg-red-400/10 text-red-300";
    }

    return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
  };

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
          <AnimatedBackground />

          <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] px-10 py-8 text-center backdrop-blur-2xl">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

              <p className="text-sm text-white/50">
                Loading your interviews...
              </p>
            </div>
          </div>
        </div>
      </PremiumPageLayout>
    );
  }

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
        <AnimatedBackground />

        {/* HEADER */}

        <header className="relative z-20 border-b border-white/10 bg-black/10 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
            <button
              type="button"
              onClick={() => navigate("/candidate")}
              className="text-2xl font-black tracking-tight"
            >
              HireFlow{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                AI
              </span>
            </button>

            <nav className="hidden items-center gap-7 md:flex">
              <button
                type="button"
                onClick={() => navigate("/candidate")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/candidate/jobs")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Find Jobs
              </button>

              <button
                type="button"
                onClick={() => navigate("/candidate/applications")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Applications
              </button>

              <button
                type="button"
                onClick={() => navigate("/candidate/profile")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Profile
              </button>
            </nav>
          </div>
        </header>

        {/* MAIN */}

        <main className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:px-10">
          <section className="mb-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
              Candidate Portal
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              My{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Interviews
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 md:text-base">
              View your upcoming interviews, meeting details,
              and interview status in one place.
            </p>
          </section>

          {/* ERROR */}

          {error && (
            <div className="mb-8 rounded-2xl border border-red-400/20 bg-red-500/10 p-5 backdrop-blur-xl">
              <p className="font-semibold text-red-300">
                Interviews Error
              </p>

              <p className="mt-2 text-sm leading-6 text-red-200/70">
                {error}
              </p>
            </div>
          )}

          {/* EMPTY */}

          {interviews.length === 0 && !error && (
            <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-12 text-center shadow-2xl backdrop-blur-2xl">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-[90px]" />

              <div className="relative">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] border border-violet-400/20 bg-violet-400/10 text-5xl">
                  📅
                </div>

                <h2 className="mt-7 text-3xl font-black">
                  No interviews scheduled
                </h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/40">
                  When a recruiter schedules an interview
                  for you, the details will appear here.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/candidate/jobs")}
                  className="mt-8 rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-7 py-3.5 font-bold text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-1 hover:scale-[1.02]"
                >
                  Find Jobs →
                </button>
              </div>
            </section>
          )}

          {/* INTERVIEW CARDS */}

          {interviews.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-2">
              {interviews.map((interview) => (
                <article
                  key={interview.id}
                  className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl transition duration-500 hover:-translate-y-1 hover:border-violet-400/30"
                >
                  <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-violet-500/10 blur-[80px]" />

                  <div className="relative">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <div className="inline-flex rounded-full border border-violet-400/15 bg-violet-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300">
                          Interview
                        </div>

                        <h2 className="mt-4 text-2xl font-black">
                          {interview.job?.title ||
                            "Interview"}
                        </h2>

                        <p className="mt-2 text-sm text-white/45">
                          {interview.job?.company ||
                            "Company"}
                        </p>

                        {interview.job?.location && (
                          <p className="mt-1 text-xs text-white/30">
                            📍 {interview.job.location}
                          </p>
                        )}
                      </div>

                      <span
                        className={`rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wide ${getStatusStyle(
                          interview.status
                        )}`}
                      >
                        {interview.status ||
                          "Scheduled"}
                      </span>
                    </div>

                    {/* DATE / TIME */}

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/25">
                          Date
                        </p>

                        <p className="mt-2 text-sm font-semibold text-white/70">
                          {formatDate(
                            interview.scheduled_at
                          )}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/25">
                          Time
                        </p>

                        <p className="mt-2 text-sm font-semibold text-white/70">
                          {formatTime(
                            interview.scheduled_at
                          )}
                        </p>
                      </div>
                    </div>

                    {/* TYPE */}

                    {interview.interview_type && (
                      <div className="mt-4 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-cyan-300/60">
                          Interview Type
                        </p>

                        <p className="mt-2 text-sm text-cyan-200/80">
                          {interview.interview_type}
                        </p>
                      </div>
                    )}

                    {/* NOTES */}

                    {interview.notes && (
                      <div className="mt-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/25">
                          Notes
                        </p>

                        <p className="mt-2 text-sm leading-6 text-white/40">
                          {interview.notes}
                        </p>
                      </div>
                    )}

                    {/* MEETING BUTTON */}

                    {interview.meeting_link && (
                      <div className="mt-6">
                        <a
                          href={interview.meeting_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-5 py-3 font-bold text-white transition hover:-translate-y-0.5"
                        >
                          Join Interview →
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </PremiumPageLayout>
  );
}

function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.12),transparent_35%)]" />

      <div className="absolute -left-32 top-20 h-80 w-80 animate-pulse rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="absolute right-[-120px] top-1/4 h-96 w-96 animate-pulse rounded-full bg-violet-500/10 blur-[110px]" />

      <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 animate-pulse rounded-full bg-fuchsia-500/10 blur-[120px]" />
    </div>
  );
}

export default CandidateInterviews;