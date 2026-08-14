import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
  created_at: string;
};

function FindJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("all");

  useEffect(() => {
    const loadJobs = async () => {
      setLoading(true);
      setError("");

      try {
        const { data, error: jobsError } = await supabase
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
          .order("created_at", { ascending: false });

        if (jobsError) {
          throw jobsError;
        }

        setJobs((data as Job[]) || []);
      } catch (err) {
        console.error("FIND JOBS ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load jobs."
        );
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const locationValue = location.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !searchValue ||
        job.title.toLowerCase().includes(searchValue) ||
        job.company.toLowerCase().includes(searchValue) ||
        (job.skills || "").toLowerCase().includes(searchValue);

      const matchesLocation =
        !locationValue ||
        job.location.toLowerCase().includes(locationValue);

      const matchesType =
        jobType === "all" ||
        (job.job_type || "").toLowerCase() ===
          jobType.toLowerCase();

      return (
        matchesSearch &&
        matchesLocation &&
        matchesType
      );
    });
  }, [jobs, search, location, jobType]);

  return (
    <PremiumPageLayout>
      <div className="min-h-screen text-white">

        {/* NAVIGATION */}

        <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/30 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            <Link
              to="/candidate"
              className="group flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-xl shadow-[0_0_35px_rgba(168,85,247,0.2)] backdrop-blur-xl transition duration-300 group-hover:scale-105">
                ✦
              </div>

              <div className="hidden sm:block">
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

            <nav className="flex items-center gap-4 overflow-x-auto md:gap-6">

              <Link
                to="/candidate"
                className="whitespace-nowrap text-sm text-white/50 transition hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                to="/candidate/jobs"
                className="whitespace-nowrap text-sm font-semibold text-cyan-300"
              >
                Find Jobs
              </Link>

              <Link
                to="/candidate/applications"
                className="whitespace-nowrap text-sm text-white/50 transition hover:text-white"
              >
                Applications
              </Link>

              <Link
                to="/candidate/saved-jobs"
                className="hidden whitespace-nowrap text-sm text-white/50 transition hover:text-white lg:block"
              >
                Saved Jobs
              </Link>

              <Link
                to="/candidate/interviews"
                className="whitespace-nowrap text-sm text-white/50 transition hover:text-white"
              >
                Interviews
              </Link>

              <Link
                to="/candidate/profile"
                className="hidden whitespace-nowrap text-sm text-white/50 transition hover:text-white md:block"
              >
                Profile
              </Link>

            </nav>
          </div>
        </header>

        {/* MAIN */}

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8">

          {/* HERO */}

          <section className="relative mb-8 overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-7 shadow-[0_35px_100px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:p-10">

            <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-violet-500/10 blur-[100px]" />

            <div className="relative">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                Career Opportunities
              </div>

              <h1 className="text-4xl font-black sm:text-5xl lg:text-6xl">
                Find your next{" "}
                <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  opportunity.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-white/40">
                Discover jobs that match your skills, experience, and career
                goals.
              </p>

            </div>
          </section>

          {/* SEARCH */}

          <section className="mb-8 rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_25px_80px_rgba(0,0,0,0.25)] backdrop-blur-2xl">

            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_220px]">

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                  Search
                </label>

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Job title, company, or skill..."
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-white/25 focus:border-cyan-400/40 focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                  Location
                </label>

                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Chennai, Bangalore..."
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-white/25 focus:border-violet-400/40 focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                  Job Type
                </label>

                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#11101c] px-4 py-3.5 text-white outline-none focus:border-pink-400/40"
                >
                  <option value="all">All Types</option>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                  <option value="remote">Remote</option>
                </select>
              </div>

            </div>
          </section>

          {/* RESULTS HEADER */}

          <div className="mb-5 flex items-center justify-between">

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">
                Opportunities
              </p>

              <h2 className="mt-1 text-2xl font-black">
                {loading
                  ? "Loading jobs..."
                  : `${filteredJobs.length} jobs found`}
              </h2>
            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-5 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* LOADING */}

          {loading && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-[2rem] border border-white/10 bg-white/[0.04]"
                />
              ))}

            </div>
          )}

          {/* EMPTY */}

          {!loading && !error && filteredJobs.length === 0 && (
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-12 text-center backdrop-blur-2xl">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-2xl">
                🔎
              </div>

              <h3 className="mt-5 text-xl font-bold">
                No jobs found
              </h3>

              <p className="mt-2 text-sm text-white/40">
                Try changing your search or filters.
              </p>

            </div>
          )}

          {/* JOBS */}

          {!loading && filteredJobs.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

              {filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.2)] backdrop-blur-2xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/25"
                >

                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/10 blur-[60px] transition group-hover:bg-cyan-400/20" />

                  <div className="relative">

                    <div className="flex items-start justify-between gap-4">

                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/10 via-violet-400/10 to-pink-400/10 text-xl">
                        💼
                      </div>

                      {job.job_type && (
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                          {job.job_type}
                        </span>
                      )}

                    </div>

                    <h3 className="mt-6 text-xl font-black">
                      {job.title}
                    </h3>

                    <p className="mt-1 font-medium text-violet-300">
                      {job.company}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-white/40">

                      <p>📍 {job.location}</p>

                      {job.experience_level && (
                        <p>◈ {job.experience_level}</p>
                      )}

                      {job.salary && (
                        <p>💰 {job.salary}</p>
                      )}

                    </div>

                    {job.description && (
                      <p className="mt-5 line-clamp-3 text-sm leading-6 text-white/40">
                        {job.description}
                      </p>
                    )}

                    {job.skills && (
                      <div className="mt-5 flex flex-wrap gap-2">

                        {job.skills
                          .split(",")
                          .slice(0, 5)
                          .map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/45"
                            >
                              {skill.trim()}
                            </span>
                          ))}

                      </div>
                    )}

                    <div className="mt-6 flex gap-3">

                      <button
                        type="button"
                        onClick={() =>
                          alert(
                            `Application flow for "${job.title}" will be connected next.`
                          )
                        }
                        className="flex-1 rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-4 py-3 text-sm font-bold text-white shadow-[0_0_30px_rgba(139,92,246,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(34,211,238,0.25)]"
                      >
                        Apply Now
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          alert(
                            `"${job.title}" saved successfully.`
                          )
                        }
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/60 transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.06] hover:text-cyan-300"
                      >
                        ♡
                      </button>

                    </div>

                  </div>
                </article>
              ))}

            </div>
          )}

        </main>

        {/* FOOTER */}

        <footer className="border-t border-white/[0.06] px-5 py-8">

          <div className="mx-auto max-w-7xl text-center">

            <p className="text-xs text-white/25">
              © 2026 HireFlow AI. Intelligent recruitment, reimagined.
            </p>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default FindJobs;