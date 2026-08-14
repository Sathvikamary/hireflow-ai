import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Interview = {
  id: string;
  candidate_id: string;
  application_id: string;
  scheduled_at: string;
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

type Candidate = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type Application = {
  id: string;
  candidate_id: string;
  job_id: string;
};

type Job = {
  id: string;
  title: string;
  company: string;
};

type FeedbackForm = {
  interviewer_name: string;
  interview_type: string;
  notes: string;
  feedback: string;
  rating: string;
  recommendation: string;
};

const EMPTY_FORM: FeedbackForm = {
  interviewer_name: "",
  interview_type: "Technical",
  notes: "",
  feedback: "",
  rating: "",
  recommendation: "Maybe",
};

function InterviewFeedback() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  const [selectedInterview, setSelectedInterview] =
    useState<Interview | null>(null);

  const [form, setForm] = useState<FeedbackForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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

      /*
       * --------------------------------------------------
       * LOAD INTERVIEWS
       * --------------------------------------------------
       */

      const {
        data: interviewData,
        error: interviewError,
      } = await supabase
        .from("interviews")
        .select(`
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
        `)
        .order("scheduled_at", {
          ascending: false,
        });

      if (interviewError) {
        throw interviewError;
      }

      const loadedInterviews =
        (interviewData ?? []) as Interview[];

      /*
       * --------------------------------------------------
       * LOAD CANDIDATES
       * --------------------------------------------------
       */

      const candidateIds = Array.from(
        new Set(
          loadedInterviews
            .map((item) => item.candidate_id)
            .filter(Boolean)
        )
      );

      let candidateData: Candidate[] = [];

      if (candidateIds.length > 0) {
        const {
          data,
          error: candidateError,
        } = await supabase
          .from("profiles")
          .select(
            "id, full_name, email, phone"
          )
          .in("id", candidateIds);

        if (candidateError) {
          throw candidateError;
        }

        candidateData =
          (data ?? []) as Candidate[];
      }

      /*
       * --------------------------------------------------
       * LOAD APPLICATIONS
       * --------------------------------------------------
       */

      const applicationIds = Array.from(
        new Set(
          loadedInterviews
            .map((item) => item.application_id)
            .filter(Boolean)
        )
      );

      let applicationData: Application[] = [];

      if (applicationIds.length > 0) {
        const {
          data,
          error: applicationError,
        } = await supabase
          .from("applications")
          .select(
            "id, candidate_id, job_id"
          )
          .in("id", applicationIds);

        if (applicationError) {
          throw applicationError;
        }

        applicationData =
          (data ?? []) as Application[];
      }

      /*
       * --------------------------------------------------
       * LOAD JOBS
       * --------------------------------------------------
       */

      const jobIds = Array.from(
        new Set(
          applicationData
            .map((application) => application.job_id)
            .filter(Boolean)
        )
      );

      let jobData: Job[] = [];

      if (jobIds.length > 0) {
        const {
          data,
          error: jobError,
        } = await supabase
          .from("jobs")
          .select(
            "id, title, company"
          )
          .in("id", jobIds);

        if (jobError) {
          throw jobError;
        }

        jobData =
          (data ?? []) as Job[];
      }

      setInterviews(loadedInterviews);
      setCandidates(candidateData);
      setApplications(applicationData);
      setJobs(jobData);
    } catch (err: unknown) {
      console.error(
        "INTERVIEW FEEDBACK LOAD ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to load interview feedback."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  /*
   * --------------------------------------------------
   * HELPERS
   * --------------------------------------------------
   */

  const getCandidate = (
    candidateId: string
  ) => {
    return candidates.find(
      (candidate) =>
        candidate.id === candidateId
    );
  };

  const getApplication = (
    applicationId: string
  ) => {
    return applications.find(
      (application) =>
        application.id === applicationId
    );
  };

  const getJobFromInterview = (
    interview: Interview
  ) => {
    const application =
      getApplication(
        interview.application_id
      );

    if (!application) {
      return undefined;
    }

    return jobs.find(
      (job) =>
        job.id === application.job_id
    );
  };

  const formatDateTime = (
    date: string
  ) => {
    const value = new Date(date);

    if (
      Number.isNaN(value.getTime())
    ) {
      return "—";
    }

    return value.toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  const handleFormChange = (
    field: keyof FeedbackForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /*
   * --------------------------------------------------
   * OPEN FEEDBACK
   * --------------------------------------------------
   */

  const openFeedback = (
    interview: Interview
  ) => {
    setSelectedInterview(interview);

    setError(null);
    setSuccess(null);

    setForm({
      interviewer_name:
        interview.interviewer_name ?? "",

      interview_type:
        interview.interview_type ??
        "Technical",

      notes:
        interview.notes ?? "",

      feedback:
        interview.feedback ?? "",

      rating:
        interview.rating !== null
          ? String(interview.rating)
          : "",

      recommendation:
        interview.recommendation ??
        "Maybe",
    });
  };

  /*
   * --------------------------------------------------
   * SAVE FEEDBACK
   * --------------------------------------------------
   */

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    if (!selectedInterview) {
      setError(
        "Please select an interview."
      );
      return;
    }

    if (!form.interviewer_name.trim()) {
      setError(
        "Please enter the interviewer name."
      );
      return;
    }

    if (!form.feedback.trim()) {
      setError(
        "Please enter interview feedback."
      );
      return;
    }

    if (!form.rating) {
      setError(
        "Please select a rating."
      );
      return;
    }

    const rating = Number(form.rating);

    if (
      Number.isNaN(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      setError(
        "Rating must be between 1 and 5."
      );
      return;
    }

    try {
      setSaving(true);

      const {
        error: updateError,
      } = await supabase
        .from("interviews")
        .update({
          interviewer_name:
            form.interviewer_name.trim(),

          interview_type:
            form.interview_type,

          notes:
            form.notes.trim() || null,

          feedback:
            form.feedback.trim(),

          rating,

          recommendation:
            form.recommendation,

          status: "completed",
        })
        .eq(
          "id",
          selectedInterview.id
        );

      if (updateError) {
        throw updateError;
      }

      setSuccess(
        "Interview feedback saved successfully."
      );

      setSelectedInterview(null);
      setForm(EMPTY_FORM);

      await loadData();
    } catch (err: unknown) {
      console.error(
        "SAVE FEEDBACK ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Unable to save interview feedback."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  /*
   * --------------------------------------------------
   * UI
   * --------------------------------------------------
   */

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#081225]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            to="/recruiter"
            className="text-2xl font-bold text-cyan-400"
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
              className="text-slate-300 hover:text-white"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/schedule-interview"
              className="text-slate-300 hover:text-white"
            >
              Interviews
            </Link>

            <Link
              to="/recruiter/interview-feedback"
              className="font-semibold text-yellow-400"
            >
              Feedback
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

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-yellow-400">
            Recruiter
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Interview Feedback
          </h1>

          <p className="mt-2 text-slate-400">
            Evaluate candidate performance and
            record interview feedback.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
            {success}
          </div>
        )}

        {/* FEEDBACK FORM */}

        {selectedInterview && (
          <section className="mb-10 rounded-2xl border border-yellow-500/20 bg-[#0f1a2e] p-6 md:p-8">

            <div className="mb-6 flex items-start justify-between">

              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-yellow-400">
                  Evaluation
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Submit Interview Feedback
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Candidate:{" "}
                  {getCandidate(
                    selectedInterview.candidate_id
                  )?.full_name ||
                    "Candidate"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedInterview(null);
                  setForm(EMPTY_FORM);
                }}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Interviewer Name *
                  </label>

                  <input
                    type="text"
                    value={
                      form.interviewer_name
                    }
                    onChange={(event) =>
                      handleFormChange(
                        "interviewer_name",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-yellow-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Interview Type
                  </label>

                  <select
                    value={
                      form.interview_type
                    }
                    onChange={(event) =>
                      handleFormChange(
                        "interview_type",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none focus:border-yellow-500"
                  >
                    <option>
                      Technical
                    </option>
                    <option>HR</option>
                    <option>
                      Behavioral
                    </option>
                    <option>
                      Managerial
                    </option>
                    <option>
                      Final Round
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Rating *
                  </label>

                  <select
                    value={form.rating}
                    onChange={(event) =>
                      handleFormChange(
                        "rating",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none focus:border-yellow-500"
                  >
                    <option value="">
                      Select rating
                    </option>
                    <option value="1">
                      ⭐ 1 — Poor
                    </option>
                    <option value="2">
                      ⭐⭐ 2 — Below Average
                    </option>
                    <option value="3">
                      ⭐⭐⭐ 3 — Average
                    </option>
                    <option value="4">
                      ⭐⭐⭐⭐ 4 — Good
                    </option>
                    <option value="5">
                      ⭐⭐⭐⭐⭐ 5 — Excellent
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Recommendation
                  </label>

                  <select
                    value={
                      form.recommendation
                    }
                    onChange={(event) =>
                      handleFormChange(
                        "recommendation",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none focus:border-yellow-500"
                  >
                    <option value="Hire">
                      ✅ Hire
                    </option>
                    <option value="Maybe">
                      🟡 Maybe
                    </option>
                    <option value="Reject">
                      ❌ Reject
                    </option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Interview Notes
                  </label>

                  <textarea
                    value={form.notes}
                    onChange={(event) =>
                      handleFormChange(
                        "notes",
                        event.target.value
                      )
                    }
                    rows={4}
                    placeholder="Technical observations, communication skills, strengths, weaknesses..."
                    className="w-full resize-none rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-yellow-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Overall Feedback *
                  </label>

                  <textarea
                    value={
                      form.feedback
                    }
                    onChange={(event) =>
                      handleFormChange(
                        "feedback",
                        event.target.value
                      )
                    }
                    rows={5}
                    placeholder="Provide detailed feedback about the candidate's performance..."
                    className="w-full resize-none rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-yellow-500"
                  />
                </div>

              </div>

              <div className="mt-6 flex gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-yellow-600 px-7 py-3 font-semibold transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving Feedback..."
                    : "⭐ Save Feedback"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedInterview(null);
                    setForm(EMPTY_FORM);
                  }}
                  className="rounded-xl border border-slate-700 px-7 py-3 font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

              </div>

            </form>
          </section>
        )}

        {/* INTERVIEWS */}

        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-10 text-center text-slate-400">
            Loading interviews...
          </div>
        ) : interviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">

            <div className="mb-4 text-5xl">
              ⭐
            </div>

            <h2 className="text-xl font-bold">
              No interviews available
            </h2>

            <p className="mt-2 text-slate-400">
              Schedule an interview before
              providing feedback.
            </p>

            <Link
              to="/recruiter/schedule-interview"
              className="mt-6 inline-block rounded-xl bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
            >
              Schedule Interview →
            </Link>

          </div>
        ) : (
          <section>

            <div className="mb-5">
              <h2 className="text-2xl font-bold">
                Interviews
              </h2>

              <p className="mt-1 text-slate-400">
                Select an interview to provide
                or update feedback.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">

              {interviews.map(
                (interview) => {

                  const candidate =
                    getCandidate(
                      interview.candidate_id
                    );

                  const job =
                    getJobFromInterview(
                      interview
                    );

                  const hasFeedback =
                    Boolean(
                      interview.feedback
                    );

                  return (
                    <div
                      key={interview.id}
                      className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:border-yellow-500/30"
                    >

                      <div className="flex items-start justify-between gap-4">

                        <div>

                          <h3 className="text-xl font-bold">
                            {candidate?.full_name ||
                              "Candidate"}
                          </h3>

                          <p className="mt-1 text-cyan-400">
                            {job?.title ||
                              "Job"}
                          </p>

                          <p className="text-sm text-slate-500">
                            {job?.company ||
                              ""}
                          </p>

                          {candidate?.email && (
                            <p className="mt-1 text-sm text-slate-400">
                              {candidate.email}
                            </p>
                          )}

                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            hasFeedback
                              ? "border-green-500/30 bg-green-500/10 text-green-400"
                              : "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {hasFeedback
                            ? "Reviewed"
                            : "Pending Feedback"}
                        </span>

                      </div>

                      <div className="mt-5 space-y-3 text-sm">

                        <p>
                          📅{" "}
                          <span className="text-slate-400">
                            {formatDateTime(
                              interview.scheduled_at
                            )}
                          </span>
                        </p>

                        <p>
                          🎯 Type:{" "}
                          <span className="text-slate-400">
                            {interview.interview_type ||
                              "Not specified"}
                          </span>
                        </p>

                        {interview.interviewer_name && (
                          <p>
                            👤 Interviewer:{" "}
                            <span className="text-slate-400">
                              {
                                interview.interviewer_name
                              }
                            </span>
                          </p>
                        )}

                        {interview.rating !== null && (
                          <p>
                            ⭐ Rating:{" "}
                            <span className="text-yellow-400">
                              {interview.rating}/5
                            </span>
                          </p>
                        )}

                        {interview.recommendation && (
                          <p>
                            Recommendation:{" "}
                            <span className="font-semibold text-slate-300">
                              {
                                interview.recommendation
                              }
                            </span>
                          </p>
                        )}

                      </div>

                      {interview.notes && (
                        <div className="mt-5 rounded-xl border border-slate-800 bg-[#081225] p-4">

                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                            Notes
                          </p>

                          <p className="text-sm leading-6 text-slate-300">
                            {interview.notes}
                          </p>

                        </div>
                      )}

                      {interview.feedback && (
                        <div className="mt-3 rounded-xl border border-slate-800 bg-[#081225] p-4">

                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                            Feedback
                          </p>

                          <p className="text-sm leading-6 text-slate-300">
                            {interview.feedback}
                          </p>

                        </div>
                      )}

                      <div className="mt-6 border-t border-slate-800 pt-5">

                        <button
                          type="button"
                          onClick={() =>
                            openFeedback(
                              interview
                            )
                          }
                          className="rounded-xl bg-yellow-600 px-5 py-3 text-sm font-semibold hover:bg-yellow-500"
                        >
                          {hasFeedback
                            ? "✏️ Edit Feedback"
                            : "⭐ Give Feedback"}
                        </button>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </section>
        )}

      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        © 2026 HireFlow AI — AI-powered recruitment platform.
      </footer>

    </div>
  );
}

export default InterviewFeedback;