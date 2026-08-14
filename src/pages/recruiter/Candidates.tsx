import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Candidate = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  phone: string | null;
  location: string | null;
  bio: string | null;
  skills: string | null;
  education: string | null;
  experience: string | null;
  resume_url: string | null;
  profile_completion: number | null;
  created_at: string;
};

type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string | null;
  applied_at: string | null;
};

type Job = {
  id: string;
  title: string;
  company: string;
};

type CandidateWithApplication = Candidate & {
  applicationStatus: string;
  appliedAt: string | null;
  jobTitle: string;
  company: string;
};

function Candidates() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState<
    CandidateWithApplication[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCandidates = async () => {
    try {
      setLoading(true);
      setError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login");
        return;
      }

      // Get applications
      const {
        data: applications,
        error: applicationsError,
      } = await supabase
        .from("applications")
        .select(
          `
          id,
          job_id,
          candidate_id,
          status,
          applied_at
        `
        )
        .order("created_at", { ascending: false });

      if (applicationsError) {
        throw applicationsError;
      }

      if (!applications || applications.length === 0) {
        setCandidates([]);
        return;
      }

      const typedApplications =
        applications as Application[];

      const candidateIds = [
        ...new Set(
          typedApplications.map(
            (application) => application.candidate_id
          )
        ),
      ];

      const jobIds = [
        ...new Set(
          typedApplications.map(
            (application) => application.job_id
          )
        ),
      ];

      // Get candidate profiles
      const {
        data: profiles,
        error: profilesError,
      } = await supabase
        .from("profiles")
        .select(
          `
          id,
          full_name,
          email,
          role,
          phone,
          location,
          bio,
          skills,
          education,
          experience,
          resume_url,
          profile_completion,
          created_at
        `
        )
        .in("id", candidateIds);

      if (profilesError) {
        throw profilesError;
      }

      // Get jobs
      const {
        data: jobs,
        error: jobsError,
      } = await supabase
        .from("jobs")
        .select("id, title, company")
        .in("id", jobIds);

      if (jobsError) {
        throw jobsError;
      }

      const profileMap = new Map(
        (profiles ?? []).map((profile) => [
          profile.id,
          profile as Candidate,
        ])
      );

      const jobMap = new Map(
        (jobs ?? []).map((job) => [
          job.id,
          job as Job,
        ])
      );

      const result: CandidateWithApplication[] = [];

      for (const application of typedApplications) {
        const profile = profileMap.get(
          application.candidate_id
        );

        const job = jobMap.get(application.job_id);

        if (!profile) {
          continue;
        }

        result.push({
          ...profile,
          applicationStatus:
            application.status ?? "pending",
          appliedAt: application.applied_at,
          jobTitle: job?.title ?? "Unknown Job",
          company: job?.company ?? "Unknown Company",
        });
      }

      setCandidates(result);
    } catch (err: unknown) {
      console.error("CANDIDATES LOAD ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load candidates.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCandidates();
  }, []);

  const formatDate = (date: string | null) => {
    if (!date) {
      return "—";
    }

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "—";
    }

    return value.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusClass = (status: string) => {
    const value = status.toLowerCase();

    if (value === "shortlisted") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }

    if (value === "rejected") {
      return "border-red-500/30 bg-red-500/10 text-red-400";
    }

    if (value === "interview") {
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";
    }

    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
  };

  const totalCandidates = candidates.length;

  const shortlisted = candidates.filter(
    (candidate) =>
      candidate.applicationStatus.toLowerCase() ===
      "shortlisted"
  ).length;

  const pending = candidates.filter(
    (candidate) =>
      candidate.applicationStatus.toLowerCase() ===
      "pending"
  ).length;

  const interviews = candidates.filter(
    (candidate) =>
      candidate.applicationStatus.toLowerCase() ===
      "interview"
  ).length;

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#081225]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/recruiter"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              to="/recruiter"
              className="text-slate-300 hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="text-slate-300 hover:text-white"
            >
              Jobs
            </Link>

            <Link
              to="/recruiter/applications"
              className="text-slate-300 hover:text-white"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="font-semibold text-blue-400"
            >
              Candidates
            </Link>
          </nav>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/login");
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-semibold transition hover:border-red-500/50 hover:text-red-400"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            Recruiter
          </p>

          <h1 className="text-4xl font-bold">
            Candidates
          </h1>

          <p className="mt-2 text-slate-400">
            Explore candidates who have applied to your jobs.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            <p className="font-semibold">
              Unable to load candidates
            </p>

            <p className="mt-1 text-sm">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void loadCandidates()}
              className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/30"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="text-sm text-slate-400">
              Total Candidates
            </p>

            <p className="mt-2 text-3xl font-black text-blue-400">
              {totalCandidates}
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-6">
            <p className="text-sm text-slate-400">
              Pending Review
            </p>

            <p className="mt-2 text-3xl font-black text-yellow-400">
              {pending}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <p className="text-sm text-slate-400">
              Shortlisted
            </p>

            <p className="mt-2 text-3xl font-black text-emerald-400">
              {shortlisted}
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-6">
            <p className="text-sm text-slate-400">
              Interviews
            </p>

            <p className="mt-2 text-3xl font-black text-cyan-400">
              {interviews}
            </p>
          </div>
        </div>

        {/* Candidate list */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                Candidate Pipeline
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Candidates who have submitted applications.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-12 text-center text-slate-400">
              Loading candidates...
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">
              <div className="mb-4 text-5xl">
                👥
              </div>

              <h3 className="text-xl font-semibold">
                No candidates yet
              </h3>

              <p className="mt-2 text-slate-400">
                Candidates will appear here when they apply
                for your jobs.
              </p>

              <Link
                to="/recruiter/jobs"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
              >
                Manage Jobs
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {candidates.map((candidate) => (
                <div
                  key={`${candidate.id}-${candidate.appliedAt}-${candidate.jobTitle}`}
                  className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:border-blue-500/30"
                >
                  {/* Candidate header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xl font-bold text-blue-400 ring-1 ring-blue-500/20">
                        {(candidate.full_name ??
                          "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <h3 className="text-xl font-bold">
                          {candidate.full_name ??
                            "Unnamed Candidate"}
                        </h3>

                        <p className="mt-1 text-sm text-blue-400">
                          {candidate.role ??
                            "Candidate"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
                        candidate.applicationStatus
                      )}`}
                    >
                      {candidate.applicationStatus}
                    </span>
                  </div>

                  {/* Contact */}
                  <div className="mt-6 space-y-2 text-sm text-slate-400">
                    {candidate.email && (
                      <p>
                        ✉️ {candidate.email}
                      </p>
                    )}

                    {candidate.phone && (
                      <p>
                        📞 {candidate.phone}
                      </p>
                    )}

                    {candidate.location && (
                      <p>
                        📍 {candidate.location}
                      </p>
                    )}
                  </div>

                  {/* Applied job */}
                  <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">
                      Applied For
                    </p>

                    <p className="mt-2 font-semibold text-white">
                      {candidate.jobTitle}
                    </p>

                    <p className="mt-1 text-sm text-blue-400">
                      {candidate.company}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Applied{" "}
                      {formatDate(
                        candidate.appliedAt
                      )}
                    </p>
                  </div>

                  {/* Skills */}
                  {candidate.skills && (
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Skills
                      </p>

                      <p className="text-sm leading-6 text-slate-300">
                        {candidate.skills}
                      </p>
                    </div>
                  )}

                  {/* Education / Experience */}
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {candidate.education && (
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                          Education
                        </p>

                        <p className="mt-1 text-sm text-slate-300">
                          {candidate.education}
                        </p>
                      </div>
                    )}

                    {candidate.experience && (
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                          Experience
                        </p>

                        <p className="mt-1 text-sm text-slate-300">
                          {candidate.experience}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Profile completion */}
                  {candidate.profile_completion !==
                    null && (
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-500">
                          Profile Completion
                        </span>

                        <span className="font-semibold text-blue-400">
                          {
                            candidate.profile_completion
                          }
                          %
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{
                            width: `${Math.min(
                              Math.max(
                                candidate.profile_completion,
                                0
                              ),
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                    {candidate.resume_url && (
                      <a
                        href={candidate.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
                      >
                        View Resume
                      </a>
                    )}

                    <Link
                      to="/recruiter/applications"
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                    >
                      View Application
                    </Link>

                    <Link
                      to="/recruiter/schedule-interview"
                      className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500"
                    >
                      Schedule Interview
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Candidates;