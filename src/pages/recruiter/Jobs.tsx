import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  recruiter_id?: string | null;
};

type JobForm = {
  title: string;
  company: string;
  location: string;
  description: string;
  salary: string;
  job_type: string;
  experience_level: string;
  skills: string;
};

const EMPTY_FORM: JobForm = {
  title: "",
  company: "",
  location: "",
  description: "",
  salary: "",
  job_type: "Full-time",
  experience_level: "Entry Level",
  skills: "",
};

function Jobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState<JobForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);

  // ---------------------------------------------------------
  // LOAD RECRUITER
  // ---------------------------------------------------------

  const loadUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      navigate("/login");
      return null;
    }

    setUserId(user.id);
    return user;
  };

  // ---------------------------------------------------------
  // LOAD JOBS
  // ---------------------------------------------------------

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = await loadUser();

      if (!user) return;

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
          created_at,
          recruiter_id
        `
        )
        .order("created_at", { ascending: false });

      if (jobsError) {
        /*
         * If recruiter_id does not exist in your current jobs table,
         * retry without it.
         */
        const { data: fallbackData, error: fallbackError } =
          await supabase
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

        if (fallbackError) {
          throw fallbackError;
        }

        setJobs((fallbackData ?? []) as Job[]);
        return;
      }

      setJobs((data ?? []) as Job[]);
    } catch (err: unknown) {
      console.error("RECRUITER JOBS ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load jobs.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadJobs();
  }, []);

  // ---------------------------------------------------------
  // FORM CHANGE
  // ---------------------------------------------------------

  const handleChange = (
    field: keyof JobForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // ---------------------------------------------------------
  // CREATE JOB
  // ---------------------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    if (!form.title.trim()) {
      setError("Please enter a job title.");
      return;
    }

    if (!form.company.trim()) {
      setError("Please enter the company name.");
      return;
    }

    if (!form.location.trim()) {
      setError("Please enter the job location.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a job description.");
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

      /*
       * First try inserting recruiter_id.
       */
      const { error: insertError } = await supabase
        .from("jobs")
        .insert({
          title: form.title.trim(),
          company: form.company.trim(),
          location: form.location.trim(),
          description: form.description.trim(),
          salary: form.salary.trim() || null,
          job_type: form.job_type,
          experience_level: form.experience_level,
          skills: form.skills.trim() || null,
          status: "active",
          recruiter_id: user.id,
        });

      /*
       * If recruiter_id doesn't exist in the current table,
       * create the job using the existing columns.
       */
      if (
        insertError &&
        insertError.message
          .toLowerCase()
          .includes("recruiter_id")
      ) {
        const { error: fallbackInsertError } = await supabase
          .from("jobs")
          .insert({
            title: form.title.trim(),
            company: form.company.trim(),
            location: form.location.trim(),
            description: form.description.trim(),
            salary: form.salary.trim() || null,
            job_type: form.job_type,
            experience_level: form.experience_level,
            skills: form.skills.trim() || null,
            status: "active",
          });

        if (fallbackInsertError) {
          throw fallbackInsertError;
        }
      } else if (insertError) {
        throw insertError;
      }

      setForm(EMPTY_FORM);
      setShowForm(false);
      setSuccess("Job posted successfully.");

      await loadJobs();
    } catch (err: unknown) {
      console.error("CREATE JOB ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to create job.");
      }
    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------------
  // CLOSE JOB
  // ---------------------------------------------------------

  const handleCloseJob = async (jobId: string) => {
    setError(null);
    setSuccess(null);

    try {
      const { error: updateError } = await supabase
        .from("jobs")
        .update({
          status: "closed",
        })
        .eq("id", jobId);

      if (updateError) {
        throw updateError;
      }

      setSuccess("Job closed successfully.");

      await loadJobs();
    } catch (err: unknown) {
      console.error("CLOSE JOB ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to close job.");
      }
    }
  };

  // ---------------------------------------------------------
  // DELETE JOB
  // ---------------------------------------------------------

  const handleDeleteJob = async (jobId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this job?"
    );

    if (!confirmed) return;

    setError(null);
    setSuccess(null);

    try {
      const { error: deleteError } = await supabase
        .from("jobs")
        .delete()
        .eq("id", jobId);

      if (deleteError) {
        throw deleteError;
      }

      setSuccess("Job deleted successfully.");

      await loadJobs();
    } catch (err: unknown) {
      console.error("DELETE JOB ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete job.");
      }
    }
  };

  // ---------------------------------------------------------
  // FORMAT DATE
  // ---------------------------------------------------------

  const formatDate = (date: string) => {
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

  // ---------------------------------------------------------
  // STATUS STYLE
  // ---------------------------------------------------------

  const statusClass = (status: string | null) => {
    const value = (status ?? "").toLowerCase();

    if (
      value === "active" ||
      value === "open" ||
      value === "published"
    ) {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }

    return "border-red-500/30 bg-red-500/10 text-red-400";
  };

  // ---------------------------------------------------------
  // UI
  // ---------------------------------------------------------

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
              className="text-slate-400 transition hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="font-semibold text-cyan-400"
            >
              Jobs
            </Link>

            <Link
              to="/recruiter/applications"
              className="text-slate-400 transition hover:text-white"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="text-slate-400 transition hover:text-white"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/schedule-interview"
              className="text-slate-400 transition hover:text-white"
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
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold transition hover:border-red-500/50 hover:text-red-400"
          >
            Logout
          </button>

        </div>
      </header>

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* TITLE */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-cyan-400">
              Recruiter Portal
            </p>

            <h1 className="text-4xl font-black">
              Manage Jobs
            </h1>

            <p className="mt-2 text-slate-400">
              Create, manage, publish and close your job
              opportunities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              setError(null);
              setSuccess(null);
            }}
            className="rounded-xl bg-cyan-600 px-6 py-3 font-bold transition hover:bg-cyan-500"
          >
            {showForm ? "Close Form" : "+ Post New Job"}
          </button>

        </div>

        {/* ALERTS */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
            {success}
          </div>
        )}

        {/* CREATE FORM */}

        {showForm && (
          <section className="mb-10 rounded-3xl border border-cyan-500/20 bg-slate-900 p-6 shadow-2xl md:p-8">

            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                New Position
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Post a New Job
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Add the details candidates will see on the
                job listing.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="grid gap-5 md:grid-cols-2">

                {/* TITLE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Job Title *
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(event) =>
                      handleChange(
                        "title",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Full Stack Developer"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

                {/* COMPANY */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Company *
                  </label>

                  <input
                    type="text"
                    value={form.company}
                    onChange={(event) =>
                      handleChange(
                        "company",
                        event.target.value
                      )
                    }
                    placeholder="e.g. HireFlow Technologies"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

                {/* LOCATION */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Location *
                  </label>

                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) =>
                      handleChange(
                        "location",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Chennai, India"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

                {/* SALARY */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Salary
                  </label>

                  <input
                    type="text"
                    value={form.salary}
                    onChange={(event) =>
                      handleChange(
                        "salary",
                        event.target.value
                      )
                    }
                    placeholder="e.g. ₹6 - ₹10 LPA"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

                {/* JOB TYPE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Job Type
                  </label>

                  <select
                    value={form.job_type}
                    onChange={(event) =>
                      handleChange(
                        "job_type",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none focus:border-cyan-500"
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                    <option>Remote</option>
                  </select>
                </div>

                {/* EXPERIENCE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Experience Level
                  </label>

                  <select
                    value={form.experience_level}
                    onChange={(event) =>
                      handleChange(
                        "experience_level",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none focus:border-cyan-500"
                  >
                    <option>Entry Level</option>
                    <option>Mid Level</option>
                    <option>Senior Level</option>
                    <option>Lead</option>
                  </select>
                </div>

                {/* SKILLS */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Required Skills
                  </label>

                  <input
                    type="text"
                    value={form.skills}
                    onChange={(event) =>
                      handleChange(
                        "skills",
                        event.target.value
                      )
                    }
                    placeholder="JavaScript, React, Node.js, SQL"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

                {/* DESCRIPTION */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-300">
                    Job Description *
                  </label>

                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      handleChange(
                        "description",
                        event.target.value
                      )
                    }
                    rows={7}
                    placeholder="Describe the role, responsibilities, qualifications and requirements..."
                    className="w-full resize-none rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-500"
                  />
                </div>

              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-cyan-600 px-7 py-3 font-bold transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Posting Job..."
                    : "Post Job"}
                </button>

                <button
                  type="button"
                  onClick={() => setForm(EMPTY_FORM)}
                  className="rounded-xl border border-slate-700 px-7 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Clear
                </button>

              </div>

            </form>
          </section>
        )}

        {/* JOB LIST */}

        <section>

          <div className="mb-5 flex items-end justify-between">

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Recruitment
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Your Jobs
              </h2>

              <p className="mt-1 text-slate-400">
                {jobs.length} job
                {jobs.length === 1 ? "" : "s"} available
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadJobs()}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-400"
            >
              ↻ Refresh
            </button>

          </div>

          {loading ? (
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-12 text-center">
              <div className="text-3xl">⏳</div>

              <p className="mt-3 text-slate-400">
                Loading jobs...
              </p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">

              <div className="text-5xl">
                💼
              </div>

              <h3 className="mt-5 text-xl font-bold">
                No jobs yet
              </h3>

              <p className="mt-2 text-slate-400">
                Create your first job posting to start
                receiving candidates.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-6 rounded-xl bg-cyan-600 px-6 py-3 font-bold hover:bg-cyan-500"
              >
                + Post New Job
              </button>

            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">

              {jobs.map((job) => {

                const isActive =
                  (job.status ?? "").toLowerCase() ===
                    "active" ||
                  (job.status ?? "").toLowerCase() ===
                    "open" ||
                  (job.status ?? "").toLowerCase() ===
                    "published";

                return (
                  <article
                    key={job.id}
                    className="rounded-3xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-cyan-500/30"
                  >

                    <div className="flex items-start justify-between gap-4">

                      <div>
                        <h3 className="text-xl font-black">
                          {job.title}
                        </h3>

                        <p className="mt-1 font-semibold text-cyan-400">
                          {job.company}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold uppercase ${statusClass(
                          job.status
                        )}`}
                      >
                        {job.status || "Unknown"}
                      </span>

                    </div>

                    <div className="mt-5 grid gap-3 text-sm text-slate-400 sm:grid-cols-2">

                      <p>
                        📍 {job.location || "Not specified"}
                      </p>

                      <p>
                        💼 {job.job_type || "Not specified"}
                      </p>

                      <p>
                        🎓{" "}
                        {job.experience_level ||
                          "Not specified"}
                      </p>

                      <p>
                        💰 {job.salary || "Not specified"}
                      </p>

                    </div>

                    {job.skills && (
                      <div className="mt-5">

                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                          Skills
                        </p>

                        <div className="flex flex-wrap gap-2">

                          {job.skills
                            .split(",")
                            .map((skill) => (
                              <span
                                key={skill}
                                className="rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300"
                              >
                                {skill.trim()}
                              </span>
                            ))}

                        </div>
                      </div>
                    )}

                    {job.description && (
                      <p className="mt-5 line-clamp-4 text-sm leading-6 text-slate-400">
                        {job.description}
                      </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">

                      <p className="text-xs text-slate-500">
                        Posted {formatDate(job.created_at)}
                      </p>

                      <div className="flex gap-2">

                        {isActive && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleCloseJob(
                                job.id
                              )
                            }
                            className="rounded-lg border border-amber-500/30 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/10"
                          >
                            Close Job
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteJob(
                              job.id
                            )
                          }
                          className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer className="mt-14 border-t border-slate-800 pt-8 text-center text-sm text-slate-600">
          © 2026 HireFlow AI — AI-powered recruitment platform.
        </footer>

      </main>
    </div>
  );
}

export default Jobs;