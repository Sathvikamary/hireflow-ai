import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

function PostJob() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [salary, setSalary] = useState("");
  const [jobType, setJobType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [skills, setSkills] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a job title.");
      return;
    }

    if (!company.trim()) {
      setError("Please enter the company name.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter the job location.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the job description.");
      return;
    }

    if (!jobType) {
      setError("Please select the job type.");
      return;
    }

    if (!experienceLevel) {
      setError("Please select the experience level.");
      return;
    }

    if (!skills.trim()) {
      setError("Please enter the required skills.");
      return;
    }

    try {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      const { error: insertError } = await supabase
        .from("jobs")
        .insert({
          recruiter_id: user.id,
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          description: description.trim(),
          salary: salary.trim() || null,
          job_type: jobType,
          experience_level: experienceLevel,
          skills: skills.trim(),
          status: "active",
        });

      if (insertError) {
        throw insertError;
      }

      setSuccess("Job posted successfully!");

      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");
      setSalary("");
      setJobType("");
      setExperienceLevel("");
      setSkills("");

      setTimeout(() => {
        navigate("/recruiter/jobs");
      }, 1000);
    } catch (err: unknown) {
      console.error("POST JOB ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to post the job.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
        <AnimatedBackground />

        {/* HEADER */}
        <header className="relative z-20 border-b border-white/[0.08] bg-black/20 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
            <Link
              to="/recruiter"
              className="group flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/20 via-violet-500/20 to-fuchsia-500/20 text-xl transition group-hover:scale-105">
                ✦
              </div>

              <div>
                <div className="text-lg font-bold">
                  HireFlow{" "}
                  <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                    AI
                  </span>
                </div>

                <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                  Recruiter Intelligence
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-6 md:flex">
              <Link
                to="/recruiter"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                to="/recruiter/jobs"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Manage Jobs
              </Link>

              <Link
                to="/recruiter/post-job"
                className="text-sm font-semibold text-cyan-300"
              >
                Post Job
              </Link>

              <Link
                to="/recruiter/schedule-interview"
                className="text-sm text-white/50 transition hover:text-white"
              >
                Interviews
              </Link>
            </nav>
          </div>
        </header>

        {/* MAIN */}
        <main className="relative z-10 mx-auto max-w-5xl px-6 py-12 lg:px-10">
          <section className="mb-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              Recruiter Portal
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              Post a{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                New Job
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-white/40">
              Create a job opening and start building your
              candidate pipeline.
            </p>
          </section>

          {/* ERROR */}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
              <p className="font-semibold text-red-300">
                Job Posting Error
              </p>

              <p className="mt-2 text-sm text-red-200/70">
                {error}
              </p>
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5">
              <p className="font-semibold text-emerald-300">
                ✓ {success}
              </p>
            </div>
          )}

          {/* FORM */}
          <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
            <div className="grid gap-6 md:grid-cols-2">
              {/* TITLE */}
              <InputField
                label="Job Title"
                placeholder="e.g. Frontend Developer"
                value={title}
                onChange={setTitle}
              />

              {/* COMPANY */}
              <InputField
                label="Company"
                placeholder="e.g. HireFlow Technologies"
                value={company}
                onChange={setCompany}
              />

              {/* LOCATION */}
              <InputField
                label="Location"
                placeholder="e.g. Chennai / Remote"
                value={location}
                onChange={setLocation}
              />

              {/* SALARY */}
              <InputField
                label="Salary"
                placeholder="e.g. ₹6 - ₹10 LPA"
                value={salary}
                onChange={setSalary}
              />

              {/* JOB TYPE */}
              <SelectField
                label="Job Type"
                value={jobType}
                onChange={setJobType}
                options={[
                  "Full Time",
                  "Part Time",
                  "Internship",
                  "Contract",
                  "Remote",
                ]}
                placeholder="Select job type"
              />

              {/* EXPERIENCE */}
              <SelectField
                label="Experience Level"
                value={experienceLevel}
                onChange={setExperienceLevel}
                options={[
                  "Fresher",
                  "Entry Level",
                  "Mid Level",
                  "Senior Level",
                  "Lead",
                ]}
                placeholder="Select experience level"
              />
            </div>

            {/* SKILLS */}
            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold text-white/70">
                Required Skills
              </label>

              <input
                type="text"
                value={skills}
                onChange={(event) =>
                  setSkills(event.target.value)
                }
                placeholder="React, TypeScript, Node.js, PostgreSQL, AWS"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
              />

              <p className="mt-2 text-xs text-white/25">
                Separate skills with commas.
              </p>
            </div>

            {/* DESCRIPTION */}
            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold text-white/70">
                Job Description
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                rows={9}
                placeholder="Describe the role, responsibilities, requirements, and what the candidate will be working on..."
                className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-4 text-sm leading-7 text-white outline-none placeholder:text-white/20 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
              />

              <div className="mt-2 text-right text-xs text-white/25">
                {description.length} characters
              </div>
            </div>

            {/* BUTTONS */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter")
                }
                disabled={loading}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 font-semibold text-white/60 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-7 py-3.5 font-bold text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Posting Job...
                  </span>
                ) : (
                  "Publish Job →"
                )}
              </button>
            </div>
          </section>
        </main>
      </div>
    </PremiumPageLayout>
  );
}

/* ============================================================
   INPUT
============================================================ */

function InputField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-white/70">
        {label}
      </label>

      <input
        type="text"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/20 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
      />
    </div>
  );
}

/* ============================================================
   SELECT
============================================================ */

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-white/70">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3.5 text-sm text-white outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10"
      >
        <option value="" disabled>
          {placeholder}
        </option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ============================================================
   BACKGROUND
============================================================ */

function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_85%_20%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.10),transparent_35%)]" />

      <div className="absolute -left-32 top-20 h-80 w-80 animate-pulse rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="absolute right-[-120px] top-1/4 h-96 w-96 animate-pulse rounded-full bg-violet-500/10 blur-[110px]" />

      <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 animate-pulse rounded-full bg-fuchsia-500/10 blur-[120px]" />
    </div>
  );
}

export default PostJob;