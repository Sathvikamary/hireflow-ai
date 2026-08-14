import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string;
  applied_at: string;
};

type Job = {
  id: string;
  title: string;
  company: string;
  location: string | null;
};

type ApplicationWithJob = Application & {
  job?: Job;
};

/*
 * Current assessment available in HireFlow AI.
 *
 * Later, when assessments are connected to jobs,
 * this will come dynamically from Supabase.
 */
const CURRENT_ASSESSMENT_ID =
  "daee4e7f-13d7-4b69-bb8c-184a2bd6ee34";

const CURRENT_ASSESSMENT_TITLE =
  "Full Stack Developer Assessment";

function MyApplications() {
  const [applications, setApplications] =
    useState<ApplicationWithJob[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setLoading(true);
      setError("");

      /*
       * Get logged-in candidate
       */

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error(
          "GET USER ERROR:",
          userError
        );

        setError(
          "Unable to verify your account. Please log in again."
        );

        return;
      }

      if (!user) {
        setError(
          "You must be logged in to view your applications."
        );

        return;
      }

      console.log(
        "CURRENT USER:",
        user.id
      );

      /*
       * Get candidate applications
       */

      const {
        data: applicationData,
        error: applicationError,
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
        .eq("candidate_id", user.id)
        .order("applied_at", {
          ascending: false,
        });

      if (applicationError) {
        console.error(
          "APPLICATION FETCH ERROR:",
          applicationError
        );

        setError(
          applicationError.message
        );

        return;
      }

      console.log(
        "APPLICATIONS FROM SUPABASE:",
        applicationData
      );

      if (
        !applicationData ||
        applicationData.length === 0
      ) {
        setApplications([]);
        return;
      }

      /*
       * Get job IDs
       */

      const jobIds =
        applicationData.map(
          (application) =>
            application.job_id
        );

      console.log(
        "JOB IDS:",
        jobIds
      );

      /*
       * Get related jobs
       */

      const {
        data: jobData,
        error: jobError,
      } = await supabase
        .from("jobs")
        .select(
          "id, title, company, location"
        )
        .in("id", jobIds);

      if (jobError) {
        console.error(
          "JOB FETCH ERROR:",
          jobError
        );

        setError(
          "Unable to load job information."
        );

        return;
      }

      console.log(
        "JOBS FOR APPLICATIONS:",
        jobData
      );

      const jobs =
        (jobData || []) as Job[];

      /*
       * Combine applications + jobs
       */

      const combined: ApplicationWithJob[] =
        applicationData.map(
          (application) => ({
            ...application,
            job: jobs.find(
              (job) =>
                job.id ===
                application.job_id
            ),
          })
        );

      setApplications(combined);
    } catch (err) {
      console.error(
        "UNEXPECTED APPLICATION ERROR:",
        err
      );

      setError(
        "Something went wrong while loading your applications."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * STATUS STYLE
   */

  function getStatusStyle(
    status: string
  ) {
    switch (
      status.toLowerCase()
    ) {
      case "selected":
        return "bg-green-500/10 text-green-400 border-green-500/20";

      case "interview":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";

      case "rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      case "pending":
      case "applied":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";

      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }
  }

  /*
   * DATE FORMAT
   */

  function formatDate(
    date: string
  ) {
    return new Date(
      date
    ).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  /*
   * LOADING
   */

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] px-6 py-10 text-white">
        <main className="mx-auto max-w-7xl">
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />

              <h2 className="text-2xl font-bold">
                Loading Applications
              </h2>

              <p className="mt-2 text-slate-400">
                Fetching your applications...
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /*
   * MAIN
   */

  return (
    <div className="min-h-screen bg-[#020617] px-6 py-10 text-white">
      <main className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            Application Tracker
          </p>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            My Applications
          </h1>

          <p className="mt-4 max-w-2xl text-lg text-slate-400">
            Track the jobs you've applied for,
            monitor your application status,
            and complete available assessments.
          </p>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
            <h2 className="font-semibold text-red-400">
              Unable to load applications
            </h2>

            <p className="mt-2 text-sm text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={loadApplications}
              className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/30"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!error &&
          applications.length === 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-16 text-center shadow-xl">
              <div className="mb-6 text-6xl">
                📄
              </div>

              <h2 className="text-3xl font-bold">
                No Applications Yet
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-lg text-slate-400">
                You haven't applied for any
                jobs yet. Explore available
                opportunities and submit your
                first application.
              </p>

              <Link
                to="/candidate/find-jobs"
                className="mt-7 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
              >
                Find Jobs
              </Link>
            </div>
          )}

        {/* APPLICATIONS */}

        {!error &&
          applications.length > 0 && (
            <div className="space-y-5">
              {applications.map(
                (application) => (
                  <article
                    key={application.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl transition hover:border-blue-500/40"
                  >
                    <div className="p-6">
                      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                        {/* JOB INFORMATION */}

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-2xl font-bold">
                              {application.job
                                ?.title ||
                                "Job unavailable"}
                            </h2>

                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getStatusStyle(
                                application.status
                              )}`}
                            >
                              {
                                application.status
                              }
                            </span>
                          </div>

                          <p className="mt-2 text-lg font-semibold text-blue-400">
                            {application.job
                              ?.company ||
                              "Company unavailable"}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-400">
                            <span className="rounded-lg bg-slate-800 px-3 py-2">
                              📍{" "}
                              {application.job
                                ?.location ||
                                "Location unavailable"}
                            </span>

                            <span className="rounded-lg bg-slate-800 px-3 py-2">
                              📅 Applied{" "}
                              {formatDate(
                                application.applied_at
                              )}
                            </span>
                          </div>
                        </div>

                        {/* STATUS */}

                        <div className="md:text-right">
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            Application Status
                          </p>

                          <p
                            className={`mt-2 inline-block rounded-full border px-4 py-2 text-sm font-bold uppercase ${getStatusStyle(
                              application.status
                            )}`}
                          >
                            {
                              application.status
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ASSESSMENT */}

                    <div className="border-t border-slate-800 bg-[#050b18] p-6">
                      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/10 text-2xl">
                            🧠
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                              Assessment Available
                            </p>

                            <h3 className="mt-1 text-lg font-bold">
                              {
                                CURRENT_ASSESSMENT_TITLE
                              }
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              Technical assessment
                              • 20 questions •
                              60 minutes
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/candidate/assessment/${CURRENT_ASSESSMENT_ID}`}
                          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
                        >
                          Take Assessment
                          <span className="ml-2">
                            →
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
      </main>
    </div>
  );
}

export default MyApplications;