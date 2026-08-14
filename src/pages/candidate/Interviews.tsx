import { Link } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";

function Interviews() {
  return (
    <PremiumPageLayout>
      <div className="min-h-screen text-white">

        {/* NAVIGATION */}
        <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/30 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            <Link
              to="/candidate"
              className="group flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-pink-500/20 via-violet-500/20 to-cyan-400/20 text-xl shadow-[0_0_35px_rgba(168,85,247,0.25)] backdrop-blur-xl transition duration-300 group-hover:scale-105">
                ✦
              </div>

              <div className="hidden sm:block">
                <div className="text-lg font-bold">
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
                className="whitespace-nowrap text-sm text-white/50 transition hover:text-white"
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
                className="whitespace-nowrap text-sm font-semibold text-cyan-300"
              >
                Interviews
              </Link>

              <Link
                to="/candidate/profile"
                className="hidden whitespace-nowrap text-sm text-white/50 transition hover:text-white md:block"
              >
                Profile
              </Link>

            </nav>
          </div>
        </header>

        {/* MAIN */}
        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* HERO */}
          <section className="relative mb-10 overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-8 shadow-[0_35px_100px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:p-10 lg:p-14">

            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-500/10 blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-[100px]" />

            <div className="relative z-10">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">

                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.8)]" />

                Interview Center

              </div>

              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">

                Your{" "}
                <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  interviews.
                </span>

              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-white/40 sm:text-lg">
                View upcoming interviews, manage your schedule, and prepare
                for your next opportunity.
              </p>

            </div>
          </section>

          {/* UPCOMING INTERVIEWS */}

          <section>

            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                Schedule
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Upcoming Interviews
              </h2>

              <p className="mt-2 text-sm text-white/40">
                Your scheduled interviews will appear here.
              </p>
            </div>

            {/* EMPTY STATE */}

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-10 text-center shadow-[0_30px_90px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:p-14">

              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-[80px]" />

              <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-[80px]" />

              <div className="relative">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-pink-500/10 to-cyan-400/10 text-4xl shadow-[0_0_50px_rgba(139,92,246,0.12)]">
                  🎥
                </div>

                <h3 className="mt-6 text-2xl font-black">
                  No upcoming interviews
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                  You don't have any scheduled interviews yet. Keep applying
                  to opportunities and your interviews will appear here.
                </p>

                <Link
                  to="/candidate/jobs"
                  className="mt-7 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_35px_rgba(139,92,246,0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_50px_rgba(34,211,238,0.25)]"
                >
                  Explore Jobs →
                </Link>

              </div>

            </div>

          </section>

        </main>

        {/* FOOTER */}

        <footer className="border-t border-white/[0.06] px-5 py-8">

          <div className="mx-auto max-w-7xl text-center">

            <p className="text-xs text-white/25">
              © 2026 HireFlow AI. Intelligent recruitment, reimagined.
            </p>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default Interviews;