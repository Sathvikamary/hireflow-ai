import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string | null;
  cover_letter: string | null;
  resume_url: string | null;
  applied_at: string | null;
  created_at: string;
};

type Job = {
  id: string;
  title: string;
  company: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type ApplicationRow = Application & {
  job?: Job;
  candidate?: Profile;
};

function RecruiterApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const loadApplications = async () => {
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

        /*
         * Get all jobs.
         *
         * Your jobs table currently does not have recruiter_id,
         * so we do not filter using recruiter_id.
         */
        const { data: jobs, error: jobsError } = await supabase
          .from("jobs")
          .select("id, title, company");

        if (jobsError) {
          throw jobsError;
        }

        /*
         * Get applications.
         */
        const { data: applicationData, error: applicationsError } =
          await supabase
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
            .order("created_at", { ascending: false });

        if (applicationsError) {
          throw applicationsError;
        }

        const rawApplications = applicationData ?? [];

        /*
         * Get candidate IDs.
         */
        const candidateIds = [
          ...new Set(
            rawApplications.map(
              (application) => application.candidate_id
            )
          ),
        ];

        let profiles: Profile[] = [];

        if (candidateIds.length > 0) {
          const { data: profileData, error: profileError } =
            await supabase
              .from("profiles")
              .select("id, full_name, email, phone")
              .in("id", candidateIds);

          if (!profileError) {
            profiles = profileData ?? [];
          } else {
            console.warn(
              "PROFILE LOAD WARNING:",
              profileError
            );
          }
        }

        /*
         * Combine applications + jobs + candidates.
         */
        const combined: ApplicationRow[] =
          rawApplications.map((application) => ({
            ...application,

            job: (jobs ?? []).find(
              (job) => job.id === application.job_id
            ),

            candidate: profiles.find(
              (profile) =>
                profile.id === application.candidate_id
            ),
          }));

        setApplications(combined);
      } catch (err: unknown) {
        console.error(
          "RECRUITER APPLICATIONS ERROR:",
          err
        );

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

  const updateStatus = async (
    applicationId: string,
    status: string
  ) => {
    try {
      setUpdatingId(applicationId);
      setError(null);

      const { error: updateError } = await supabase
        .from("applications")
        .update({ status })
        .eq("id", applicationId);

      if (updateError) {
        throw updateError;
      }

      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId
            ? {
                ...application,
                status,
              }
            : application
        )
      );
    } catch (err: unknown) {
      console.error(
        "UPDATE APPLICATION ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to update application status."
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "—";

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

  const statusClass = (status: string | null) => {
    switch ((status ?? "").toLowerCase()) {
      case "accepted":
      case "shortlisted":
        return "border-green-500/30 bg-green-500/10 text-green-400";

      case "rejected":
        return "border-red-500/30 bg-red-500/10 text-red-400";

      case "interview":
        return "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";

      default:
        return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* HEADER */}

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
              className="font-semibold text-blue-400"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="text-slate-300 hover:text-white"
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

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            Recruiter
          </p>

          <h1 className="text-4xl font-bold">
            Applications
          </h1>

          <p className="mt-2 text-slate-400">
            Review candidates who have applied to your jobs.
          </p>

        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* SUMMARY */}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-5">
            <p className="text-sm text-slate-500">
              Total Applications
            </p>

            <p className="mt-2 text-3xl font-black">
              {applications.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-5">
            <p className="text-sm text-slate-500">
              Shortlisted
            </p>

            <p className="mt-2 text-3xl font-black text-green-400">
              {
                applications.filter(
                  (application) =>
                    application.status ===
                    "shortlisted"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-5">
            <p className="text-sm text-slate-500">
              Pending Review
            </p>

            <p className="mt-2 text-3xl font-black text-yellow-400">
              {
                applications.filter(
                  (application) =>
                    !application.status ||
                    application.status === "pending"
                ).length
              }
            </p>
          </div>

        </div>

        {/* APPLICATION LIST */}

        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-12 text-center text-slate-400">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">

            <div className="mb-4 text-5xl">
              📋
            </div>

            <h2 className="text-xl font-bold">
              No applications yet
            </h2>

            <p className="mt-2 text-slate-400">
              Applications from candidates will appear here.
            </p>

            <Link
              to="/recruiter/jobs"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
            >
              Manage Jobs
            </Link>

          </div>

        ) : (

          <div className="space-y-5">

            {applications.map((application) => (

              <div
                key={application.id}
                className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:border-blue-500/30"
              >

                {/* CANDIDATE */}

                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                  <div className="flex gap-4">

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-xl font-bold text-blue-400">
                      {(application.candidate?.full_name ??
                        "C")[0].toUpperCase()}
                    </div>

                    <div>

                      <h2 className="text-xl font-bold">
                        {application.candidate?.full_name ??
                          "Candidate"}
                      </h2>

                      <p className="mt-1 text-sm text-slate-400">
                        {application.candidate?.email ??
                          "Email unavailable"}
                      </p>

                      {application.candidate?.phone && (
                        <p className="mt-1 text-sm text-slate-500">
                          {application.candidate.phone}
                        </p>
                      )}

                    </div>

                  </div>

                  <span
                    className={`w-fit rounded-full border px-4 py-2 text-xs font-bold uppercase ${statusClass(
                      application.status
                    )}`}
                  >
                    {application.status ??
                      "Pending"}
                  </span>

                </div>

                {/* JOB */}

                <div className="mt-6 rounded-xl border border-slate-800 bg-[#081225] p-4">

                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Applied For
                  </p>

                  <p className="mt-1 font-bold text-blue-400">
                    {application.job?.title ??
                      "Job unavailable"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {application.job?.company ?? ""}
                  </p>

                </div>

                {/* COVER LETTER */}

                {application.cover_letter && (
                  <div className="mt-5">

                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Cover Letter
                    </p>

                    <p className="rounded-xl border border-slate-800 bg-[#081225] p-4 text-sm leading-6 text-slate-300">
                      {application.cover_letter}
                    </p>

                  </div>
                )}

                {/* ACTIONS */}

                <div className="mt-6 flex flex-col gap-4 border-t border-slate-800 pt-5 lg:flex-row lg:items-center lg:justify-between">

                  <p className="text-xs text-slate-500">
                    Applied{" "}
                    {formatDate(
                      application.applied_at ??
                        application.created_at
                    )}
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {application.resume_url && (
                      <a
                        href={application.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                      >
                        View Resume
                      </a>
                    )}

                    <select
                      value={
                        application.status ??
                        "pending"
                      }
                      disabled={
                        updatingId ===
                        application.id
                      }
                      onChange={(event) =>
                        void updateStatus(
                          application.id,
                          event.target.value
                        )
                      }
                      className="rounded-lg border border-slate-700 bg-[#081225] px-4 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500"
                    >

                      <option value="pending">
                        Pending
                      </option>

                      <option value="shortlisted">
                        Shortlisted
                      </option>

                      <option value="interview">
                        Interview
                      </option>

                      <option value="accepted">
                        Accepted
                      </option>

                      <option value="rejected">
                        Rejected
                      </option>

                    </select>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}

export default RecruiterApplications;