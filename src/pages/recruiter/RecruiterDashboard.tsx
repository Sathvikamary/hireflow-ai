import { useEffect, useState } from "react";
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

function RecruiterDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  // ============================================================
  // LOAD JOBS
  // ============================================================

  const loadJobs = async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      const { data, error: jobsError } = await supabase
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false });

      if (jobsError) {
        throw jobsError;
      }

      setJobs((data as Job[]) || []);
    } catch (err) {
      console.error("Error loading jobs:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login", { replace: true });
  };

  // ============================================================
  // JOB STATISTICS
  // ============================================================

  const activeJobs = jobs.filter(
    (job) =>
      !job.status ||
      job.status.toLowerCase() === "active"
  ).length;

  const closedJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "closed"
  ).length;

  const draftJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "draft"
  ).length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020617] text-white">

      {/* ========================================================
          ANIMATED BACKGROUND
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

        {/* Cyan glow */}

        <div
          className="
            absolute
            -left-40
            -top-40
            h-[520px]
            w-[520px]
            rounded-full
            bg-cyan-500/[0.08]
            blur-[120px]
            animate-[pulse_7s_ease-in-out_infinite]
          "
        />

        {/* Violet glow */}

        <div
          className="
            absolute
            -right-40
            top-20
            h-[520px]
            w-[520px]
            rounded-full
            bg-violet-500/[0.10]
            blur-[120px]
            animate-[pulse_9s_ease-in-out_infinite]
          "
        />

        {/* Pink glow */}

        <div
          className="
            absolute
            bottom-[-200px]
            left-[30%]
            h-[520px]
            w-[520px]
            rounded-full
            bg-pink-500/[0.07]
            blur-[130px]
            animate-[pulse_8s_ease-in-out_infinite]
          "
        />

        {/* Floating orb */}

        <div
          className="
            absolute
            right-[10%]
            top-[20%]
            hidden
            h-24
            w-24
            rounded-full
            border
            border-cyan-300/10
            bg-white/[0.015]
            shadow-[inset_0_0_30px_rgba(255,255,255,0.04),0_0_70px_rgba(34,211,238,0.08)]
            backdrop-blur-xl
            lg:block
            animate-[float_8s_ease-in-out_infinite]
          "
        />

        {/* Small floating orb */}

        <div
          className="
            absolute
            bottom-[20%]
            left-[8%]
            hidden
            h-16
            w-16
            rounded-full
            border
            border-pink-400/10
            bg-white/[0.02]
            shadow-[0_0_60px_rgba(236,72,153,0.08)]
            backdrop-blur-xl
            lg:block
            animate-[float_10s_ease-in-out_infinite]
          "
        />

        {/* Grid */}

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

      {/* ========================================================
          NAVIGATION
      ======================================================== */}

      <header
        className="
          sticky
          top-0
          z-50
          border-b
          border-white/[0.08]
          bg-black/30
          shadow-[0_10px_50px_rgba(0,0,0,0.15)]
          backdrop-blur-2xl
        "
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          {/* Logo */}

          <Link
            to="/recruiter"
            className="group flex shrink-0 items-center gap-3"
          >
            <div
              className="
                relative
                flex
                h-11
                w-11
                items-center
                justify-center
                overflow-hidden
                rounded-2xl
                border
                border-white/10
                bg-gradient-to-br
                from-cyan-400/20
                via-violet-500/20
                to-pink-500/20
                text-xl
                shadow-[0_0_35px_rgba(139,92,246,0.20)]
                backdrop-blur-xl
                transition
                duration-500
                group-hover:scale-110
                group-hover:rotate-3
              "
            >
              <span className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />

              <span className="relative drop-shadow-[0_0_12px_rgba(34,211,238,0.7)]">
                ✦
              </span>
            </div>

            <div className="hidden sm:block">

              <div className="text-lg font-bold tracking-tight">
                HireFlow{" "}
                <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                  AI
                </span>
              </div>

              <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                Recruiter Intelligence
              </div>

            </div>
          </Link>

          {/* Navigation */}

          <nav className="flex items-center gap-2 sm:gap-3">

            <Link
              to="/recruiter"
              className="
                rounded-xl
                border
                border-cyan-400/20
                bg-cyan-400/[0.06]
                px-3
                py-2
                text-xs
                font-semibold
                text-cyan-300
                transition
                hover:bg-cyan-400/[0.10]
                sm:px-4
                sm:text-sm
              "
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/create-job"
              className="
                hidden
                rounded-xl
                border
                border-white/10
                bg-white/[0.035]
                px-4
                py-2
                text-sm
                text-white/60
                backdrop-blur-xl
                transition
                hover:border-violet-400/30
                hover:bg-violet-400/[0.06]
                hover:text-white
                md:block
              "
            >
              Create Job
            </Link>

            <button
              onClick={handleLogout}
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.035]
                px-3
                py-2
                text-xs
                font-medium
                text-white/50
                transition
                hover:border-red-400/30
                hover:bg-red-400/[0.06]
                hover:text-red-300
                sm:px-4
                sm:text-sm
              "
            >
              Logout
            </button>

          </nav>
        </div>
      </header>

      {/* ========================================================
          MAIN
      ======================================================== */}

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

        {/* ======================================================
            HERO
        ====================================================== */}

        <section
          className="
            relative
            mb-10
            overflow-hidden
            rounded-[2.5rem]
            border
            border-white/[0.10]
            bg-white/[0.035]
            p-7
            shadow-[0_35px_100px_rgba(0,0,0,0.30)]
            backdrop-blur-2xl
            sm:p-10
            lg:p-14
          "
        >

          {/* Hero glows */}

          <div
            className="
              pointer-events-none
              absolute
              -right-32
              -top-32
              h-96
              w-96
              rounded-full
              bg-violet-500/[0.12]
              blur-[110px]
              animate-pulse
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
              bg-cyan-400/[0.10]
              blur-[110px]
            "
          />

          {/* 3D rotating rings */}

          <div
            className="
              pointer-events-none
              absolute
              right-12
              top-12
              hidden
              h-36
              w-36
              rounded-full
              border
              border-cyan-400/20
              shadow-[0_0_80px_rgba(34,211,238,0.10)]
              lg:block
              animate-[spin_18s_linear_infinite]
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              right-[76px]
              top-[76px]
              hidden
              h-20
              w-20
              rounded-full
              border
              border-dashed
              border-violet-400/30
              lg:block
              animate-[spin_10s_linear_infinite_reverse]
            "
          />

          <div className="relative z-10">

            <div
              className="
                mb-5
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
                backdrop-blur-xl
              "
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.9)]" />

              Recruiter Intelligence
            </div>

            <h1 className="max-w-4xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl">

              Recruitment,{" "}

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
                reimagined.
              </span>

            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/45 sm:text-lg">
              Manage job postings, discover exceptional talent,
              schedule interviews and build your hiring pipeline
              from one intelligent recruitment command center.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                to="/recruiter/create-job"
                className="
                  group
                  relative
                  inline-flex
                  items-center
                  justify-center
                  overflow-hidden
                  rounded-2xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-pink-500
                  px-7
                  py-4
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_50px_rgba(139,92,246,0.25)]
                  transition
                  duration-300
                  hover:-translate-y-1
                  hover:scale-[1.02]
                  hover:shadow-[0_20px_70px_rgba(139,92,246,0.35)]
                "
              >
                <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />

                <span className="relative">
                  + Post New Job
                </span>
              </Link>

              <button
                onClick={loadJobs}
                disabled={loading}
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-7
                  py-4
                  text-sm
                  font-semibold
                  text-white/70
                  backdrop-blur-xl
                  transition
                  duration-300
                  hover:-translate-y-1
                  hover:border-cyan-400/30
                  hover:bg-cyan-400/[0.06]
                  hover:text-cyan-300
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading ? "Refreshing..." : "↻ Refresh"}
              </button>

            </div>

          </div>
        </section>

        {/* ======================================================
            STATISTICS
        ====================================================== */}

        <section className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total */}

          <div
            className="
              group
              relative
              overflow-hidden
              rounded-[2rem]
              border
              border-white/10
              bg-white/[0.045]
              p-6
              shadow-[0_25px_80px_rgba(0,0,0,0.22)]
              backdrop-blur-2xl
              transition
              duration-500
              hover:-translate-y-2
              hover:border-cyan-400/30
            "
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/10 blur-[60px]" />

            <div className="relative">

              <div
                className="
                  mb-5
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-cyan-400/20
                  bg-cyan-400/10
                  text-2xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-6
                "
              >
                💼
              </div>

              <p className="text-sm text-white/40">
                Total Jobs
              </p>

              <p className="mt-2 text-4xl font-black">
                {jobs.length}
              </p>

              <p className="mt-2 text-xs text-cyan-300/60">
                All postings
              </p>

            </div>
          </div>

          {/* Active */}

          <div
            className="
              group
              relative
              overflow-hidden
              rounded-[2rem]
              border
              border-white/10
              bg-white/[0.045]
              p-6
              shadow-[0_25px_80px_rgba(0,0,0,0.22)]
              backdrop-blur-2xl
              transition
              duration-500
              hover:-translate-y-2
              hover:border-emerald-400/30
            "
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-400/10 blur-[60px]" />

            <div className="relative">

              <div
                className="
                  mb-5
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-emerald-400/20
                  bg-emerald-400/10
                  text-2xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-6
                "
              >
                🚀
              </div>

              <p className="text-sm text-white/40">
                Active Jobs
              </p>

              <p className="mt-2 text-4xl font-black text-emerald-300">
                {activeJobs}
              </p>

              <p className="mt-2 text-xs text-emerald-300/60">
                Currently recruiting
              </p>

            </div>
          </div>

          {/* Closed */}

          <div
            className="
              group
              relative
              overflow-hidden
              rounded-[2rem]
              border
              border-white/10
              bg-white/[0.045]
              p-6
              shadow-[0_25px_80px_rgba(0,0,0,0.22)]
              backdrop-blur-2xl
              transition
              duration-500
              hover:-translate-y-2
              hover:border-violet-400/30
            "
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-400/10 blur-[60px]" />

            <div className="relative">

              <div
                className="
                  mb-5
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-violet-400/20
                  bg-violet-400/10
                  text-2xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-6
                "
              >
                ✓
              </div>

              <p className="text-sm text-white/40">
                Closed Jobs
              </p>

              <p className="mt-2 text-4xl font-black text-violet-300">
                {closedJobs}
              </p>

              <p className="mt-2 text-xs text-violet-300/60">
                Completed postings
              </p>

            </div>
          </div>

          {/* Draft */}

          <div
            className="
              group
              relative
              overflow-hidden
              rounded-[2rem]
              border
              border-white/10
              bg-white/[0.045]
              p-6
              shadow-[0_25px_80px_rgba(0,0,0,0.22)]
              backdrop-blur-2xl
              transition
              duration-500
              hover:-translate-y-2
              hover:border-pink-400/30
            "
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-pink-400/10 blur-[60px]" />

            <div className="relative">

              <div
                className="
                  mb-5
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-pink-400/20
                  bg-pink-400/10
                  text-2xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-6
                "
              >
                ✎
              </div>

              <p className="text-sm text-white/40">
                Draft Jobs
              </p>

              <p className="mt-2 text-4xl font-black text-pink-300">
                {draftJobs}
              </p>

              <p className="mt-2 text-xs text-pink-300/60">
                Work in progress
              </p>

            </div>
          </div>

        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div
            className="
              mb-8
              rounded-2xl
              border
              border-red-400/20
              bg-red-500/[0.08]
              px-5
              py-4
              text-sm
              text-red-300
              backdrop-blur-xl
            "
          >
            {error}
          </div>
        )}

        {/* ======================================================
            QUICK ACTIONS
        ====================================================== */}

        <section className="mb-12">

          <div className="mb-6">

            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Recruiter Workspace
            </p>

            <h2 className="mt-2 text-3xl font-black">
              Quick Actions
            </h2>

            <p className="mt-2 text-sm text-white/40">
              Manage your recruitment workflow from one place.
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {/* Create Job */}

            <Link
              to="/recruiter/create-job"
              className="
                group
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.04]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-2
                hover:border-cyan-400/30
              "
            >
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/10 blur-[60px]" />

              <div className="relative">

                <div
                  className="
                    mb-5
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-cyan-400/20
                    bg-cyan-400/10
                    text-2xl
                    transition
                    duration-500
                    group-hover:scale-110
                    group-hover:rotate-6
                  "
                >
                  ➕
                </div>

                <h3 className="text-lg font-bold">
                  Create Job
                </h3>

                <p className="mt-2 text-sm text-white/35">
                  Publish a new opportunity
                </p>

              </div>
            </Link>

            {/* Interviews */}

            <Link
              to="/recruiter/interviews"
              className="
                group
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.04]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-2
                hover:border-violet-400/30
              "
            >
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-400/10 blur-[60px]" />

              <div className="relative">

                <div
                  className="
                    mb-5
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-violet-400/20
                    bg-violet-400/10
                    text-2xl
                    transition
                    duration-500
                    group-hover:scale-110
                    group-hover:rotate-6
                  "
                >
                  📅
                </div>

                <h3 className="text-lg font-bold">
                  Interviews
                </h3>

                <p className="mt-2 text-sm text-white/35">
                  Manage candidate interviews
                </p>

              </div>
            </Link>

            {/* Candidates */}

            <Link
              to="/recruiter/candidates"
              className="
                group
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.04]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-2
                hover:border-emerald-400/30
              "
            >
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-400/10 blur-[60px]" />

              <div className="relative">

                <div
                  className="
                    mb-5
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-emerald-400/20
                    bg-emerald-400/10
                    text-2xl
                    transition
                    duration-500
                    group-hover:scale-110
                    group-hover:rotate-6
                  "
                >
                  👥
                </div>

                <h3 className="text-lg font-bold">
                  Candidates
                </h3>

                <p className="mt-2 text-sm text-white/35">
                  Discover and manage talent
                </p>

              </div>
            </Link>

            {/* Offer Letters */}

            <Link
              to="/recruiter/send-offer"
              className="
                group
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-pink-400/20
                bg-gradient-to-br
                from-pink-500/[0.08]
                via-violet-500/[0.05]
                to-cyan-400/[0.05]
                p-6
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-2
                hover:border-pink-400/40
                hover:shadow-[0_30px_90px_rgba(236,72,153,0.12)]
              "
            >

              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-pink-400/15 blur-[60px] transition group-hover:bg-pink-400/25" />

              <div className="relative">

                <div
                  className="
                    mb-5
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-pink-400/20
                    bg-pink-400/10
                    text-2xl
                    shadow-[0_0_30px_rgba(236,72,153,0.08)]
                    transition
                    duration-500
                    group-hover:scale-110
                    group-hover:rotate-6
                  "
                >
                  ✉️
                </div>

                <h3 className="text-lg font-bold">
                  Offer Letters
                </h3>

                <p className="mt-2 text-sm text-white/35">
                  Send and manage candidate offers
                </p>

                <div
                  className="
                    mt-4
                    inline-flex
                    items-center
                    gap-1
                    text-xs
                    font-semibold
                    text-pink-300
                    opacity-70
                    transition
                    group-hover:opacity-100
                  "
                >
                  Send Offer
                  <span>→</span>
                </div>

              </div>
            </Link>

          </div>
        </section>

        {/* ======================================================
            JOB POSTINGS
        ====================================================== */}

        <section className="mb-12">

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>

              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Recruitment Workspace
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Your Job Postings
              </h2>

              <p className="mt-2 text-sm text-white/40">
                Manage and monitor the opportunities you have created.
              </p>

            </div>

            <Link
              to="/recruiter/create-job"
              className="
                inline-flex
                items-center
                justify-center
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white/60
                transition
                hover:border-cyan-400/30
                hover:bg-cyan-400/[0.06]
                hover:text-cyan-300
              "
            >
              + Create Job
            </Link>

          </div>

          {/* Loading */}

          {loading ? (

            <div
              className="
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.035]
                p-12
                text-center
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
              "
            >

              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

              <p className="text-sm text-white/40">
                Loading your recruitment workspace...
              </p>

            </div>

          ) : jobs.length === 0 ? (

            /* Empty state */

            <div
              className="
                relative
                overflow-hidden
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.035]
                p-10
                text-center
                shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                backdrop-blur-2xl
                sm:p-14
              "
            >

              <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-violet-500/10 blur-[70px]" />

              <div
                className="
                  relative
                  mx-auto
                  flex
                  h-20
                  w-20
                  items-center
                  justify-center
                  rounded-[1.8rem]
                  border
                  border-white/10
                  bg-gradient-to-br
                  from-cyan-400/10
                  via-violet-500/10
                  to-pink-500/10
                  text-3xl
                "
              >
                ✦
              </div>

              <h3 className="mt-6 text-2xl font-black">
                No jobs posted yet
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                Create your first job posting and start discovering
                exceptional candidates.
              </p>

              <Link
                to="/recruiter/create-job"
                className="
                  mt-7
                  inline-flex
                  items-center
                  justify-center
                  rounded-2xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-pink-500
                  px-6
                  py-3.5
                  text-sm
                  font-bold
                  shadow-[0_15px_50px_rgba(139,92,246,0.20)]
                  transition
                  hover:-translate-y-1
                "
              >
                Create Your First Job →
              </Link>

            </div>

          ) : (

            /* Job cards */

            <div className="grid gap-5 lg:grid-cols-2">

              {jobs.map((job) => (

                <div
                  key={job.id}
                  className="
                    group
                    relative
                    overflow-hidden
                    rounded-[2rem]
                    border
                    border-white/10
                    bg-white/[0.04]
                    p-6
                    shadow-[0_25px_80px_rgba(0,0,0,0.20)]
                    backdrop-blur-2xl
                    transition
                    duration-500
                    hover:-translate-y-2
                    hover:border-cyan-400/20
                    hover:shadow-[0_35px_100px_rgba(34,211,238,0.08)]
                  "
                >

                  <div
                    className="
                      pointer-events-none
                      absolute
                      -right-20
                      -top-20
                      h-48
                      w-48
                      rounded-full
                      bg-cyan-400/[0.06]
                      blur-[70px]
                      transition
                      group-hover:bg-cyan-400/[0.12]
                    "
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent opacity-60" />

                  <div className="relative">

                    {/* Header */}

                    <div className="flex items-start justify-between gap-4">

                      <div className="min-w-0">

                        <h3 className="truncate text-xl font-black">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-cyan-300">
                          {job.company}
                        </p>

                      </div>

                      <span
                        className={`
                          shrink-0
                          rounded-full
                          border
                          px-3
                          py-1
                          text-[10px]
                          font-semibold
                          uppercase
                          tracking-wider
                          ${
                            job.status?.toLowerCase() === "closed"
                              ? "border-violet-400/20 bg-violet-400/[0.08] text-violet-300"
                              : job.status?.toLowerCase() === "draft"
                                ? "border-pink-400/20 bg-pink-400/[0.08] text-pink-300"
                                : "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300"
                          }
                        `}
                      >
                        {job.status || "Active"}
                      </span>

                    </div>

                    {/* Information */}

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3">

                        <p className="text-[10px] uppercase tracking-wider text-white/25">
                          Location
                        </p>

                        <p className="mt-1 truncate text-sm text-white/65">
                          📍 {job.location || "Not specified"}
                        </p>

                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3">

                        <p className="text-[10px] uppercase tracking-wider text-white/25">
                          Job Type
                        </p>

                        <p className="mt-1 truncate text-sm text-white/65">
                          💼 {job.job_type || "Not specified"}
                        </p>

                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3">

                        <p className="text-[10px] uppercase tracking-wider text-white/25">
                          Experience
                        </p>

                        <p className="mt-1 truncate text-sm text-white/65">
                          ✦ {job.experience_level || "Not specified"}
                        </p>

                      </div>

                      {job.salary && (
                        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3">

                          <p className="text-[10px] uppercase tracking-wider text-white/25">
                            Salary
                          </p>

                          <p className="mt-1 truncate text-sm text-white/65">
                            ₹ {job.salary}
                          </p>

                        </div>
                      )}

                    </div>

                    {/* Description */}

                    {job.description && (
                      <div className="mt-5">

                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/25">
                          Description
                        </p>

                        <p className="line-clamp-3 text-sm leading-6 text-white/40">
                          {job.description}
                        </p>

                      </div>
                    )}

                    {/* Skills */}

                    {job.skills && (
                      <div className="mt-5">

                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/25">
                          Skills
                        </p>

                        <div className="flex flex-wrap gap-2">

                          {job.skills
                            .split(",")
                            .map((skill, index) => (
                              <span
                                key={`${job.id}-skill-${index}`}
                                className="
                                  rounded-full
                                  border
                                  border-cyan-400/10
                                  bg-cyan-400/[0.04]
                                  px-3
                                  py-1.5
                                  text-xs
                                  text-cyan-300/70
                                "
                              >
                                {skill.trim()}
                              </span>
                            ))}

                        </div>

                      </div>
                    )}

                    {/* Bottom */}

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-5">

                      <p className="text-[10px] uppercase tracking-[0.15em] text-white/20">
                        Posted{" "}
                        {new Date(job.created_at).toLocaleDateString()}
                      </p>

                      <span className="text-xs font-semibold text-white/25 transition group-hover:text-cyan-300">
                        ID • {job.id.slice(0, 8)}
                      </span>

                    </div>

                  </div>
                </div>

              ))}

            </div>
          )}

        </section>

        {/* ======================================================
            AI RECRUITMENT SECTION
        ====================================================== */}

        <section
          className="
            relative
            overflow-hidden
            rounded-[2.5rem]
            border
            border-violet-400/15
            bg-gradient-to-br
            from-violet-500/[0.08]
            via-white/[0.035]
            to-cyan-400/[0.06]
            p-8
            shadow-[0_35px_100px_rgba(0,0,0,0.28)]
            backdrop-blur-2xl
            sm:p-10
            lg:p-12
          "
        >

          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/15 blur-[110px]" />

          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/10 blur-[110px]" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">

            <div>

              <div
                className="
                  mb-5
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-violet-400/20
                  bg-violet-400/[0.06]
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-violet-300
                "
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />

                AI Recruitment Intelligence
              </div>

              <h2 className="max-w-3xl text-3xl font-black sm:text-4xl lg:text-5xl">

                Find the right talent{" "}

                <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                  faster.
                </span>

              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/40 sm:text-base">
                HireFlow AI brings job management, candidate discovery,
                applications, interviews, offer letters and intelligent
                recruitment workflows together in one premium workspace.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  ✦ AI Matching
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  ◈ Candidate Intelligence
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  ✉ Offer Letters
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/40">
                  ⚡ Faster Hiring
                </span>

              </div>

            </div>

            {/* 3D AI Orb */}

            <div className="relative mx-auto flex h-48 w-48 items-center justify-center">

              {/* Outer glow */}

              <div
                className="
                  absolute
                  inset-0
                  rounded-full
                  bg-cyan-400/5
                  blur-2xl
                  animate-pulse
                "
              />

              {/* Outer ring */}

              <div
                className="
                  absolute
                  inset-0
                  rounded-full
                  border
                  border-cyan-400/20
                  shadow-[0_0_90px_rgba(34,211,238,0.12)]
                  animate-[spin_18s_linear_infinite]
                "
              />

              {/* Second ring */}

              <div
                className="
                  absolute
                  inset-5
                  rounded-full
                  border
                  border-dashed
                  border-violet-400/30
                  animate-[spin_10s_linear_infinite_reverse]
                "
              />

              {/* Third ring */}

              <div
                className="
                  absolute
                  inset-10
                  rounded-full
                  border
                  border-pink-400/20
                  animate-[spin_7s_linear_infinite]
                "
              />

              {/* Core */}

              <div
                className="
                  absolute
                  inset-14
                  rounded-full
                  border
                  border-white/10
                  bg-gradient-to-br
                  from-cyan-400/20
                  via-violet-500/20
                  to-pink-500/20
                  shadow-[inset_0_0_40px_rgba(255,255,255,0.06),0_0_70px_rgba(139,92,246,0.20)]
                  backdrop-blur-xl
                  animate-[float_5s_ease-in-out_infinite]
                "
              />

              <div className="relative text-4xl drop-shadow-[0_0_25px_rgba(34,211,238,0.8)]">
                ✦
              </div>

            </div>

          </div>
        </section>

      </main>

      {/* ========================================================
          FOOTER
      ======================================================== */}

      <footer className="relative z-10 border-t border-white/[0.06] px-5 py-8">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

          <p className="text-xs text-white/25">
            © 2026 HireFlow AI. Intelligent recruitment, reimagined.
          </p>

          <p className="text-xs uppercase tracking-[0.2em] text-white/20">
            Recruiter Intelligence Platform
          </p>

        </div>

      </footer>

    </div>
  );
}

export default RecruiterDashboard;
