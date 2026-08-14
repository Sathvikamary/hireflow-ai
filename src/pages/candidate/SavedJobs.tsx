import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

type SavedJob = {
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
  created_at: string;
};

type SavedJobRecord = {
  job_id: string;
  saved_at: string | null;
};

function SavedJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSavedJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // ============================================================
      // 1. GET CURRENT USER
      // ============================================================

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      console.log("CURRENT CANDIDATE:", user.id);

      // ============================================================
      // 2. GET SAVED JOB RECORDS
      //
      // saved_jobs:
      // candidate_id
      // job_id
      // saved_at
      // ============================================================

      const {
        data: savedRecords,
        error: savedError,
      } = await supabase
        .from("saved_jobs")
        .select("job_id, saved_at")
        .eq("candidate_id", user.id);

      if (savedError) {
        console.error("SAVED JOBS TABLE ERROR:", savedError);
        throw savedError;
      }

      console.log("SAVED JOB RECORDS:", savedRecords);

      const records = (savedRecords ?? []) as SavedJobRecord[];

      // ============================================================
      // 3. NO SAVED JOBS
      // ============================================================

      if (records.length === 0) {
        setJobs([]);
        return;
      }

      // ============================================================
      // 4. GET JOB IDS
      // ============================================================

      const jobIds = records
        .map((record) => record.job_id)
        .filter(Boolean);

      if (jobIds.length === 0) {
        setJobs([]);
        return;
      }

      console.log("SAVED JOB IDS:", jobIds);

      // ============================================================
      // 5. GET ACTUAL JOBS
      //
      // We intentionally do this as a separate query.
      // This avoids depending on a Supabase foreign-key relationship.
      // ============================================================

      const {
        data: jobData,
        error: jobsError,
      } = await supabase
        .from("jobs")
        .select(
          `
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
        `
        )
        .in("id", jobIds);

      if (jobsError) {
        console.error("SAVED JOB DETAILS ERROR:", jobsError);
        throw jobsError;
      }

      console.log("SAVED JOB DETAILS:", jobData);

      const loadedJobs = (jobData ?? []) as SavedJob[];

      // ============================================================
      // 6. KEEP SAME ORDER AS SAVED JOBS
      //
      // Most recently saved jobs appear first.
      // ============================================================

      const orderedJobs = [...loadedJobs].sort((a, b) => {
        const savedA =
          records.find((record) => record.job_id === a.id)?.saved_at ?? "";

        const savedB =
          records.find((record) => record.job_id === b.id)?.saved_at ?? "";

        return (
          new Date(savedB).getTime() -
          new Date(savedA).getTime()
        );
      });

      setJobs(orderedJobs);
    } catch (err: unknown) {
      console.error("LOAD SAVED JOBS ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load your saved jobs.");
      }

      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    void loadSavedJobs();
  }, [loadSavedJobs]);

  // ============================================================
  // UNSAVE JOB
  // ============================================================

  const handleRemoveSavedJob = async (jobId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      const { error: deleteError } = await supabase
        .from("saved_jobs")
        .delete()
        .eq("candidate_id", user.id)
        .eq("job_id", jobId);

      if (deleteError) {
        console.error(
          "REMOVE SAVED JOB ERROR:",
          deleteError
        );

        setError(deleteError.message);
        return;
      }

      setJobs((previous) =>
        previous.filter((job) => job.id !== jobId)
      );
    } catch (err: unknown) {
      console.error(
        "UNEXPECTED REMOVE SAVED JOB ERROR:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove saved job."
      );
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">

          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

            <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

            <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[120px]" />

            <div
              className="
                absolute
                inset-0
                opacity-[0.035]
                [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
                [background-size:70px_70px]
              "
            />
          </div>

          <main className="relative z-10 flex min-h-screen items-center justify-center px-6">

            <div className="text-center">

              <div className="relative mx-auto mb-6 h-16 w-16">

                <div className="absolute inset-0 animate-ping rounded-full border border-cyan-400/20" />

                <div className="absolute inset-2 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-500 opacity-70 blur-sm" />

              </div>

              <p className="text-sm font-medium text-white/50">
                Loading your saved opportunities...
              </p>

            </div>

          </main>
        </div>
      </PremiumPageLayout>
    );
  }

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">

        {/* =====================================================
            BACKGROUND
        ===================================================== */}

        <div className="pointer-events-none fixed inset-0 overflow-hidden">

          <div
            className="
              absolute
              -left-40
              -top-40
              h-[500px]
              w-[500px]
              rounded-full
              bg-cyan-500/[0.08]
              blur-[120px]
              animate-pulse
            "
          />

          <div
            className="
              absolute
              -right-40
              top-20
              h-[500px]
              w-[500px]
              rounded-full
              bg-violet-500/[0.10]
              blur-[120px]
              animate-pulse
            "
          />

          <div
            className="
              absolute
              bottom-[-200px]
              left-[30%]
              h-[500px]
              w-[500px]
              rounded-full
              bg-fuchsia-500/[0.07]
              blur-[130px]
              animate-pulse
            "
          />

          <div
            className="
              absolute
              inset-0
              opacity-[0.025]
              [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
              [background-size:80px_80px]
            "
          />
        </div>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header
          className="
            sticky
            top-0
            z-50
            border-b
            border-white/[0.08]
            bg-black/25
            backdrop-blur-2xl
          "
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            <Link
              to="/candidate"
              className="group flex items-center gap-3"
            >

              <div
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-2xl
                  bg-gradient-to-br
                  from-cyan-400
                  via-violet-500
                  to-fuchsia-500
                  text-xl
                  font-black
                  shadow-[0_0_35px_rgba(139,92,246,0.25)]
                  transition
                  duration-300
                  group-hover:scale-110
                "
              >
                H
              </div>

              <div>
                <div className="text-lg font-black">
                  HireFlow{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                    AI
                  </span>
                </div>

                <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                  Candidate Portal
                </div>
              </div>

            </Link>

            <nav className="hidden items-center gap-6 md:flex">

              <Link
                to="/candidate"
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Dashboard
              </Link>

              <Link
                to="/candidate/jobs"
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Find Jobs
              </Link>

              <Link
                to="/candidate/applications"
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Applications
              </Link>

              <Link
                to="/candidate/saved-jobs"
                className="
                  rounded-xl
                  border
                  border-cyan-400/20
                  bg-cyan-400/[0.06]
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-cyan-300
                "
              >
                Saved Jobs
              </Link>

              <Link
                to="/candidate/interviews"
                className="text-sm text-white/50 transition hover:text-cyan-300"
              >
                Interviews
              </Link>

            </nav>

            <Link
              to="/candidate"
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-4
                py-2
                text-sm
                font-semibold
                text-white/60
                transition
                hover:border-cyan-400/30
                hover:bg-cyan-400/[0.06]
                hover:text-cyan-300
              "
            >
              Dashboard
            </Link>

          </div>
        </header>

        {/* =====================================================
            MAIN
        ===================================================== */}

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* HERO */}

          <section className="mb-10">

            <div
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-violet-400/20
                bg-violet-400/[0.06]
                px-4
                py-2
                text-xs
                font-bold
                uppercase
                tracking-[0.2em]
                text-violet-300
              "
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />

              Candidate Portal
            </div>

            <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end">

              <div>

                <h1 className="text-4xl font-black tracking-tight sm:text-5xl">

                  Saved{" "}

                  <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    Jobs
                  </span>

                </h1>

                <p className="mt-4 max-w-2xl text-base leading-7 text-white/40">
                  Keep track of opportunities that caught your attention.
                  Your saved jobs are always ready when you are.
                </p>

              </div>

              <Link
                to="/candidate/jobs"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-fuchsia-500
                  px-5
                  py-3
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_40px_rgba(139,92,246,0.20)]
                  transition
                  hover:-translate-y-1
                  hover:shadow-[0_20px_60px_rgba(139,92,246,0.30)]
                "
              >
                Find More Jobs →
              </Link>

            </div>

          </section>

          {/* ERROR */}

          {error && (
            <div
              className="
                mb-8
                rounded-2xl
                border
                border-red-400/20
                bg-red-500/[0.08]
                p-5
                backdrop-blur-xl
              "
            >
              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-lg">
                  !
                </div>

                <div className="min-w-0">

                  <p className="font-bold text-red-300">
                    Saved Jobs Error
                  </p>

                  <p className="mt-1 break-words text-sm text-red-200/70">
                    {error}
                  </p>

                </div>

              </div>
            </div>
          )}

          {/* STATS */}

          <section className="mb-10 grid gap-5 sm:grid-cols-2">

            <div
              className="
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.04]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
              "
            >

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300/70">
                Saved Opportunities
              </p>

              <p className="mt-3 text-4xl font-black text-white">
                {jobs.length}
              </p>

              <p className="mt-2 text-sm text-white/35">
                Jobs in your collection
              </p>

            </div>

            <div
              className="
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.04]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
              "
            >

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300/70">
                Status
              </p>

              <p className="mt-3 text-2xl font-black text-violet-300">
                {jobs.length > 0
                  ? "Ready to Apply"
                  : "Ready to Explore"}
              </p>

              <p className="mt-2 text-sm text-white/35">
                {jobs.length > 0
                  ? "Your saved opportunities are waiting."
                  : "Start saving jobs you like."}
              </p>

            </div>

          </section>

          {/* EMPTY STATE */}

          {jobs.length === 0 ? (
            <section
              className="
                relative
                overflow-hidden
                rounded-[2.5rem]
                border
                border-white/10
                bg-white/[0.035]
                p-10
                text-center
                shadow-[0_30px_100px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                sm:p-16
              "
            >

              <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-violet-500/10 blur-[90px]" />

              <div
                className="
                  relative
                  mx-auto
                  flex
                  h-24
                  w-24
                  items-center
                  justify-center
                  rounded-[2rem]
                  border
                  border-white/10
                  bg-gradient-to-br
                  from-cyan-400/10
                  via-violet-500/10
                  to-fuchsia-500/10
                  text-4xl
                  shadow-[0_0_60px_rgba(139,92,246,0.12)]
                "
              >
                ⭐
              </div>

              <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                Saved Opportunities
              </p>

              <h2 className="mt-3 text-3xl font-black">
                No saved jobs yet
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-white/40">
                When you find a job that interests you, save it from the
                Find Jobs page and it will appear here.
              </p>

              <Link
                to="/candidate/jobs"
                className="
                  mt-8
                  inline-flex
                  items-center
                  justify-center
                  rounded-2xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-fuchsia-500
                  px-7
                  py-4
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_50px_rgba(139,92,246,0.25)]
                  transition
                  hover:-translate-y-1
                  hover:shadow-[0_20px_70px_rgba(139,92,246,0.35)]
                "
              >
                Explore Jobs →
              </Link>

            </section>
          ) : (

            /* JOB CARDS */

            <section>

              <div className="mb-6 flex items-center justify-between">

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-300">
                    Your Collection
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    Saved Opportunities
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => void loadSavedJobs()}
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-2
                    text-sm
                    font-semibold
                    text-white/50
                    transition
                    hover:border-cyan-400/30
                    hover:bg-cyan-400/[0.06]
                    hover:text-cyan-300
                  "
                >
                  ↻ Refresh
                </button>

              </div>

              <div className="grid gap-6 lg:grid-cols-2">

                {jobs.map((job) => (

                  <article
                    key={job.id}
                    className="
                      group
                      relative
                      overflow-hidden
                      rounded-[2rem]
                      border
                      border-white/10
                      bg-white/[0.04]
                      p-6
                      shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                      backdrop-blur-2xl
                      transition
                      duration-500
                      hover:-translate-y-2
                      hover:border-cyan-400/25
                      hover:shadow-[0_35px_100px_rgba(34,211,238,0.08)]
                    "
                  >

                    <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/[0.06] blur-[70px] transition group-hover:bg-cyan-400/[0.12]" />

                    <div className="relative">

                      <div className="flex items-start justify-between gap-4">

                        <div className="min-w-0">

                          <h3 className="text-xl font-black">
                            {job.title}
                          </h3>

                          <p className="mt-1 text-sm font-semibold text-cyan-300">
                            {job.company}
                          </p>

                        </div>

                        <span
                          className={`
                            shrink-0
                            rounded-full
                            border
                            px-3
                            py-1
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-wider
                            ${
                              job.status?.toLowerCase() === "closed"
                                ? "border-violet-400/20 bg-violet-400/10 text-violet-300"
                                : "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                            }
                          `}
                        >
                          {job.status || "Active"}
                        </span>

                      </div>

                      <div className="mt-6 grid gap-3 sm:grid-cols-2">

                        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-4">

                          <p className="text-[10px] uppercase tracking-wider text-white/25">
                            Location
                          </p>

                          <p className="mt-1 truncate text-sm text-white/60">
                            📍 {job.location || "Not specified"}
                          </p>

                        </div>

                        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-4">

                          <p className="text-[10px] uppercase tracking-wider text-white/25">
                            Job Type
                          </p>

                          <p className="mt-1 truncate text-sm text-white/60">
                            💼 {job.job_type || "Not specified"}
                          </p>

                        </div>

                        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-4">

                          <p className="text-[10px] uppercase tracking-wider text-white/25">
                            Experience
                          </p>

                          <p className="mt-1 truncate text-sm text-white/60">
                            ✦ {job.experience_level || "Not specified"}
                          </p>

                        </div>

                        {job.salary && (
                          <div className="rounded-xl border border-white/[0.06] bg-black/10 p-4">

                            <p className="text-[10px] uppercase tracking-wider text-white/25">
                              Salary
                            </p>

                            <p className="mt-1 truncate text-sm text-white/60">
                              ₹ {job.salary}
                            </p>

                          </div>
                        )}

                      </div>

                      {job.description && (
                        <div className="mt-5">

                          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/25">
                            Description
                          </p>

                          <p className="line-clamp-3 text-sm leading-6 text-white/40">
                            {job.description}
                          </p>

                        </div>
                      )}

                      {job.skills && (
                        <div className="mt-5">

                          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/25">
                            Skills
                          </p>

                          <div className="flex flex-wrap gap-2">

                            {job.skills
                              .split(",")
                              .map((skill, index) => (
                                <span
                                  key={`${job.id}-${index}`}
                                  className="
                                    rounded-full
                                    border
                                    border-cyan-400/10
                                    bg-cyan-400/[0.04]
                                    px-3
                                    py-1.5
                                    text-xs
                                    text-cyan-300/70
                                  "
                                >
                                  {skill.trim()}
                                </span>
                              ))}

                          </div>

                        </div>
                      )}

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">

                        <p className="text-[10px] uppercase tracking-[0.15em] text-white/20">
                          Posted{" "}
                          {new Date(
                            job.created_at
                          ).toLocaleDateString()}
                        </p>

                        <div className="flex gap-2">

                          <Link
                            to="/candidate/jobs"
                            className="
                              rounded-xl
                              border
                              border-cyan-400/20
                              bg-cyan-400/[0.06]
                              px-4
                              py-2
                              text-xs
                              font-bold
                              text-cyan-300
                              transition
                              hover:bg-cyan-400/[0.12]
                            "
                          >
                            View Jobs
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              void handleRemoveSavedJob(job.id)
                            }
                            className="
                              rounded-xl
                              border
                              border-red-400/15
                              bg-red-400/[0.04]
                              px-4
                              py-2
                              text-xs
                              font-semibold
                              text-red-300/70
                              transition
                              hover:border-red-400/30
                              hover:bg-red-400/[0.08]
                              hover:text-red-300
                            "
                          >
                            Remove
                          </button>

                        </div>

                      </div>

                    </div>

                  </article>

                ))}

              </div>

            </section>
          )}

        </main>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="relative z-10 border-t border-white/[0.06] px-5 py-8">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row">

            <p className="text-xs text-white/25">
              © 2026 HireFlow AI. Intelligent recruitment, reimagined.
            </p>

            <p className="text-xs uppercase tracking-[0.2em] text-white/20">
              Candidate Intelligence Platform
            </p>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default SavedJobs;