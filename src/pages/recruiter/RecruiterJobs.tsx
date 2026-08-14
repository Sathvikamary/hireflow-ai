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

function RecruiterJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState<JobForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadJobs = async () => {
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
    let cancelled = false;

    const initializeJobs = async () => {
      try {
        setLoading(true);
        setError(null);

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          if (!cancelled) {
            navigate("/login");
          }
          return;
        }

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

        if (!cancelled) {
          setJobs((data ?? []) as Job[]);
        }
      } catch (err: unknown) {
        console.error("RECRUITER JOBS ERROR:", err);

        if (!cancelled) {
          if (err instanceof Error) {
            setError(err.message);
          } else {
            setError("Unable to load jobs.");
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void initializeJobs();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleChange = (
    field: keyof JobForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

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
        });

      if (insertError) {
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

  const handleCloseJob = async (jobId: string) => {
    setError(null);
    setSuccess(null);

    try {
      const { error: updateError } = await supabase
        .from("jobs")
        .update({ status: "closed" })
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

  const statusClass = (status: string | null) => {
    const value = (status ?? "").toLowerCase();

    if (
      value === "active" ||
      value === "open" ||
      value === "published"
    ) {
      return "border-green-500/30 bg-green-500/10 text-green-400";
    }

    return "border-red-500/30 bg-red-500/10 text-red-400";
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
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
              className="font-semibold text-blue-400"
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

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
              Recruiter
            </p>

            <h1 className="text-4xl font-bold">
              Manage Jobs
            </h1>

            <p className="mt-2 text-slate-400">
              Create and manage your job opportunities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              setError(null);
              setSuccess(null);
            }}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
          >
            {showForm ? "Close Form" : "+ Post New Job"}
          </button>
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

        {showForm && (
          <section className="mb-10 rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 md:p-8">
            <h2 className="mb-6 text-2xl font-bold">
              Post a New Job
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    placeholder="e.g. Java Developer"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none focus:border-blue-500"
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                    <option>Remote</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none focus:border-blue-500"
                  >
                    <option>Entry Level</option>
                    <option>Mid Level</option>
                    <option>Senior Level</option>
                    <option>Lead</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Skills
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
                    placeholder="Java, Spring Boot, SQL, React"
                    className="w-full rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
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
                    placeholder="Describe the role, responsibilities and requirements..."
                    rows={6}
                    className="w-full resize-none rounded-xl border border-slate-700 bg-[#081225] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Posting Job..." : "Post Job"}
                </button>

                <button
                  type="button"
                  onClick={() => setForm(EMPTY_FORM)}
                  className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Clear
                </button>
              </div>
            </form>
          </section>
        )}

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold">
              Your Jobs
            </h2>

            <p className="mt-1 text-slate-400">
              {jobs.length} job
              {jobs.length === 1 ? "" : "s"} available
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-10 text-center text-slate-400">
              Loading jobs...
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">
              <div className="mb-4 text-5xl">💼</div>

              <h3 className="text-xl font-semibold">
                No jobs yet
              </h3>

              <p className="mt-2 text-slate-400">
                Create your first job posting.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
              >
                + Post New Job
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:border-blue-500/30"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-blue-400">
                        {job.company}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass(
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
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Skills
                      </p>

                      <p className="text-sm text-slate-300">
                        {job.skills}
                      </p>
                    </div>
                  )}

                  {job.description && (
                    <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-400">
                      {job.description}
                    </p>
                  )}

                  <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
                    <p className="text-xs text-slate-500">
                      Posted {formatDate(job.created_at)}
                    </p>

                    {(job.status ?? "").toLowerCase() ===
                      "active" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCloseJob(job.id)
                        }
                        className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                      >
                        Close Job
                      </button>
                    )}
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

export default RecruiterJobs;