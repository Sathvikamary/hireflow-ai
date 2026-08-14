import { Link } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";

function CandidateDashboard() {
  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#02030a] text-white">

        {/* =========================================================
            ANIMATED BACKGROUND
        ========================================================== */}

        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

          {/* Main gradient atmosphere */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.12),transparent_30%),radial-gradient(circle_at_85%_20%,rgba(168,85,247,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.10),transparent_35%)]" />

          {/* Moving glow */}
          <div className="absolute left-[5%] top-[15%] h-72 w-72 animate-[float_10s_ease-in-out_infinite] rounded-full bg-cyan-500/10 blur-[110px]" />

          <div className="absolute right-[5%] top-[30%] h-80 w-80 animate-[float_13s_ease-in-out_infinite_reverse] rounded-full bg-violet-500/10 blur-[120px]" />

          <div className="absolute bottom-[5%] left-[40%] h-72 w-72 animate-[float_15s_ease-in-out_infinite] rounded-full bg-pink-500/10 blur-[120px]" />

          {/* Grid */}
          <div
            className="
              absolute
              inset-0
              opacity-[0.035]
              [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
              [background-size:60px_60px]
            "
          />

          {/* Floating particles */}
          <div className="absolute left-[8%] top-[20%] h-1.5 w-1.5 animate-[particle_8s_ease-in-out_infinite] rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,1)]" />

          <div className="absolute left-[25%] top-[60%] h-1 w-1 animate-[particle_11s_ease-in-out_infinite] rounded-full bg-violet-300 shadow-[0_0_12px_rgba(139,92,246,1)]" />

          <div className="absolute right-[20%] top-[18%] h-1.5 w-1.5 animate-[particle_9s_ease-in-out_infinite_reverse] rounded-full bg-pink-300 shadow-[0_0_15px_rgba(236,72,153,1)]" />

          <div className="absolute right-[8%] top-[70%] h-1 w-1 animate-[particle_12s_ease-in-out_infinite_reverse] rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,1)]" />

          <div className="absolute left-[50%] top-[35%] h-1 w-1 animate-[particle_10s_ease-in-out_infinite] rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />

        </div>

        {/* =========================================================
            NAVIGATION
        ========================================================== */}

        <header
          className="
            sticky
            top-0
            z-50
            border-b
            border-white/[0.08]
            bg-black/25
            shadow-[0_10px_50px_rgba(0,0,0,0.25)]
            backdrop-blur-2xl
          "
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            {/* Logo */}

            <Link
              to="/candidate"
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
                  from-pink-500/20
                  via-violet-500/20
                  to-cyan-400/20
                  text-xl
                  shadow-[0_0_35px_rgba(168,85,247,0.25)]
                  backdrop-blur-xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-6
                  group-hover:shadow-[0_0_50px_rgba(34,211,238,0.35)]
                "
              >
                <span className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent" />

                <span className="absolute inset-0 animate-[glassShimmer_3s_linear_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                <span className="relative z-10">✦</span>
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

            {/* Navigation */}

            <nav className="flex items-center gap-3 overflow-x-auto md:gap-6">

              <Link
                to="/candidate"
                className="
                  relative
                  whitespace-nowrap
                  text-sm
                  font-semibold
                  text-cyan-300
                  drop-shadow-[0_0_12px_rgba(34,211,238,0.4)]
                "
              >
                Dashboard

                <span className="absolute -bottom-5 left-0 h-[2px] w-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
              </Link>

              <Link
                to="/candidate/jobs"
                className="
                  whitespace-nowrap
                  text-sm
                  text-white/50
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:text-cyan-300
                "
              >
                Find Jobs
              </Link>

              <Link
                to="/candidate/applications"
                className="
                  whitespace-nowrap
                  text-sm
                  text-white/50
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:text-violet-300
                "
              >
                Applications
              </Link>

              <Link
                to="/candidate/saved-jobs"
                className="
                  hidden
                  whitespace-nowrap
                  text-sm
                  text-white/50
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:text-pink-300
                  lg:block
                "
              >
                Saved Jobs
              </Link>

              <Link
                to="/candidate/interviews"
                className="
                  whitespace-nowrap
                  text-sm
                  text-white/50
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:text-cyan-300
                "
              >
                Interviews
              </Link>

              <Link
                to="/candidate/profile"
                className="
                  hidden
                  whitespace-nowrap
                  text-sm
                  text-white/50
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:text-emerald-300
                  md:block
                "
              >
                Profile
              </Link>
            </nav>
          </div>
        </header>

        {/* =========================================================
            MAIN
        ========================================================== */}

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* =======================================================
              HERO
          ======================================================== */}

          <section
            className="
              group
              relative
              mb-12
              overflow-hidden
              rounded-[2.7rem]
              border
              border-white/[0.11]
              bg-white/[0.035]
              p-7
              shadow-[0_40px_120px_rgba(0,0,0,0.45)]
              backdrop-blur-2xl
              transition
              duration-700
              hover:border-white/[0.17]
              hover:shadow-[0_50px_150px_rgba(0,0,0,0.55)]
              sm:p-10
              lg:p-14
            "
          >

            {/* Glass reflection */}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent opacity-70" />

            {/* Animated top reflection */}

            <div
              className="
                pointer-events-none
                absolute
                -left-1/2
                top-0
                h-full
                w-1/2
                -skew-x-12
                animate-[glassSweep_8s_ease-in-out_infinite]
                bg-gradient-to-r
                from-transparent
                via-white/[0.06]
                to-transparent
              "
            />

            {/* Glows */}

            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 animate-pulse rounded-full bg-violet-500/10 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-[100px]" />

            {/* 3D orb */}

            <div
              className="
                pointer-events-none
                absolute
                right-10
                top-10
                hidden
                h-40
                w-40
                rounded-full
                border
                border-cyan-400/20
                bg-gradient-to-br
                from-cyan-400/10
                via-violet-500/10
                to-pink-500/10
                shadow-[inset_0_0_35px_rgba(255,255,255,0.05),0_0_100px_rgba(34,211,238,0.12)]
                backdrop-blur-xl
                lg:block
                animate-[float_6s_ease-in-out_infinite]
              "
            >
              <div className="absolute inset-4 animate-[spin_12s_linear_infinite] rounded-full border border-dashed border-violet-400/30" />

              <div className="absolute inset-8 rounded-full bg-gradient-to-br from-pink-500/20 via-violet-500/20 to-cyan-400/20 shadow-[inset_0_0_30px_rgba(255,255,255,0.08)]" />

              <div className="absolute inset-0 flex items-center justify-center text-4xl drop-shadow-[0_0_25px_rgba(34,211,238,0.8)]">
                ✦
              </div>
            </div>

            <div className="relative z-10 max-w-4xl">

              {/* Badge */}

              <div
                className="
                  mb-6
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
                  shadow-[0_0_30px_rgba(34,211,238,0.08)]
                  backdrop-blur-xl
                "
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.9)]" />

                Candidate Intelligence

                <span className="ml-1 rounded-full border border-cyan-400/20 px-2 py-0.5 text-[8px] text-cyan-200/70">
                  AI
                </span>
              </div>

              {/* Heading */}

              <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl">

                Welcome to your{" "}

                <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(139,92,246,0.2)]">
                  career command center.
                </span>

              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/45 sm:text-lg">
                Discover opportunities, track your applications, manage
                interviews, and accelerate your journey with AI-powered
                recruitment intelligence.
              </p>

              {/* CTA */}

              <div className="mt-8 flex flex-wrap gap-4">

                <Link
                  to="/candidate/jobs"
                  className="
                    group/btn
                    relative
                    inline-flex
                    items-center
                    justify-center
                    overflow-hidden
                    rounded-2xl
                    border
                    border-white/10
                    bg-gradient-to-r
                    from-pink-500
                    via-violet-500
                    to-cyan-400
                    px-7
                    py-4
                    text-sm
                    font-bold
                    text-white
                    shadow-[0_20px_60px_rgba(139,92,246,0.25)]
                    transition
                    duration-500
                    hover:-translate-y-1
                    hover:scale-[1.03]
                    hover:shadow-[0_25px_80px_rgba(34,211,238,0.3)]
                  "
                >
                  <span className="absolute inset-0 bg-white/20 opacity-0 transition group-hover/btn:opacity-100" />

                  <span className="absolute -left-full top-0 h-full w-1/2 skew-x-12 bg-white/20 transition duration-700 group-hover/btn:left-[150%]" />

                  <span className="relative z-10">
                    Explore Jobs →
                  </span>
                </Link>

                <Link
                  to="/candidate/applications"
                  className="
                    group/secondary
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
                    text-white/75
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]
                    backdrop-blur-xl
                    transition
                    duration-500
                    hover:-translate-y-1
                    hover:border-cyan-400/30
                    hover:bg-cyan-400/[0.06]
                    hover:text-cyan-300
                    hover:shadow-[0_15px_50px_rgba(34,211,238,0.08)]
                  "
                >
                  View Applications
                  <span className="ml-2 transition group-hover/secondary:translate-x-1">
                    →
                  </span>
                </Link>

              </div>
            </div>
          </section>

          {/* =======================================================
              STATS
          ======================================================== */}

          <section className="mb-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {/* Applications */}

            <div
              className="
                glass-3d-card
                group
                relative
                overflow-hidden
                rounded-[1.8rem]
                border
                border-white/10
                bg-white/[0.045]
                p-6
                shadow-[0_25px_70px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-3
                hover:rotate-[0.5deg]
                hover:border-cyan-400/30
                hover:shadow-[0_30px_90px_rgba(34,211,238,0.10)]
              "
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-cyan-400/10 blur-3xl transition duration-500 group-hover:bg-cyan-400/25" />

              <div className="relative">

                <div
                  className="
                    mb-5
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-cyan-400/20
                    bg-cyan-400/10
                    text-xl
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]
                    transition
                    duration-500
                    group-hover:scale-110
                    group-hover:rotate-6
                  "
                >
                  📄
                </div>

                <p className="text-sm text-white/40">
                  Applications
                </p>

                <p className="mt-2 text-4xl font-black tracking-tight">
                  3
                </p>

                <p className="mt-2 text-xs text-cyan-300/60">
                  Active applications
                </p>

              </div>
            </div>

            {/* Interviews */}

            <div
              className="
                glass-3d-card
                group
                relative
                overflow-hidden
                rounded-[1.8rem]
                border
                border-white/10
                bg-white/[0.045]
                p-6
                shadow-[0_25px_70px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-3
                hover:-rotate-[0.5deg]
                hover:border-violet-400/30
              "
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-400/10 blur-3xl transition group-hover:bg-violet-400/25" />

              <div className="relative">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:scale-110 group-hover:rotate-6">
                  🎯
                </div>

                <p className="text-sm text-white/40">
                  Interviews
                </p>

                <p className="mt-2 text-4xl font-black">
                  0
                </p>

                <p className="mt-2 text-xs text-violet-300/60">
                  Upcoming interviews
                </p>

              </div>
            </div>

            {/* Assessments */}

            <div
              className="
                glass-3d-card
                group
                relative
                overflow-hidden
                rounded-[1.8rem]
                border
                border-white/10
                bg-white/[0.045]
                p-6
                shadow-[0_25px_70px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-3
                hover:rotate-[0.5deg]
                hover:border-pink-400/30
              "
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-pink-400/10 blur-3xl transition group-hover:bg-pink-400/25" />

              <div className="relative">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-400/10 text-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:scale-110 group-hover:rotate-6">
                  🧠
                </div>

                <p className="text-sm text-white/40">
                  Assessments
                </p>

                <p className="mt-2 text-4xl font-black">
                  0
                </p>

                <p className="mt-2 text-xs text-pink-300/60">
                  Tests completed
                </p>

              </div>
            </div>

            {/* Profile */}

            <div
              className="
                glass-3d-card
                group
                relative
                overflow-hidden
                rounded-[1.8rem]
                border
                border-white/10
                bg-white/[0.045]
                p-6
                shadow-[0_25px_70px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                transition
                duration-500
                hover:-translate-y-3
                hover:-rotate-[0.5deg]
                hover:border-emerald-400/30
              "
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl transition group-hover:bg-emerald-400/25" />

              <div className="relative">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:scale-110 group-hover:rotate-6">
                  ✨
                </div>

                <p className="text-sm text-white/40">
                  Profile
                </p>

                <p className="mt-2 text-4xl font-black">
                  80%
                </p>

                <p className="mt-2 text-xs text-emerald-300/60">
                  Profile completion
                </p>

              </div>
            </div>

          </section>

          {/* =======================================================
              CAREER FLOW
          ======================================================== */}

          <section className="mb-12">

            <div className="mb-6">

              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Your Journey
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Career Flow
              </h2>

              <p className="mt-2 text-sm text-white/40">
                Everything you need to move from discovery to opportunity.
              </p>

            </div>

            <div className="grid gap-5 md:grid-cols-3">

              {/* Find Jobs */}

              <Link
                to="/candidate/jobs"
                className="
                  glass-3d-card
                  group
                  relative
                  overflow-hidden
                  rounded-[2rem]
                  border
                  border-white/10
                  bg-white/[0.04]
                  p-7
                  shadow-[0_25px_80px_rgba(0,0,0,0.22)]
                  backdrop-blur-2xl
                  transition
                  duration-500
                  hover:-translate-y-3
                  hover:border-cyan-400/30
                  hover:shadow-[0_35px_100px_rgba(34,211,238,0.10)]
                "
              >

                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

                <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/10 blur-[70px] transition group-hover:bg-cyan-400/25" />

                <div className="relative">

                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:rotate-6 group-hover:scale-110">
                    🔎
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                    Step 01
                  </p>

                  <h3 className="mt-3 text-2xl font-black">
                    Discover Jobs
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/40">
                    Explore opportunities matched to your skills,
                    experience, and career goals.
                  </p>

                  <div className="mt-6 flex items-center text-sm font-semibold text-cyan-300">
                    Find opportunities
                    <span className="ml-2 transition duration-300 group-hover:translate-x-2">
                      →
                    </span>
                  </div>

                </div>
              </Link>

              {/* Applications */}

              <Link
                to="/candidate/applications"
                className="
                  glass-3d-card
                  group
                  relative
                  overflow-hidden
                  rounded-[2rem]
                  border
                  border-white/10
                  bg-white/[0.04]
                  p-7
                  shadow-[0_25px_80px_rgba(0,0,0,0.22)]
                  backdrop-blur-2xl
                  transition
                  duration-500
                  hover:-translate-y-3
                  hover:border-violet-400/30
                  hover:shadow-[0_35px_100px_rgba(139,92,246,0.10)]
                "
              >

                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

                <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-violet-400/10 blur-[70px] transition group-hover:bg-violet-400/25" />

                <div className="relative">

                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:rotate-6 group-hover:scale-110">
                    📋
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                    Step 02
                  </p>

                  <h3 className="mt-3 text-2xl font-black">
                    Track Applications
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/40">
                    Monitor every application and see exactly where
                    you are in the hiring process.
                  </p>

                  <div className="mt-6 flex items-center text-sm font-semibold text-violet-300">
                    View applications
                    <span className="ml-2 transition duration-300 group-hover:translate-x-2">
                      →
                    </span>
                  </div>

                </div>
              </Link>

              {/* Interviews */}

              <Link
                to="/candidate/interviews"
                className="
                  glass-3d-card
                  group
                  relative
                  overflow-hidden
                  rounded-[2rem]
                  border
                  border-white/10
                  bg-white/[0.04]
                  p-7
                  shadow-[0_25px_80px_rgba(0,0,0,0.22)]
                  backdrop-blur-2xl
                  transition
                  duration-500
                  hover:-translate-y-3
                  hover:border-pink-400/30
                  hover:shadow-[0_35px_100px_rgba(236,72,153,0.10)]
                "
              >

                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent" />

                <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-pink-400/10 blur-[70px] transition group-hover:bg-pink-400/25" />

                <div className="relative">

                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-400/10 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-500 group-hover:rotate-6 group-hover:scale-110">
                    🎥
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">
                    Step 03
                  </p>

                  <h3 className="mt-3 text-2xl font-black">
                    Ace Interviews
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/40">
                    Stay organized with your interview schedule and
                    prepare for the next stage.
                  </p>

                  <div className="mt-6 flex items-center text-sm font-semibold text-pink-300">
                    View interviews
                    <span className="ml-2 transition duration-300 group-hover:translate-x-2">
                      →
                    </span>
                  </div>

                </div>
              </Link>

            </div>
          </section>

          {/* =======================================================
              AI SECTION
          ======================================================== */}

          <section
            className="
              group
              relative
              overflow-hidden
              rounded-[2.7rem]
              border
              border-violet-400/15
              bg-gradient-to-br
              from-violet-500/[0.08]
              via-white/[0.035]
              to-cyan-400/[0.06]
              p-8
              shadow-[0_40px_120px_rgba(0,0,0,0.35)]
              backdrop-blur-2xl
              transition
              duration-700
              hover:border-violet-400/25
              sm:p-10
              lg:p-12
            "
          >

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent" />

            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 animate-pulse rounded-full bg-violet-500/15 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-[100px]" />

            <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">

              <div>

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300 backdrop-blur-xl">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400 shadow-[0_0_15px_rgba(139,92,246,0.8)]" />

                  AI Career Intelligence

                </div>

                <h2 className="max-w-3xl text-3xl font-black sm:text-4xl lg:text-5xl">

                  Your next opportunity could be{" "}

                  <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    one application away.
                  </span>

                </h2>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/40 sm:text-base">
                  HireFlow AI brings your jobs, applications, assessments,
                  interviews, and career progress together in one intelligent
                  workspace.
                </p>

              </div>

              {/* 3D AI ORB */}

              <div className="relative mx-auto flex h-44 w-44 items-center justify-center">

                {/* Outer glow */}

                <div className="absolute inset-0 animate-pulse rounded-full bg-cyan-400/5 blur-2xl" />

                {/* Outer ring */}

                <div className="absolute inset-0 animate-[spin_15s_linear_infinite] rounded-full border border-cyan-400/20 shadow-[0_0_70px_rgba(34,211,238,0.12)]" />

                {/* Dashed ring */}

                <div className="absolute inset-4 animate-[spin_10s_linear_infinite_reverse] rounded-full border border-dashed border-violet-400/30" />

                {/* Inner ring */}

                <div className="absolute inset-8 rounded-full border border-white/10 bg-white/[0.03] shadow-[inset_0_0_35px_rgba(255,255,255,0.06)] backdrop-blur-xl" />

                {/* Core */}

                <div className="absolute inset-12 animate-[float_4s_ease-in-out_infinite] rounded-full bg-gradient-to-br from-pink-500/30 via-violet-500/30 to-cyan-400/30 shadow-[inset_0_0_30px_rgba(255,255,255,0.08),0_0_60px_rgba(139,92,246,0.2)]" />

                <div className="relative z-10 text-4xl drop-shadow-[0_0_25px_rgba(34,211,238,0.9)]">
                  ✦
                </div>

              </div>

            </div>
          </section>

        </main>

        {/* =========================================================
            FOOTER
        ========================================================== */}

        <footer className="relative z-10 border-t border-white/[0.06] px-5 py-8 backdrop-blur-xl">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

            <p className="text-xs text-white/25">
              © 2026 HireFlow AI. Intelligent recruitment, reimagined.
            </p>

            <p className="text-xs uppercase tracking-[0.2em] text-white/20">
              Candidate Intelligence Platform
            </p>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default CandidateDashboard;