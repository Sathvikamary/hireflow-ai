import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Candidate = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type Job = {
  id: string;
  title: string;
  company: string;
};

type Application = {
  id: string;
  candidate_id: string;
  job_id: string;
  status: string | null;
  applied_at: string | null;
};

type Interview = {
  id: string;
  candidate_id: string;
  recruiter_id: string;
  application_id: string;
  scheduled_at: string;
  duration: number | null;
  meeting_link: string | null;
  status: string | null;
  created_at: string;
  interviewer_name: string | null;
  interview_type: string | null;
  notes: string | null;
  feedback: string | null;
  rating: number | null;
  recommendation: string | null;
};

type InterviewForm = {
  candidate_id: string;
  application_id: string;
  scheduled_at: string;
  duration: string;
  interviewer_name: string;
  interview_type: string;
  meeting_link: string;
  notes: string;
};

const EMPTY_FORM: InterviewForm = {
  candidate_id: "",
  application_id: "",
  scheduled_at: "",
  duration: "30",
  interviewer_name: "",
  interview_type: "Technical Interview",
  meeting_link: "",
  notes: "",
};

function ScheduleInterview() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  const [form, setForm] = useState<InterviewForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  /* =========================================================
     LOAD DATA
  ========================================================= */

  const loadData = async () => {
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

      /* -----------------------------------------------------
         Load candidates
      ----------------------------------------------------- */

      const { data: candidateData, error: candidateError } =
        await supabase
          .from("profiles")
          .select(
            `
            id,
            full_name,
            email,
            phone
          `
          )
          .eq("role", "candidate")
          .order("full_name", { ascending: true });

      if (candidateError) {
        throw new Error(
          `Candidates error: ${candidateError.message}`
        );
      }

      setCandidates((candidateData ?? []) as Candidate[]);

      /* -----------------------------------------------------
         Load applications
      ----------------------------------------------------- */

      const { data: applicationData, error: applicationError } =
        await supabase
          .from("applications")
          .select(
            `
            id,
            candidate_id,
            job_id,
            status,
            applied_at
          `
          )
          .order("created_at", { ascending: false });

      if (applicationError) {
        throw new Error(
          `Applications error: ${applicationError.message}`
        );
      }

      setApplications((applicationData ?? []) as Application[]);

      /* -----------------------------------------------------
         Load jobs
      ----------------------------------------------------- */

      const { data: jobData, error: jobError } = await supabase
        .from("jobs")
        .select(
          `
          id,
          title,
          company
        `
        )
        .order("created_at", { ascending: false });

      if (jobError) {
        throw new Error(`Jobs error: ${jobError.message}`);
      }

      setJobs((jobData ?? []) as Job[]);

      /* -----------------------------------------------------
         Load interviews

         IMPORTANT:
         interviews has application_id, NOT job_id.
      ----------------------------------------------------- */

      const { data: interviewData, error: interviewError } =
        await supabase
          .from("interviews")
          .select(
            `
            id,
            candidate_id,
            application_id,
            scheduled_at,
            meeting_link,
            status,
            created_at,
            interviewer_name,
            interview_type,
            notes,
            feedback,
            rating,
            recommendation
          `
          )
          .order("scheduled_at", { ascending: true });

      if (interviewError) {
        throw new Error(
          `Interviews error: ${interviewError.message}`
        );
      }

      setInterviews((interviewData ?? []) as Interview[]);
    } catch (err: unknown) {
      console.error("SCHEDULE INTERVIEW ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load interview data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  /* =========================================================
     FORM HELPERS
  ========================================================= */

  const handleChange = (
    field: keyof InterviewForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const getCandidateName = (candidateId: string) => {
    const candidate = candidates.find(
      (item) => item.id === candidateId
    );

    return candidate?.full_name || candidate?.email || "Candidate";
  };

  const getJob = (applicationId: string) => {
    const application = applications.find(
      (item) => item.id === applicationId
    );

    if (!application) {
      return null;
    }

    return jobs.find((job) => job.id === application.job_id) ?? null;
  };

  const candidateApplications = applications.filter(
    (application) =>
      application.candidate_id === form.candidate_id
  );

  /* =========================================================
     SCHEDULE INTERVIEW
  ========================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    if (!form.candidate_id) {
      setError("Please select a candidate.");
      return;
    }

    if (!form.application_id) {
      setError("Please select an application/job.");
      return;
    }

    if (!form.scheduled_at) {
      setError("Please select a date and time.");
      return;
    }

    if (!form.interviewer_name.trim()) {
      setError("Please enter the interviewer name.");
      return;
    }

    try {
      setSaving(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login");
        return;
      }

      /* -----------------------------------------------------
         Create interview

         IMPORTANT:
         We use application_id.
         We DO NOT insert job_id.
      ----------------------------------------------------- */

      const { error: insertError } = await supabase
        .from("interviews")
        .insert({
          candidate_id: form.candidate_id,
          recruiter_id: user.id,
          application_id: form.application_id,
          scheduled_at: new Date(
            form.scheduled_at
          ).toISOString(),
          duration: Number(form.duration) || 30,
          meeting_link:
            form.meeting_link.trim() || null,
          status: "scheduled",
          interviewer_name:
            form.interviewer_name.trim(),
          interview_type: form.interview_type,
          notes: form.notes.trim() || null,
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      setSuccess("Interview scheduled successfully.");

      setForm(EMPTY_FORM);

      await loadData();
    } catch (err: unknown) {
      console.error("CREATE INTERVIEW ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to schedule interview.");
      }
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     CANCEL INTERVIEW
  ========================================================= */

  const handleCancelInterview = async (id: string) => {
    setError(null);
    setSuccess(null);

    try {
      const { error: updateError } = await supabase
        .from("interviews")
        .update({
          status: "cancelled",
        })
        .eq("id", id);

      if (updateError) {
        throw updateError;
      }

      setSuccess("Interview cancelled successfully.");

      await loadData();
    } catch (err: unknown) {
      console.error("CANCEL INTERVIEW ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to cancel interview.");
      }
    }
  };

  /* =========================================================
     FORMAT DATE
  ========================================================= */

  const formatDateTime = (date: string) => {
    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "—";
    }

    return value.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* =========================================================
     STATUS CLASS
  ========================================================= */

  const statusClass = (status: string | null) => {
    const value = (status ?? "").toLowerCase();

    if (value === "scheduled") {
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";
    }

    if (value === "completed") {
      return "border-green-500/30 bg-green-500/10 text-green-400";
    }

    if (value === "cancelled") {
      return "border-red-500/30 bg-red-500/10 text-red-400";
    }

    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-transparent text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/45 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            to="/recruiter"
            className="text-2xl font-black text-cyan-300"
          >
            HireFlow AI
          </Link>

          <nav className="hidden items-center gap-7 md:flex">

            <Link
              to="/recruiter"
              className="text-slate-300 transition hover:text-cyan-300"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="text-slate-300 transition hover:text-cyan-300"
            >
              Jobs
            </Link>

            <Link
              to="/recruiter/applications"
              className="text-slate-300 transition hover:text-cyan-300"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="text-slate-300 transition hover:text-cyan-300"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/schedule-interview"
              className="font-semibold text-cyan-300"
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
            className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 font-semibold backdrop-blur-md transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
          >
            Logout
          </button>

        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* TITLE */}

        <div className="mb-8">

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-cyan-400">
            Recruiter
          </p>

          <h1 className="text-4xl font-bold">
            Schedule Interview
          </h1>

          <p className="mt-2 text-slate-400">
            Schedule and manage candidate interviews.
          </p>

        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
            {success}
          </div>
        )}

        {/* FORM */}

        <section className="mb-10 rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.22)] backdrop-blur-2xl md:p-8">

          <h2 className="mb-2 text-2xl font-bold">
            Schedule New Interview
          </h2>

          <p className="mb-7 text-sm text-slate-400">
            Select a candidate, their application, and interview details.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="grid gap-5 md:grid-cols-2">

              {/* CANDIDATE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Candidate *
                </label>

                <select
                  value={form.candidate_id}
                  onChange={(event) => {
                    setForm((current) => ({
                      ...current,
                      candidate_id: event.target.value,
                      application_id: "",
                    }));
                  }}
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                  disabled={loading}
                >

                  <option value="">
                    Select candidate
                  </option>

                  {candidates.map((candidate) => (
                    <option
                      key={candidate.id}
                      value={candidate.id}
                    >
                      {candidate.full_name ||
                        candidate.email ||
                        "Candidate"}
                    </option>
                  ))}

                </select>

                {form.candidate_id &&
                  candidateApplications.length === 0 && (
                    <p className="mt-2 text-xs text-yellow-400">
                      This candidate has no applications.
                    </p>
                  )}
              </div>

              {/* APPLICATION / JOB */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Job *
                </label>

                <select
                  value={form.application_id}
                  onChange={(event) =>
                    handleChange(
                      "application_id",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                  disabled={
                    !form.candidate_id || loading
                  }
                >

                  <option value="">
                    Select job
                  </option>

                  {candidateApplications.map(
                    (application) => {
                      const job = jobs.find(
                        (item) =>
                          item.id === application.job_id
                      );

                      return (
                        <option
                          key={application.id}
                          value={application.id}
                        >
                          {job
                            ? `${job.title} — ${job.company}`
                            : `Application ${application.id.slice(
                                0,
                                8
                              )}`}
                        </option>
                      );
                    }
                  )}

                </select>
              </div>

              {/* DATE TIME */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Date & Time *
                </label>

                <input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(event) =>
                    handleChange(
                      "scheduled_at",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>

              {/* DURATION */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Duration *
                </label>

                <select
                  value={form.duration}
                  onChange={(event) =>
                    handleChange(
                      "duration",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                  <option value="120">120 minutes</option>
                </select>
              </div>

              {/* INTERVIEWER */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Interviewer Name *
                </label>

                <input
                  type="text"
                  value={form.interviewer_name}
                  onChange={(event) =>
                    handleChange(
                      "interviewer_name",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none placeholder:text-slate-500 backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>

              {/* TYPE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Interview Type
                </label>

                <select
                  value={form.interview_type}
                  onChange={(event) =>
                    handleChange(
                      "interview_type",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                >
                  <option>Technical Interview</option>
                  <option>HR Interview</option>
                  <option>Behavioral Interview</option>
                  <option>Managerial Interview</option>
                  <option>Final Interview</option>
                </select>
              </div>

              {/* MEETING LINK */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Meeting Link
                </label>

                <input
                  type="url"
                  value={form.meeting_link}
                  onChange={(event) =>
                    handleChange(
                      "meeting_link",
                      event.target.value
                    )
                  }
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none placeholder:text-slate-500 backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>

              {/* NOTES */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Interview Notes
                </label>

                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    handleChange(
                      "notes",
                      event.target.value
                    )
                  }
                  rows={5}
                  placeholder="Add interview instructions, topics to discuss, preparation details, etc."
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/10 px-4 py-3 text-white outline-none placeholder:text-slate-500 backdrop-blur-md focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>

            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">

              <button
                type="submit"
                disabled={saving || loading}
                className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.18)] transition hover:bg-cyan-300 hover:shadow-[0_0_45px_rgba(34,211,238,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Scheduling..."
                  : "Schedule Interview"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setForm(EMPTY_FORM);
                  setError(null);
                  setSuccess(null);
                }}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 font-semibold text-slate-300 backdrop-blur-md transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.06]"
              >
                Clear
              </button>

            </div>

          </form>

        </section>

        {/* INTERVIEW PIPELINE */}

        <section>

          <div className="mb-5">

            <h2 className="text-2xl font-bold">
              Interview Pipeline
            </h2>

            <p className="mt-1 text-slate-400">
              Scheduled Interviews
            </p>

          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-10 text-center text-slate-400 backdrop-blur-xl">
              Loading interviews...
            </div>
          ) : interviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.035] p-12 text-center backdrop-blur-xl">

              <div className="mb-4 text-5xl">
                📅
              </div>

              <h3 className="text-xl font-semibold">
                No interviews scheduled
              </h3>

              <p className="mt-2 text-slate-400">
                Schedule your first candidate interview above.
              </p>

            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">

              {interviews.map((interview) => {
                const job = getJob(
                  interview.application_id
                );

                return (
                  <div
                    key={interview.id}
                    className="group rounded-2xl border border-white/10 bg-white/[0.045] p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_0_40px_rgba(34,211,238,0.08)]"
                  >

                    <div className="flex items-start justify-between gap-4">

                      <div>

                        <h3 className="text-xl font-bold">
                          {getCandidateName(
                            interview.candidate_id
                          )}
                        </h3>

                        <p className="mt-1 text-cyan-400">
                          {job
                            ? `${job.title} — ${job.company}`
                            : "Job information unavailable"}
                        </p>

                      </div>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
                          interview.status
                        )}`}
                      >
                        {interview.status || "scheduled"}
                      </span>

                    </div>

                    <div className="mt-5 space-y-3 text-sm text-slate-400">

                      <p>
                        📅{" "}
                        {formatDateTime(
                          interview.scheduled_at
                        )}
                      </p>

                      <p>
                        ⏱️{" "}
                        {interview.duration || 30} minutes
                      </p>

                      <p>
                        👤 Interviewer:{" "}
                        {interview.interviewer_name ||
                          "Not specified"}
                      </p>

                      <p>
                        🎯{" "}
                        {interview.interview_type ||
                          "Interview"}
                      </p>

                    </div>

                    {interview.notes && (
                      <div className="mt-5 rounded-xl border border-white/[0.07] bg-black/10 p-4 backdrop-blur-md">

                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Notes
                        </p>

                        <p className="text-sm leading-6 text-slate-300">
                          {interview.notes}
                        </p>

                      </div>
                    )}

                    {interview.meeting_link && (
                      <a
                        href={interview.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-block rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.16)] transition hover:bg-cyan-300"
                      >
                        Join Meeting →
                      </a>
                    )}

                    {interview.status === "scheduled" && (
                      <div className="mt-5 border-t border-white/[0.07] pt-5">

                        <button
                          type="button"
                          onClick={() =>
                            void handleCancelInterview(
                              interview.id
                            )
                          }
                          className="rounded-lg border border-red-400/25 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
                        >
                          Cancel Interview
                        </button>

                      </div>
                    )}

                  </div>
                );
              })}

            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer className="mt-14 border-t border-white/[0.07] pt-8 text-center text-sm text-white/25">
          © 2026 HireFlow AI — AI-powered recruitment platform.
        </footer>

      </main>
    </div>
  );
}

export default ScheduleInterview;