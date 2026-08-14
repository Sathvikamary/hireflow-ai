import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

function CreateJob() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [salary, setSalary] = useState("");
  const [jobType, setJobType] = useState("Full-time");
  const [experienceLevel, setExperienceLevel] = useState("Entry Level");
  const [skills, setSkills] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCreateJob = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    // =====================================================
    // VALIDATION
    // =====================================================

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
      setError("Please enter a job description.");
      return;
    }

    if (!experienceLevel.trim()) {
      setError("Please select an experience level.");
      return;
    }

    try {
      setLoading(true);

      // =====================================================
      // CHECK AUTHENTICATION
      // =====================================================

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      console.log("Creating job for recruiter:", user.id);

      // =====================================================
      // INSERT JOB
      // =====================================================

      const { error: insertError } = await supabase
        .from("jobs")
        .insert({
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          description: description.trim(),
          salary: salary.trim() || null,
          job_type: jobType,
          experience_level: experienceLevel,
          skills: skills.trim() || null,
          status: "active",
        });

      if (insertError) {
        console.error("Create job error:", insertError);
        throw insertError;
      }

      // =====================================================
      // SUCCESS
      // =====================================================

      setSuccess(
        "Job posted successfully! Redirecting to your dashboard..."
      );

      // Clear form
      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");
      setSalary("");
      setJobType("Full-time");
      setExperienceLevel("Entry Level");
      setSkills("");

      // Redirect after success
      setTimeout(() => {
        navigate("/recruiter", {
          replace: true,
        });
      }, 1200);
    } catch (err) {
      console.error("Create job error:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to create the job. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* =====================================================
          ANIMATED BACKGROUND
      ===================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div
          className="
            absolute
            -left-40
            -top-40
            h-[500px]
            w-[500px]
            rounded-full
            bg-cyan-500/[0.08]
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            -right-40
            top-20
            h-[500px]
            w-[500px]
            rounded-full
            bg-violet-500/[0.10]
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            bottom-[-200px]
            left-[30%]
            h-[500px]
            w-[500px]
            rounded-full
            bg-pink-500/[0.07]
            blur-[130px]
          "
        />

        <div
          className="
            absolute
            inset-0
            opacity-[0.025]
            [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
            [background-size:80px_80px]
          "
        />
      </div>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="
          sticky
          top-0
          z-50
          border-b
          border-white/[0.08]
          bg-black/30
          backdrop-blur-2xl
        "
      >
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            px-5
            py-4
            lg:px-8
          "
        >

          <Link
            to="/recruiter"
            className="group flex items-center gap-3"
          >
            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-2xl
                border
                border-white/10
                bg-gradient-to-br
                from-cyan-400/20
                via-violet-500/20
                to-pink-500/20
                text-xl
                shadow-[0_0_35px_rgba(139,92,246,0.20)]
                transition
                duration-300
                group-hover:scale-105
              "
            >
              ✦
            </div>

            <div className="hidden sm:block">
              <div className="text-lg font-bold">
                HireFlow{" "}
                <span
                  className="
                    bg-gradient-to-r
                    from-cyan-400
                    via-violet-400
                    to-pink-400
                    bg-clip-text
                    text-transparent
                  "
                >
                  AI
                </span>
              </div>

              <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                Recruiter Intelligence
              </div>
            </div>
          </Link>

          <Link
            to="/recruiter"
            className="
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
              px-4
              py-2.5
              text-sm
              font-semibold
              text-white/60
              backdrop-blur-xl
              transition
              hover:border-cyan-400/30
              hover:bg-cyan-400/[0.06]
              hover:text-cyan-300
            "
          >
            ← Dashboard
          </Link>

        </div>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main
        className="
          relative
          z-10
          mx-auto
          max-w-5xl
          px-5
          py-10
          lg:px-8
          lg:py-14
        "
      >

        {/* =================================================
            HERO
        ================================================= */}

        <div className="mb-8">

          <div
            className="
              mb-4
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-cyan-400/20
              bg-cyan-400/[0.06]
              px-4
              py-2
              text-xs
              font-semibold
              uppercase
              tracking-[0.2em]
              text-cyan-300
            "
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
            Recruiter Workspace
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Create a{" "}
            <span
              className="
                bg-gradient-to-r
                from-cyan-400
                via-violet-400
                to-pink-400
                bg-clip-text
                text-transparent
              "
            >
              new opportunity.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/40 sm:text-base">
            Publish a job opening and start discovering qualified
            candidates through HireFlow AI.
          </p>

        </div>

        {/* =================================================
            FORM CARD
        ================================================= */}

        <div
          className="
            relative
            overflow-hidden
            rounded-[2.5rem]
            border
            border-white/10
            bg-white/[0.035]
            p-6
            shadow-[0_35px_100px_rgba(0,0,0,0.30)]
            backdrop-blur-2xl
            sm:p-8
            lg:p-10
          "
        >

          {/* Card glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-32
              -top-32
              h-96
              w-96
              rounded-full
              bg-violet-500/[0.10]
              blur-[110px]
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-32
              -left-32
              h-96
              w-96
              rounded-full
              bg-cyan-400/[0.08]
              blur-[110px]
            "
          />

          <form
            onSubmit={handleCreateJob}
            className="relative z-10 space-y-7"
          >

            {/* =================================================
                SUCCESS
            ================================================= */}

            {success && (
              <div
                className="
                  rounded-2xl
                  border
                  border-emerald-400/20
                  bg-emerald-500/[0.08]
                  px-5
                  py-4
                  text-sm
                  leading-6
                  text-emerald-300
                "
              >
                ✓ {success}
              </div>
            )}

            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
              <div
                className="
                  rounded-2xl
                  border
                  border-red-400/20
                  bg-red-500/[0.08]
                  px-5
                  py-4
                  text-sm
                  leading-6
                  text-red-300
                "
              >
                {error}
              </div>
            )}

            {/* =================================================
                BASIC INFORMATION
            ================================================= */}

            <section>

              <div className="mb-5">
                <h2 className="text-xl font-bold">
                  Job Information
                </h2>

                <p className="mt-1 text-sm text-white/30">
                  Tell candidates what this opportunity is about.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {/* TITLE */}

                <div className="md:col-span-2">

                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Job Title *
                  </label>

                  <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Java Developer"
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      focus:bg-white/[0.04]
                      disabled:opacity-50
                    "
                  />

                </div>

                {/* COMPANY */}

                <div>

                  <label
                    htmlFor="company"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Company *
                  </label>

                  <input
                    id="company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. HireFlow Technologies"
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      focus:bg-white/[0.04]
                      disabled:opacity-50
                    "
                  />

                </div>

                {/* LOCATION */}

                <div>

                  <label
                    htmlFor="location"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Location *
                  </label>

                  <input
                    id="location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Chennai / Remote"
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      focus:bg-white/[0.04]
                      disabled:opacity-50
                    "
                  />

                </div>

                {/* JOB TYPE */}

                <div>

                  <label
                    htmlFor="jobType"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Job Type
                  </label>

                  <select
                    id="jobType"
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-[#07111f]
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      focus:border-cyan-400/40
                      disabled:opacity-50
                    "
                  >
                    <option value="Full-time">
                      Full-time
                    </option>

                    <option value="Part-time">
                      Part-time
                    </option>

                    <option value="Internship">
                      Internship
                    </option>

                    <option value="Contract">
                      Contract
                    </option>

                    <option value="Remote">
                      Remote
                    </option>
                  </select>

                </div>

                {/* EXPERIENCE */}

                <div>

                  <label
                    htmlFor="experienceLevel"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Experience Level *
                  </label>

                  <select
                    id="experienceLevel"
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(e.target.value)
                    }
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-[#07111f]
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      focus:border-violet-400/40
                      disabled:opacity-50
                    "
                  >
                    <option value="Entry Level">
                      Entry Level
                    </option>

                    <option value="Mid Level">
                      Mid Level
                    </option>

                    <option value="Senior Level">
                      Senior Level
                    </option>

                    <option value="Lead">
                      Lead
                    </option>

                    <option value="Executive">
                      Executive
                    </option>
                  </select>

                </div>

                {/* SALARY */}

                <div>

                  <label
                    htmlFor="salary"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Salary
                  </label>

                  <input
                    id="salary"
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. ₹8 - ₹12 LPA"
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      disabled:opacity-50
                    "
                  />

                </div>

                {/* SKILLS */}

                <div>

                  <label
                    htmlFor="skills"
                    className="mb-2 block text-sm font-medium text-white/60"
                  >
                    Required Skills
                  </label>

                  <input
                    id="skills"
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Java, Spring Boot, SQL"
                    disabled={loading}
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      disabled:opacity-50
                    "
                  />

                  <p className="mt-2 text-xs text-white/25">
                    Separate multiple skills with commas.
                  </p>

                </div>

              </div>

            </section>

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <section>

              <div className="mb-5">
                <h2 className="text-xl font-bold">
                  Job Description
                </h2>

                <p className="mt-1 text-sm text-white/30">
                  Describe the role, responsibilities, and
                  expectations.
                </p>
              </div>

              <textarea
                id="description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Describe the role, responsibilities, qualifications, and what makes this opportunity exciting..."
                rows={8}
                disabled={loading}
                className="
                  w-full
                  resize-y
                  rounded-2xl
                  border
                  border-white/10
                  bg-black/20
                  px-4
                  py-4
                  text-sm
                  leading-7
                  text-white
                  outline-none
                  transition
                  placeholder:text-white/20
                  focus:border-cyan-400/40
                  focus:bg-white/[0.04]
                  disabled:opacity-50
                "
              />

            </section>

            {/* =================================================
                ACTIONS
            ================================================= */}

            <div
              className="
                flex
                flex-col-reverse
                gap-3
                border-t
                border-white/[0.06]
                pt-7
                sm:flex-row
                sm:justify-end
              "
            >

              <Link
                to="/recruiter"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-6
                  py-3.5
                  text-sm
                  font-semibold
                  text-white/50
                  transition
                  hover:border-white/20
                  hover:bg-white/[0.06]
                  hover:text-white
                "
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-pink-500
                  px-7
                  py-3.5
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_50px_rgba(139,92,246,0.20)]
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-[0_20px_65px_rgba(139,92,246,0.30)]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading
                  ? "Publishing..."
                  : "Publish Job →"}
              </button>

            </div>

          </form>

        </div>

      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="
          relative
          z-10
          border-t
          border-white/[0.06]
          px-5
          py-8
        "
      >
        <div
          className="
            mx-auto
            max-w-7xl
            text-center
            text-xs
            text-white/20
          "
        >
          © 2026 HireFlow AI · Recruiter Intelligence Platform
        </div>
      </footer>

    </div>
  );
}

export default CreateJob;