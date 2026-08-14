import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import NotificationBell from "../../components/ui/NotificationBell";
import { supabase } from "../../lib/supabase";

// ============================================================
// TYPES
// ============================================================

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
  applied_at: string | null;
  created_at: string;
};

type Assessment = {
  id: string;
  title: string | null;
  description: string | null;
  difficulty: string | null;
  passing_score: number | null;
  duration_minutes: number | null;
  created_at: string;
};

type ApplicationAssessment = {
  id: string;
  application_id: string;
  assessment_id: string;
  status: string | null;
  score: number | null;
  submitted_at: string | null;
  created_at: string;
};

type ApplicationWithJob = Application & {
  job: Job | null;
  assessment: Assessment | null;
  assessmentAssignment: ApplicationAssessment | null;
};

// ============================================================
// MAIN COMPONENT
// ============================================================

function Applications() {
  const [applications, setApplications] = useState<
    ApplicationWithJob[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // LOAD APPLICATIONS
  // ============================================================

  useEffect(() => {
    let mounted = true;

    const loadApplications = async () => {
      try {
        if (mounted) {
          setLoading(true);
          setError("");
        }

        // ------------------------------------------------------
        // GET CURRENT USER
        // ------------------------------------------------------

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          if (mounted) {
            setApplications([]);
            setError("Please log in again to view your applications.");
            setLoading(false);
          }

          return;
        }

        const userId = user.id;

        console.log(
          "CANDIDATE APPLICATIONS - USER:",
          userId
        );

        // ------------------------------------------------------
        // LOAD APPLICATIONS
        // ------------------------------------------------------

        const {
          data: applicationData,
          error: applicationError,
        } = await supabase
          .from("applications")
          .select("*")
          .eq("candidate_id", userId)
          .order("created_at", {
            ascending: false,
          });

        if (applicationError) {
          throw applicationError;
        }

        const loadedApplications =
          (applicationData ?? []) as Application[];

        console.log(
          "CANDIDATE APPLICATIONS:",
          loadedApplications
        );

        // ------------------------------------------------------
        // NO APPLICATIONS
        // ------------------------------------------------------

        if (loadedApplications.length === 0) {
          if (mounted) {
            setApplications([]);
          }

          return;
        }

        // ------------------------------------------------------
        // LOAD JOBS
        // ------------------------------------------------------

        const jobIds = [
          ...new Set(
            loadedApplications
              .map((application) => application.job_id)
              .filter(Boolean)
          ),
        ];

        let jobs: Job[] = [];

        if (jobIds.length > 0) {
          const {
            data: jobData,
            error: jobError,
          } = await supabase
            .from("jobs")
            .select("*")
            .in("id", jobIds);

          if (jobError) {
            console.error(
              "JOBS LOAD ERROR:",
              jobError
            );
          } else {
            jobs = (jobData ?? []) as Job[];
          }
        }

        // ------------------------------------------------------
        // JOB MAP
        // ------------------------------------------------------

        const jobMap = new Map<string, Job>();

        jobs.forEach((job) => {
          if (job.id) {
            jobMap.set(job.id, job);
          }
        });

        // ------------------------------------------------------
        // LOAD APPLICATION ASSESSMENTS
        //
        // IMPORTANT:
        // We only select columns that actually exist.
        //
        // NO started_at
        // ------------------------------------------------------

        const applicationIds = loadedApplications
          .map((application) => application.id)
          .filter(Boolean);

        let assignments: ApplicationAssessment[] = [];

        if (applicationIds.length > 0) {
          const {
            data: assignmentData,
            error: assignmentError,
          } = await supabase
            .from("application_assessments")
            .select(
              `
                id,
                application_id,
                assessment_id,
                status,
                score,
                submitted_at,
                created_at
              `
            )
            .in("application_id", applicationIds);

          if (assignmentError) {
            console.error(
              "APPLICATION ASSESSMENTS LOAD ERROR:",
              assignmentError
            );
          } else {
            assignments =
              (assignmentData ?? []) as ApplicationAssessment[];
          }
        }

        console.log(
          "ASSESSMENT ASSIGNMENTS:",
          assignments
        );

        // ------------------------------------------------------
        // ASSIGNMENT MAP
        // ------------------------------------------------------

        const assignmentMap = new Map<
          string,
          ApplicationAssessment
        >();

        assignments.forEach((assignment) => {
          if (assignment.application_id) {
            assignmentMap.set(
              assignment.application_id,
              assignment
            );
          }
        });

        // ------------------------------------------------------
        // LOAD ASSESSMENTS
        // ------------------------------------------------------

        const assessmentIds = [
          ...new Set(
            assignments
              .map(
                (assignment) =>
                  assignment.assessment_id
              )
              .filter(Boolean)
          ),
        ];

        let assessments: Assessment[] = [];

        if (assessmentIds.length > 0) {
          const {
            data: assessmentData,
            error: assessmentError,
          } = await supabase
            .from("assessments")
            .select("*")
            .in("id", assessmentIds);

          if (assessmentError) {
            console.error(
              "ASSESSMENTS LOAD ERROR:",
              assessmentError
            );
          } else {
            assessments =
              (assessmentData ?? []) as Assessment[];
          }
        }

        console.log(
          "ASSESSMENTS:",
          assessments
        );

        // ------------------------------------------------------
        // ASSESSMENT MAP
        // ------------------------------------------------------

        const assessmentMap = new Map<
          string,
          Assessment
        >();

        assessments.forEach((assessment) => {
          if (assessment.id) {
            assessmentMap.set(
              assessment.id,
              assessment
            );
          }
        });

        // ------------------------------------------------------
        // COMBINE EVERYTHING
        // ------------------------------------------------------

        const combinedApplications =
          loadedApplications.map((application) => {
            const assignment =
              assignmentMap.get(application.id) ?? null;

            const assessment = assignment
              ? assessmentMap.get(
                  assignment.assessment_id
                ) ?? null
              : null;

            return {
              ...application,
              job:
                jobMap.get(application.job_id) ??
                null,
              assessment,
              assessmentAssignment:
                assignment,
            };
          });

        console.log(
          "FINAL APPLICATION DATA:",
          combinedApplications
        );

        if (mounted) {
          setApplications(combinedApplications);
          setError("");
        }
      } catch (err: unknown) {
        console.error(
          "CANDIDATE APPLICATIONS ERROR:",
          err
        );

        if (mounted) {
          if (err instanceof Error) {
            setError(
              err.message ||
                "Unable to load your applications."
            );
          } else {
            setError(
              "Unable to load your applications."
            );
          }

          setApplications([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadApplications();

    return () => {
      mounted = false;
    };
  }, []);

  // ============================================================
  // HELPERS
  // ============================================================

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
    const value =
      (status ?? "").toLowerCase();

    if (
      value === "shortlisted" ||
      value === "shortlist" ||
      value === "selected"
    ) {
      return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
    }

    if (value === "rejected") {
      return "border-rose-400/30 bg-rose-400/10 text-rose-300";
    }

    if (
      value === "pending" ||
      value === "applied" ||
      value === "review"
    ) {
      return "border-amber-400/30 bg-amber-400/10 text-amber-300";
    }

    if (
      value === "interview" ||
      value === "interview_scheduled"
    ) {
      return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
    }

    if (
      value === "offer" ||
      value === "offered"
    ) {
      return "border-violet-400/30 bg-violet-400/10 text-violet-300";
    }

    return "border-white/10 bg-white/[0.05] text-white/60";
  };

  const formatDate = (
    date: string | null
  ) => {
    if (!date) {
      return "Date not available";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not available";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ============================================================
  // ASSESSMENT STATUS
  // ============================================================

  const getAssessmentStatus = (
    application: ApplicationWithJob
  ) => {
    const assignment =
      application.assessmentAssignment;

    if (!assignment) {
      return "Not Assigned";
    }

    const status =
      (assignment.status ?? "").toLowerCase();

    if (
      status === "submitted" ||
      status === "completed" ||
      Boolean(assignment.submitted_at)
    ) {
      return "Submitted";
    }

    if (
      status === "in_progress" ||
      status === "started"
    ) {
      return "In Progress";
    }

    return "Not Started";
  };

  const getAssessmentStatusClass = (
    application: ApplicationWithJob
  ) => {
    const status =
      getAssessmentStatus(application);

    if (status === "Submitted") {
      return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
    }

    if (status === "In Progress") {
      return "border-amber-400/30 bg-amber-400/10 text-amber-300";
    }

    if (status === "Not Assigned") {
      return "border-white/10 bg-white/[0.04] text-white/40";
    }

    return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
  };

  // ============================================================
  // SUMMARY
  // ============================================================

  const totalApplications =
    applications.length;

  const pendingApplications =
    applications.filter((application) => {
      const status =
        (application.status ?? "").toLowerCase();

      return (
        status === "pending" ||
        status === "applied" ||
        status === "review" ||
        status === ""
      );
    }).length;

  const shortlistedApplications =
    applications.filter((application) => {
      const status =
        (application.status ?? "").toLowerCase();

      return (
        status === "shortlisted" ||
        status === "shortlist" ||
        status === "selected"
      );
    }).length;

  const interviewApplications =
    applications.filter((application) => {
      const status =
        (application.status ?? "").toLowerCase();

      return (
        status === "interview" ||
        status === "interview_scheduled"
      );
    }).length;

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <PremiumPageLayout>
      <div className="min-h-screen bg-transparent text-white">

        {/* ======================================================
            NAVIGATION
        ======================================================= */}

        <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/20 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            <Link
              to="/candidate"
              className="group flex shrink-0 items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-pink-500/20 via-violet-500/20 to-cyan-400/20 text-xl shadow-[0_0_35px_rgba(168,85,247,0.22)] backdrop-blur-xl transition duration-300 group-hover:scale-105">
                ✦
              </div>

              <div className="hidden sm:block">
                <div className="text-lg font-bold tracking-tight">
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
                className="whitespace-nowrap text-sm text-white/50 transition hover:text-white"
              >
                Find Jobs
              </Link>

              <Link
                to="/candidate/applications"
                className="whitespace-nowrap text-sm font-semibold text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.25)]"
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

              <NotificationBell />

            </nav>
          </div>
        </header>

        {/* ======================================================
            MAIN
        ======================================================= */}

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* HERO */}

          <section className="mb-10">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300 backdrop-blur-xl">

              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.9)]" />

              Candidate Portal

            </div>

            <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">

              My{" "}

              <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Applications
              </span>

            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-white/45 sm:text-lg">
              Track your job applications, monitor their
              progress, and complete assessments throughout
              your hiring journey.
            </p>

          </section>

          {/* ERROR */}

          {error && (
            <div className="mb-8 rounded-2xl border border-rose-400/20 bg-rose-500/[0.08] p-5 backdrop-blur-2xl">

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                  !
                </div>

                <div>
                  <p className="font-semibold text-rose-300">
                    Applications Error
                  </p>

                  <p className="mt-1 text-sm leading-6 text-rose-200/70">
                    {error}
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* SUMMARY */}

          <section className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <SummaryCard
              icon="📄"
              label="Total Applications"
              value={
                loading
                  ? "—"
                  : totalApplications
              }
              color="cyan"
            />

            <SummaryCard
              icon="⏳"
              label="Under Review"
              value={
                loading
                  ? "—"
                  : pendingApplications
              }
              color="amber"
            />

            <SummaryCard
              icon="✓"
              label="Shortlisted"
              value={
                loading
                  ? "—"
                  : shortlistedApplications
              }
              color="emerald"
            />

            <SummaryCard
              icon="🎯"
              label="Interviews"
              value={
                loading
                  ? "—"
                  : interviewApplications
              }
              color="violet"
            />

          </section>

          {/* APPLICATION HEADER */}

          <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Application Tracking
              </p>

              <h2 className="text-2xl font-black sm:text-3xl">
                Your Applications
              </h2>

              <p className="mt-2 text-sm text-white/40">
                Review your applications, assessment status,
                and latest hiring progress.
              </p>

            </div>

            <Link
              to="/candidate/jobs"
              className="inline-flex items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] px-5 py-3 text-sm font-semibold text-cyan-300 transition hover:-translate-y-0.5 hover:border-cyan-400/40"
            >
              Find More Jobs →
            </Link>

          </section>

          {/* LOADING */}

          {loading && (
            <div className="space-y-5">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-[1.7rem] border border-white/10 bg-white/[0.035] p-6"
                >

                  <div className="flex gap-4">

                    <div className="h-14 w-14 rounded-2xl bg-white/10" />

                    <div className="flex-1">

                      <div className="h-5 w-1/3 rounded bg-white/10" />

                      <div className="mt-3 h-4 w-1/2 rounded bg-white/[0.07]" />

                      <div className="mt-3 h-3 w-1/4 rounded bg-white/[0.05]" />

                    </div>

                  </div>

                  <div className="mt-6 h-28 rounded-2xl bg-white/[0.04]" />

                </div>
              ))}

            </div>
          )}

          {/* EMPTY */}

          {!loading &&
            !error &&
            applications.length === 0 && (
              <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/[0.035] px-6 py-16 text-center backdrop-blur-2xl">

                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[1.7rem] border border-cyan-400/20 bg-cyan-400/10 text-4xl">
                  📄
                </div>

                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                  No Applications
                </p>

                <h2 className="text-2xl font-black">
                  Start your job search
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                  You haven't submitted any applications yet.
                  Explore available jobs and apply to positions
                  that match your skills.
                </p>

                <Link
                  to="/candidate/jobs"
                  className="mt-7 inline-flex rounded-xl bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400 px-7 py-3 text-sm font-bold text-white transition hover:-translate-y-1"
                >
                  Explore Jobs →
                </Link>

              </div>
            )}

          {/* APPLICATION LIST */}

          {!loading &&
            applications.length > 0 && (
              <div className="space-y-5">

                {applications.map((application) => {

                  const assessment =
                    application.assessment;

                  const assignment =
                    application.assessmentAssignment;

                  const assessmentStatus =
                    getAssessmentStatus(
                      application
                    );

                  const isSubmitted =
                    assessmentStatus ===
                    "Submitted";

                  return (
                    <article
                      key={application.id}
                      className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 md:p-7"
                    >

                      <div className="relative">

                        {/* JOB */}

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                          <div className="flex gap-4">

                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-pink-500/10 via-violet-500/10 to-cyan-400/10 text-2xl">
                              💼
                            </div>

                            <div>

                              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                                Application
                              </p>

                              <h3 className="text-xl font-black sm:text-2xl">
                                {application.job?.title ??
                                  "Job Position"}
                              </h3>

                              <p className="mt-1 text-white/55">
                                {application.job?.company ??
                                  "Company not specified"}
                              </p>

                              {application.job?.location && (
                                <p className="mt-2 text-sm text-white/35">
                                  📍{" "}
                                  {application.job.location}
                                </p>
                              )}

                            </div>

                          </div>

                          <span
                            className={`
                              inline-flex w-fit items-center
                              rounded-full border
                              px-4 py-2
                              text-xs font-bold uppercase
                              tracking-[0.12em]
                              ${getStatusClass(
                                application.status
                              )}
                            `}
                          >

                            <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />

                            {formatStatus(
                              application.status
                            )}

                          </span>

                        </div>

                        {/* DETAILS */}

                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                          <InfoBox
                            label="Applied On"
                            value={formatDate(
                              application.applied_at
                            )}
                          />

                          <InfoBox
                            label="Current Status"
                            value={formatStatus(
                              application.status
                            )}
                          />

                          <InfoBox
                            label="Application ID"
                            value={application.id}
                            mono
                          />

                        </div>

                        {/* ==================================================
                            ASSESSMENT
                        =================================================== */}

                        {assessment && (
                          <div className="mt-6 overflow-hidden rounded-[1.7rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.08] via-purple-500/[0.05] to-cyan-400/[0.05] p-5 shadow-[0_20px_60px_rgba(139,92,246,0.08)]">

                            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                              <div className="flex gap-4">

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-xl">
                                  🧠
                                </div>

                                <div>

                                  <div className="flex flex-wrap items-center gap-3">

                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                                      Technical Assessment
                                    </p>

                                    <span
                                      className={`
                                        rounded-full border
                                        px-3 py-1
                                        text-[10px]
                                        font-bold
                                        uppercase
                                        tracking-wider
                                        ${getAssessmentStatusClass(
                                          application
                                        )}
                                      `}
                                    >
                                      {assessmentStatus}
                                    </span>

                                  </div>

                                  <h4 className="mt-2 text-xl font-black text-white">
                                    {assessment.title ??
                                      "Technical Assessment"}
                                  </h4>

                                  {assessment.description && (
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
                                      {
                                        assessment.description
                                      }
                                    </p>
                                  )}

                                </div>

                              </div>

                            </div>

                            {/* META */}

                            <div className="mt-5 grid gap-3 sm:grid-cols-3">

                              <MetaBox
                                label="Questions"
                                value="20 Questions"
                              />

                              <MetaBox
                                label="Duration"
                                value={`${assessment.duration_minutes ?? 60} Minutes`}
                              />

                              <MetaBox
                                label="Difficulty"
                                value={
                                  assessment.difficulty ??
                                  "Medium"
                                }
                              />

                            </div>

                            {/* SCORE */}

                            {isSubmitted &&
                              assignment?.score !==
                                null &&
                              assignment?.score !==
                                undefined && (
                                <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-4">

                                  <div className="flex items-center justify-between">

                                    <div>

                                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
                                        Assessment Score
                                      </p>

                                      <p className="mt-1 text-2xl font-black text-emerald-300">
                                        {
                                          assignment.score
                                        }
                                        %
                                      </p>

                                    </div>

                                    {assessment.passing_score !==
                                      null && (
                                      <div className="text-right">

                                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/30">
                                          Passing Score
                                        </p>

                                        <p className="mt-1 font-semibold text-white/70">
                                          {
                                            assessment.passing_score
                                          }
                                          %
                                        </p>

                                      </div>
                                    )}

                                  </div>

                                </div>
                              )}

                            {/* BUTTON */}

                            <div className="mt-5 flex flex-wrap items-center gap-3">

                              {isSubmitted ? (

                                <Link
                                  to={`/candidate/assessment-result/${assessment.id}`}
                                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(139,92,246,0.2)] transition hover:-translate-y-0.5"
                                >
                                  View Result →
                                </Link>

                              ) : (

                                <Link
                                  to={`/candidate/assessment/${assessment.id}`}
                                  className="inline-flex items-center justify-center rounded-xl border border-violet-400/25 bg-violet-400/[0.06] px-5 py-2.5 text-sm font-semibold text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-400/10"
                                >
                                  {assessmentStatus ===
                                  "In Progress"
                                    ? "Continue Assessment →"
                                    : "Start Assessment →"}
                                </Link>

                              )}

                            </div>

                          </div>
                        )}

                        {/* NO ASSESSMENT */}

                        {!assessment && (
                          <div className="mt-6 rounded-2xl border border-white/[0.07] bg-black/10 p-5">

                            <div className="flex items-center gap-4">

                              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] text-lg">
                                🧠
                              </div>

                              <div>

                                <p className="font-semibold text-white/70">
                                  No assessment assigned
                                </p>

                                <p className="mt-1 text-sm text-white/35">
                                  A technical assessment has
                                  not been assigned to this
                                  application yet.
                                </p>

                              </div>

                            </div>

                          </div>
                        )}

                        {/* COVER LETTER */}

                        {application.cover_letter && (
                          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/10 p-5">

                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/35">
                              Cover Letter
                            </p>

                            <p className="whitespace-pre-wrap text-sm leading-6 text-white/50">
                              {
                                application.cover_letter
                              }
                            </p>

                          </div>
                        )}

                        {/* FOOTER */}

                        <div className="mt-6 flex flex-wrap items-center gap-3">

                          {application.resume_url && (
                            <a
                              href={
                                application.resume_url
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white/70 transition hover:border-cyan-400/30 hover:text-cyan-300"
                            >
                              View Resume →
                            </a>
                          )}

                          <Link
                            to="/candidate/jobs"
                            className="inline-flex items-center rounded-xl border border-violet-400/20 bg-violet-400/[0.05] px-5 py-2.5 text-sm font-semibold text-violet-300 transition hover:border-violet-400/40"
                          >
                            Browse Jobs
                          </Link>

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

// ============================================================
// SUMMARY CARD
// ============================================================

type SummaryCardProps = {
  icon: string;
  label: string;
  value: number | string;
  color:
    | "cyan"
    | "amber"
    | "emerald"
    | "violet";
};

function SummaryCard({
  icon,
  label,
  value,
  color,
}: SummaryCardProps) {

  const colorClasses = {
    cyan: {
      border: "hover:border-cyan-400/20",
      icon: "border-cyan-400/20 bg-cyan-400/10",
      text: "text-white",
      glow: "bg-cyan-400/10",
    },

    amber: {
      border: "hover:border-amber-400/20",
      icon: "border-amber-400/20 bg-amber-400/10",
      text: "text-amber-300",
      glow: "bg-amber-400/10",
    },

    emerald: {
      border: "hover:border-emerald-400/20",
      icon: "border-emerald-400/20 bg-emerald-400/10",
      text: "text-emerald-300",
      glow: "bg-emerald-400/10",
    },

    violet: {
      border: "hover:border-violet-400/20",
      icon: "border-violet-400/20 bg-violet-400/10",
      text: "text-violet-300",
      glow: "bg-violet-400/10",
    },
  };

  const styles =
    colorClasses[color];

  return (
    <div
      className={`
        group relative overflow-hidden
        rounded-[1.7rem]
        border border-white/10
        bg-white/[0.045]
        p-6
        shadow-[0_25px_70px_rgba(0,0,0,0.22)]
        backdrop-blur-2xl
        transition duration-300
        hover:-translate-y-1
        ${styles.border}
      `}
    >

      <div
        className={`
          pointer-events-none absolute
          -right-10 -top-10
          h-32 w-32
          rounded-full
          blur-3xl
          ${styles.glow}
        `}
      />

      <div className="relative">

        <div
          className={`
            mb-5 flex h-11 w-11
            items-center justify-center
            rounded-2xl
            border text-xl
            ${styles.icon}
          `}
        >
          {icon}
        </div>

        <p className="text-sm text-white/45">
          {label}
        </p>

        <p
          className={`
            mt-2 text-4xl font-black
            ${styles.text}
          `}
        >
          {value}
        </p>

      </div>

    </div>
  );
}

// ============================================================
// META BOX
// ============================================================

type MetaBoxProps = {
  label: string;
  value: string;
};

function MetaBox({
  label,
  value,
}: MetaBoxProps) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/10 p-3">

      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/30">
        {label}
      </p>

      <p className="mt-1 font-semibold text-white/80">
        {value}
      </p>

    </div>
  );
}

// ============================================================
// INFO BOX
// ============================================================

type InfoBoxProps = {
  label: string;
  value: string;
  mono?: boolean;
};

function InfoBox({
  label,
  value,
  mono = false,
}: InfoBoxProps) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-black/10 p-4">

      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
        {label}
      </p>

      <p
        className={`
          mt-2 font-semibold text-white/80
          ${
            mono
              ? "truncate font-mono text-xs text-white/55"
              : ""
          }
        `}
        title={mono ? value : undefined}
      >
        {value}
      </p>

    </div>
  );
}

export default Applications;