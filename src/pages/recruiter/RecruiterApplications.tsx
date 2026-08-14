import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Job = {
  id: string;
  title: string | null;
  company: string | null;
  location: string | null;
};

type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string | null;
  cover_letter: string | null;
  resume_url: string | null;
  applied_at: string;
  created_at: string;
};

type ApplicationWithJob = Application & {
  job: Job | null;
};

type CandidateProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

function RecruiterApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<
    ApplicationWithJob[]
  >([]);

  const [profiles, setProfiles] = useState<
    Record<string, CandidateProfile>
  >({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // =========================================================
  // LOAD APPLICATIONS
  // =========================================================

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session?.user) {
        setError(
          "Recruiter session is not available. Please log in again."
        );
        return;
      }

      // =====================================================
      // LOAD APPLICATIONS
      // =====================================================

      const {
        data: applicationsData,
        error: applicationsError,
      } = await supabase
        .from("applications")
        .select(
          `
          id,
          job_id,
          candidate_id,
          status,
          cover_letter,
          resume_url,
          applied_at,
          created_at
        `
        )
        .order("created_at", {
          ascending: false,
        });

      if (applicationsError) {
        throw applicationsError;
      }

      const loadedApplications: Application[] =
        (applicationsData ?? []).map((application) => ({
          id: application.id,
          job_id: application.job_id,
          candidate_id: application.candidate_id,
          status: application.status,
          cover_letter: application.cover_letter,
          resume_url: application.resume_url,
          applied_at: application.applied_at,
          created_at: application.created_at,
        }));

      // =====================================================
      // LOAD JOBS
      // =====================================================

      const jobIds = [
        ...new Set(
          loadedApplications
            .map((application) => application.job_id)
            .filter(Boolean)
        ),
      ];

      let loadedJobs: Job[] = [];

      if (jobIds.length > 0) {
        const {
          data: jobsData,
          error: jobsError,
        } = await supabase
          .from("jobs")
          .select(
            `
            id,
            title,
            company,
            location
          `
          )
          .in("id", jobIds);

        if (jobsError) {
          throw jobsError;
        }

        loadedJobs = (jobsData ?? []) as Job[];
      }

      const jobMap = new Map<string, Job>();

      loadedJobs.forEach((job) => {
        jobMap.set(job.id, job);
      });

      const combined: ApplicationWithJob[] =
        loadedApplications.map((application) => ({
          ...application,
          job: jobMap.get(application.job_id) ?? null,
        }));

      setApplications(combined);

      // =====================================================
      // LOAD CANDIDATE PROFILES
      // =====================================================

      const candidateIds = [
        ...new Set(
          loadedApplications
            .map((application) => application.candidate_id)
            .filter(Boolean)
        ),
      ];

      if (candidateIds.length > 0) {
        const {
          data: profilesData,
          error: profilesError,
        } = await supabase
          .from("profiles")
          .select(
            `
            id,
            full_name,
            email,
            phone
          `
          )
          .in("id", candidateIds);

        if (profilesError) {
          console.warn(
            "PROFILE LOAD WARNING:",
            profilesError.message
          );
        } else {
          const profileMap: Record<
            string,
            CandidateProfile
          > = {};

          (profilesData ?? []).forEach((profile) => {
            profileMap[profile.id] = profile;
          });

          setProfiles(profileMap);
        }
      }
    } catch (err: unknown) {
      console.error(
        "RECRUITER APPLICATIONS ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to load recruiter applications."
        );
      }
    } finally {
      setLoading(false);
      setCheckingSession(false);
    }
  }, []);

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  // =========================================================
  // AUTH LISTENER
  // =========================================================

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log(
          "Recruiter Applications auth event:",
          event
        );

        if (event === "SIGNED_OUT") {
          setApplications([]);
          setProfiles({});
          setError("You have been logged out.");
          return;
        }

        if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "INITIAL_SESSION"
        ) {
          if (session?.user) {
            void loadApplications();
          }
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [loadApplications]);

  // =========================================================
  // UPDATE STATUS
  // =========================================================

  const updateStatus = async (
    applicationId: string,
    newStatus: string
  ) => {
    try {
      setError(null);

      const {
        error: updateError,
      } = await supabase
        .from("applications")
        .update({
          status: newStatus,
        })
        .eq("id", applicationId);

      if (updateError) {
        throw updateError;
      }

      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId
            ? {
                ...application,
                status: newStatus,
              }
            : application
        )
      );
    } catch (err: unknown) {
      console.error(
        "STATUS UPDATE ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to update application status."
        );
      }
    }
  };

  // =========================================================
  // HELPERS
  // =========================================================

  const formatStatus = (
    status: string | null
  ) => {
    if (!status) {
      return "Pending";
    }

    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

  const getStatusClass = (
    status: string | null
  ) => {
    const value = (
      status ?? ""
    ).toLowerCase();

    if (
      value === "shortlisted" ||
      value === "shortlist" ||
      value === "selected"
    ) {
      return "border-green-500/30 bg-green-500/10 text-green-400";
    }

    if (value === "rejected") {
      return "border-red-500/30 bg-red-500/10 text-red-400";
    }

    if (
      value === "pending" ||
      value === "applied" ||
      value === "review"
    ) {
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
    }

    return "border-blue-500/30 bg-blue-500/10 text-blue-400";
  };

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    return parsed.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const isShortlisted = (
    status: string | null
  ) => {
    const value = (
      status ?? ""
    ).toLowerCase();

    return (
      value === "shortlisted" ||
      value === "shortlist" ||
      value === "selected"
    );
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (checkingSession || loading) {
    return (
      <div className="min-h-screen bg-[#020617] text-white">
        <header className="border-b border-slate-800 bg-[#081225]">
          <div className="mx-auto max-w-7xl px-6 py-5">
            <Link
              to="/recruiter"
              className="text-2xl font-bold text-blue-400"
            >
              HireFlow AI
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12">
          <div className="animate-pulse">
            <div className="mb-4 h-10 w-80 rounded bg-slate-800" />

            <div className="mb-10 h-5 w-96 rounded bg-slate-800" />

            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-40 rounded-2xl bg-slate-900"
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#020617] px-6 py-12 text-white">
        <header className="mb-10 border-b border-slate-800 pb-6">
          <Link
            to="/recruiter"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>
        </header>

        <main className="mx-auto max-w-2xl">
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8">
            <h1 className="mb-3 text-2xl font-bold text-red-400">
              Unable to load applications
            </h1>

            <p className="mb-6 text-slate-300">
              {error}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setLoading(true);
                  setCheckingSession(true);
                  void loadApplications();
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
              >
                Try Again
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter")
                }
                className="rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-200 hover:border-blue-500"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* NAVBAR */}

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
              className="font-medium text-slate-300 hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="font-medium text-slate-300 hover:text-white"
            >
              Jobs
            </Link>

            <Link
              to="/recruiter/applications"
              className="font-medium text-blue-400"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="font-medium text-slate-300 hover:text-white"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/interviews"
              className="font-medium text-slate-300 hover:text-white"
            >
              Interviews
            </Link>
          </nav>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/login");
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-semibold hover:border-red-500/50 hover:text-red-400"
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            Recruiter
          </p>

          <h1 className="text-4xl font-bold">
            Applications
          </h1>

          <p className="mt-3 text-lg text-slate-400">
            Review candidates who have applied to your jobs.
          </p>
        </div>

        {/* SUMMARY */}

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6">
            <p className="text-slate-400">
              Total Applications
            </p>

            <p className="mt-2 text-4xl font-bold">
              {applications.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6">
            <p className="text-slate-400">
              Pending Review
            </p>

            <p className="mt-2 text-4xl font-bold text-yellow-400">
              {
                applications.filter(
                  (application) => {
                    const status = (
                      application.status ?? ""
                    ).toLowerCase();

                    return (
                      status === "pending" ||
                      status === "applied" ||
                      status === "review"
                    );
                  }
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6">
            <p className="text-slate-400">
              Shortlisted
            </p>

            <p className="mt-2 text-4xl font-bold text-green-400">
              {
                applications.filter(
                  (application) =>
                    isShortlisted(
                      application.status
                    )
                ).length
              }
            </p>
          </div>
        </div>

        {/* APPLICATIONS */}

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">
            <div className="mb-4 text-5xl">
              📄
            </div>

            <h2 className="text-2xl font-bold">
              No applications yet
            </h2>

            <p className="mt-3 text-slate-400">
              Candidate applications will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map(
              (application) => {
                const candidate =
                  profiles[
                    application.candidate_id
                  ];

                const shortlisted =
                  isShortlisted(
                    application.status
                  );

                return (
                  <div
                    key={application.id}
                    className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:border-slate-700"
                  >
                    {/* CANDIDATE HEADER */}

                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-2xl">
                          👤
                        </div>

                        <div>
                          <h2 className="text-xl font-bold">
                            {candidate?.full_name ||
                              "Candidate"}
                          </h2>

                          <p className="mt-1 text-sm text-slate-400">
                            {candidate?.email ||
                              "Email unavailable"}
                          </p>

                          {candidate?.phone && (
                            <p className="mt-1 text-sm text-slate-500">
                              📞{" "}
                              {candidate.phone}
                            </p>
                          )}

                          <p className="mt-3 text-slate-400">
                            Applied for{" "}
                            <span className="font-semibold text-slate-200">
                              {application.job
                                ?.title ??
                                "Unknown Job"}
                            </span>
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {application.job
                              ?.company ??
                              "Company not specified"}
                            {" • "}
                            {application.job
                              ?.location ??
                              "Location not specified"}
                          </p>

                          <p className="mt-2 text-sm text-slate-500">
                            Applied on{" "}
                            {formatDate(
                              application.applied_at
                            )}
                          </p>
                        </div>
                      </div>

                      {/* STATUS + ACTIONS */}

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <span
                          className={`rounded-full border px-4 py-2 text-sm font-semibold ${getStatusClass(
                            application.status
                          )}`}
                        >
                          {formatStatus(
                            application.status
                          )}
                        </span>

                        <select
                          value={
                            application.status ??
                            "pending"
                          }
                          onChange={(event) =>
                            void updateStatus(
                              application.id,
                              event.target.value
                            )
                          }
                          className="rounded-xl border border-slate-700 bg-[#081225] px-4 py-2 text-white outline-none focus:border-blue-500"
                        >
                          <option value="pending">
                            Pending
                          </option>

                          <option value="shortlisted">
                            Shortlisted
                          </option>

                          <option value="rejected">
                            Rejected
                          </option>
                        </select>
                      </div>
                    </div>

                    {/* SHORTLISTED ACTION */}

                    {shortlisted && (
                      <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/5 p-5">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="font-semibold text-green-400">
                              Candidate shortlisted
                            </p>

                            <p className="mt-1 text-sm text-slate-400">
                              You can now schedule an interview with this candidate.
                            </p>
                          </div>

                          <Link
                            to="/recruiter/schedule-interview"
                            state={{
                              candidateId:
                                application.candidate_id,
                              candidateName:
                                candidate?.full_name ??
                                "",
                              candidateEmail:
                                candidate?.email ??
                                "",
                              jobTitle:
                                application.job
                                  ?.title ??
                                "",
                              applicationId:
                                application.id,
                            }}
                            className="rounded-xl bg-blue-600 px-5 py-3 text-center font-semibold hover:bg-blue-500"
                          >
                            Schedule Interview →
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* COVER LETTER */}

                    {application.cover_letter && (
                      <div className="mt-6 rounded-xl border border-slate-800 bg-[#081225] p-5">
                        <h3 className="mb-2 font-semibold">
                          Cover Letter
                        </h3>

                        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-400">
                          {
                            application.cover_letter
                          }
                        </p>
                      </div>
                    )}

                    {/* RESUME */}

                    {application.resume_url && (
                      <div className="mt-5">
                        <a
                          href={
                            application.resume_url
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3 font-semibold text-blue-400 hover:bg-blue-500/20"
                        >
                          View Resume →
                        </a>
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}
      </main>

      <footer className="mt-10 border-t border-slate-800 bg-[#081225]">
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-slate-500">
          © {new Date().getFullYear()} HireFlow AI — AI-powered recruitment platform
        </div>
      </footer>
    </div>
  );
}

export default RecruiterApplications;