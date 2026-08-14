import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

type ApplicationJob = {
  title: string;
  company: string;
  location: string;
};

type Application = {
  id: string;
  status: string | null;
  created_at: string | null;
  job: ApplicationJob | null;
};

type SupabaseApplication = {
  id: string;
  status: string | null;
  created_at: string | null;
  jobs: ApplicationJob | ApplicationJob[] | null;
};

function CandidateApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadApplications = async () => {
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

        const { data, error: applicationsError } = await supabase
          .from("applications")
          .select(`
            id,
            status,
            created_at,
            jobs (
              title,
              company,
              location
            )
          `)
          .eq("candidate_id", user.id)
          .order("created_at", {
            ascending: false,
          });

        if (applicationsError) {
          throw applicationsError;
        }

        const rows = (data ?? []) as unknown as SupabaseApplication[];

        const formatted: Application[] = rows.map((item) => {
          const job = Array.isArray(item.jobs)
            ? item.jobs[0] ?? null
            : item.jobs;

          return {
            id: item.id,
            status: item.status,
            created_at: item.created_at,
            job,
          };
        });

        setApplications(formatted);
      } catch (err: unknown) {
        console.error("APPLICATIONS ERROR:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Unable to load applications.");
        }
      } finally {
        setLoading(false);
      }
    };

    void loadApplications();
  }, [navigate]);

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
          <AnimatedBackground />

          <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] px-10 py-8 text-center backdrop-blur-2xl">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

              <p className="text-sm text-white/50">
                Loading applications...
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

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">

          {/* HEADER */}
          <section className="mb-10">
            <button
              type="button"
              onClick={() => navigate("/candidate")}
              className="mb-6 text-sm font-semibold text-white/40 transition hover:text-cyan-300"
            >
              ← Back to Dashboard
            </button>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              Candidate Portal
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              My{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Applications
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 md:text-base">
              Track every job application and stay updated with
              its current recruitment status.
            </p>
          </section>

          {/* ERROR */}
          {error && (
            <div className="mb-8 rounded-2xl border border-red-400/20 bg-red-500/10 p-5 backdrop-blur-xl">
              <p className="font-semibold text-red-300">
                Applications Error
              </p>

              <p className="mt-2 text-sm leading-6 text-red-200/70">
                {error}
              </p>
            </div>
          )}

          {/* EMPTY STATE */}
          {applications.length === 0 && !error && (
            <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-12 text-center shadow-2xl backdrop-blur-2xl">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-[90px]" />

              <div className="relative">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] border border-violet-400/20 bg-violet-400/10 text-5xl">
                  📋
                </div>

                <h2 className="mt-7 text-3xl font-black">
                  No applications yet
                </h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/40">
                  Once you apply for jobs, they will appear
                  here with their latest status.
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

          {/* APPLICATIONS */}
          {applications.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-2">
              {applications.map((application, index) => (
                <article
                  key={application.id}
                  className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/30"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-[80px]" />

                  <div className="relative">

                    {/* JOB HEADER */}
                    <div className="flex items-start justify-between gap-5">
                      <div className="min-w-0">
                        <div className="inline-flex rounded-full border border-cyan-400/15 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                          Application
                        </div>

                        <h2 className="mt-4 text-2xl font-black">
                          {application.job?.title ||
                            "Job Opportunity"}
                        </h2>

                        <p className="mt-2 text-sm text-white/45">
                          {application.job?.company ||
                            "Company"}
                        </p>

                        {application.job?.location && (
                          <p className="mt-1 text-xs text-white/30">
                            📍 {application.job.location}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 rounded-2xl border border-violet-400/20 bg-violet-400/10 px-4 py-3 text-sm font-bold capitalize text-violet-300">
                        {application.status || "Applied"}
                      </div>
                    </div>

                    {/* APPLICATION DATE */}
                    <div className="mt-7 border-t border-white/10 pt-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/25">
                        Applied On
                      </p>

                      <p className="mt-2 text-sm text-white/50">
                        {application.created_at
                          ? new Date(
                              application.created_at
                            ).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Recently"}
                      </p>
                    </div>

                    {/* ACTION */}
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/candidate/jobs")
                      }
                      className="mt-6 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-2.5 text-sm font-semibold text-white/60 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                    >
                      Browse More Jobs →
                    </button>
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

export default CandidateApplications;