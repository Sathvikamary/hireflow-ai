import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string | null;
  salary: string | null;
  job_type: string | null;
  experience_level: string | null;
  skills: string | null;
  status: string | null;
  created_at: string | null;
};

function ManageJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const loadJobs = async () => {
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

        const { data, error: jobsError } = await supabase
          .from("jobs")
          .select(`
            id,
            title,
            company,
            location,
            description,
            salary,
            job_type,
            experience_level,
            skills,
            status,
            created_at
          `)
          .eq("recruiter_id", user.id)
          .order("created_at", {
            ascending: false,
          });

        if (jobsError) {
          throw jobsError;
        }

        setJobs((data ?? []) as Job[]);
      } catch (err: unknown) {
        console.error("MANAGE JOBS ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your jobs."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadJobs();
  }, [navigate]);

  const handleDelete = async (jobId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(jobId);
      setError("");

      const { error: deleteError } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId);

      if (deleteError) {
        throw deleteError;
      }

      setJobs((current) =>
        current.filter((job) => job.id !== jobId)
      );
    } catch (err: unknown) {
      console.error("DELETE JOB ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this job."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleStatus = async (job: Job) => {
    try {
      setError("");

      const newStatus =
        job.status?.toLowerCase() === "closed"
          ? "active"
          : "closed";

      const { error: updateError } = await supabase
        .from("jobs")
        .update({
          status: newStatus,
        })
        .eq("id", job.id);

      if (updateError) {
        throw updateError;
      }

      setJobs((current) =>
        current.map((item) =>
          item.id === job.id
            ? {
                ...item,
                status: newStatus,
              }
            : item
        )
      );
    } catch (err: unknown) {
      console.error("UPDATE JOB STATUS ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update job status."
      );
    }
  };

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="min-h-screen bg-[#050510] text-white">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] px-10 py-8 text-center backdrop-blur-2xl">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

              <p className="text-sm text-white/50">
                Loading your jobs...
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

        {/* BACKGROUND */}
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.12),transparent_35%)]" />

          <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />

          <div className="absolute right-[-120px] top-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-[110px]" />

          <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[120px]" />
        </div>

        {/* HEADER */}
        <header className="relative z-20 border-b border-white/10 bg-black/20 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

            <button
              type="button"
              onClick={() =>
                navigate("/recruiter")
              }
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
                onClick={() =>
                  navigate("/recruiter")
                }
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/post-job")
                }
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Post Job
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/jobs")
                }
                className="text-sm text-cyan-300"
              >
                Manage Jobs
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/schedule-interview")
                }
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Interviews
              </button>
            </nav>

            <button
              type="button"
              onClick={() =>
                navigate("/recruiter/post-job")
              }
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 font-bold text-white transition hover:-translate-y-0.5"
            >
              + Post Job
            </button>
          </div>
        </header>

        {/* MAIN */}
        <main className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:px-10">

          {/* TITLE */}
          <section className="mb-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              Recruiter Portal
            </div>

            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

              <div>
                <h1 className="text-4xl font-black tracking-tight md:text-6xl">
                  Manage{" "}
                  <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    Jobs
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 md:text-base">
                  Create, manage, monitor, and close your
                  recruitment opportunities from one place.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/post-job")
                }
                className="rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-1"
              >
                + Create New Job
              </button>

            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div className="mb-8 rounded-2xl border border-red-400/20 bg-red-500/10 p-5 backdrop-blur-xl">
              <p className="font-semibold text-red-300">
                Jobs Error
              </p>

              <p className="mt-2 text-sm leading-6 text-red-200/70">
                {error}
              </p>
            </div>
          )}

          {/* STATS */}
          <section className="mb-8 grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.18em] text-white/30">
                Total Jobs
              </p>

              <p className="mt-3 text-3xl font-black">
                {jobs.length}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.04] p-5 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.18em] text-emerald-300/50">
                Active
              </p>

              <p className="mt-3 text-3xl font-black text-emerald-300">
                {
                  jobs.filter(
                    (job) =>
                      job.status?.toLowerCase() !==
                      "closed"
                  ).length
                }
              </p>
            </div>

            <div className="rounded-2xl border border-red-400/10 bg-red-400/[0.04] p-5 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.18em] text-red-300/50">
                Closed
              </p>

              <p className="mt-3 text-3xl font-black text-red-300">
                {
                  jobs.filter(
                    (job) =>
                      job.status?.toLowerCase() ===
                      "closed"
                  ).length
                }
              </p>
            </div>

          </section>

          {/* EMPTY */}
          {jobs.length === 0 && !error && (
            <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-12 text-center backdrop-blur-2xl">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] border border-cyan-400/20 bg-cyan-400/10 text-5xl">
                💼
              </div>

              <h2 className="mt-7 text-3xl font-black">
                No jobs posted yet
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/40">
                Start building your recruitment pipeline
                by posting your first job opportunity.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/post-job")
                }
                className="mt-8 rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-7 py-3.5 font-bold text-white"
              >
                Post Your First Job →
              </button>

            </section>
          )}

          {/* JOB LIST */}
          {jobs.length > 0 && (
            <div className="space-y-5">

              {jobs.map((job) => {
                const isClosed =
                  job.status?.toLowerCase() ===
                  "closed";

                return (
                  <article
                    key={job.id}
                    className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20"
                  >

                    <div className="absolute -right-24 -top-24 h-56 w-56 rounded-full bg-cyan-500/10 blur-[90px]" />

                    <div className="relative">

                      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-3">

                            <span
                              className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                                isClosed
                                  ? "border-red-400/20 bg-red-400/10 text-red-300"
                                  : "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                              }`}
                            >
                              {isClosed
                                ? "Closed"
                                : "Active"}
                            </span>

                            {job.job_type && (
                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">
                                {job.job_type}
                              </span>
                            )}

                          </div>

                          <h2 className="mt-4 text-2xl font-black md:text-3xl">
                            {job.title}
                          </h2>

                          <p className="mt-2 text-white/45">
                            {job.company}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">

                            {job.location && (
                              <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/45">
                                📍 {job.location}
                              </span>
                            )}

                            {job.experience_level && (
                              <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/45">
                                🎯 {job.experience_level}
                              </span>
                            )}

                            {job.salary && (
                              <span className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-300/70">
                                💰 {job.salary}
                              </span>
                            )}

                          </div>

                        </div>

                        <div className="flex flex-wrap gap-3">

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleStatus(job)
                            }
                            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                              isClosed
                                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
                                : "border-amber-400/20 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20"
                            }`}
                          >
                            {isClosed
                              ? "Reopen"
                              : "Close Job"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(job.id)
                            }
                            disabled={
                              deletingId === job.id
                            }
                            className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                          >
                            {deletingId === job.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>

                      </div>

                      {job.description && (
                        <p className="mt-6 max-w-4xl line-clamp-2 text-sm leading-7 text-white/40">
                          {job.description}
                        </p>
                      )}

                      {job.skills && (
                        <div className="mt-5">
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/25">
                            Skills
                          </p>

                          <p className="text-sm text-cyan-300/60">
                            {job.skills}
                          </p>
                        </div>
                      )}

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">

                        <p className="text-xs text-white/25">
                          Posted{" "}
                          {job.created_at
                            ? new Date(
                                job.created_at
                              ).toLocaleDateString()
                            : "Recently"}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              "/recruiter/schedule-interview"
                            )
                          }
                          className="text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
                        >
                          Schedule Interview →
                        </button>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </main>
      </div>
    </PremiumPageLayout>
  );
}

export default ManageJobs;