import { useNavigate } from "react-router-dom";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* ================= NAVBAR ================= */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-slate-800 bg-slate-950/95 sticky top-0 z-50">

        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="text-2xl font-bold text-blue-400 hover:text-blue-300 transition"
        >
          HireFlow AI
        </button>

        {/* Navigation */}
        <div className="flex items-center gap-4">

          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-slate-300 hover:text-white transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition font-semibold"
          >
            Get Started
          </button>

        </div>
      </nav>


      {/* ================= HERO SECTION ================= */}
      <main>

        <section className="min-h-[80vh] flex items-center justify-center px-6 md:px-12">

          <div className="max-w-5xl text-center">

            {/* Small heading */}
            <p className="text-blue-400 font-semibold tracking-wide text-lg mb-6">
              AI-POWERED RECRUITMENT PLATFORM
            </p>

            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">

              Hire Smarter.
              <br />

              <span className="text-blue-500">
                Build Better Teams.
              </span>

            </h1>

            {/* Description */}
            <p className="max-w-3xl mx-auto text-lg md:text-xl text-slate-400 leading-relaxed mb-10">

              HireFlow AI helps recruiters discover candidates, manage
              recruitment workflows, schedule interviews, and make smarter
              hiring decisions with artificial intelligence.

            </p>

            {/* Hero buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

              <button
                onClick={() => navigate("/register")}
                className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 transition font-semibold text-lg shadow-lg shadow-blue-600/20"
              >
                Get Started
              </button>

              <button
                onClick={() => navigate("/register")}
                className="px-8 py-4 rounded-xl border border-slate-700 hover:border-blue-500 hover:text-blue-400 transition font-semibold text-lg"
              >
                Explore Platform
              </button>

            </div>

          </div>

        </section>


        {/* ================= FEATURES ================= */}
        <section className="px-6 md:px-12 py-24 bg-slate-900/50">

          <div className="max-w-6xl mx-auto">

            <div className="text-center mb-16">

              <p className="text-blue-400 font-semibold mb-3">
                POWERFUL FEATURES
              </p>

              <h2 className="text-4xl md:text-5xl font-bold mb-5">
                Everything You Need to Hire Better
              </h2>

              <p className="text-slate-400 max-w-2xl mx-auto text-lg">
                A complete recruitment platform designed to simplify
                every stage of the hiring process.
              </p>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* Feature 1 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  🤖
                </div>

                <h3 className="text-xl font-bold mb-3">
                  AI Candidate Matching
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Use AI-powered matching to identify candidates whose
                  skills and experience best match your job requirements.
                </p>

              </div>


              {/* Feature 2 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  📄
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Smart Resume Analysis
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Analyze resumes efficiently and extract relevant
                  candidate information for faster screening.
                </p>

              </div>


              {/* Feature 3 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  📅
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Interview Scheduling
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Organize interviews and manage recruitment schedules
                  from one centralized platform.
                </p>

              </div>


              {/* Feature 4 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  📊
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Recruitment Analytics
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Track recruitment performance and gain useful insights
                  into your hiring pipeline.
                </p>

              </div>


              {/* Feature 5 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  👥
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Candidate Management
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Manage candidates, applications, interviews and hiring
                  stages from a single dashboard.
                </p>

              </div>


              {/* Feature 6 */}
              <div className="p-8 rounded-2xl border border-slate-800 bg-slate-950 hover:border-blue-500 transition">

                <div className="text-4xl mb-5">
                  ⚡
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Faster Hiring
                </h3>

                <p className="text-slate-400 leading-relaxed">
                  Automate repetitive recruitment tasks and reduce the
                  time required to find qualified candidates.
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* ================= HOW IT WORKS ================= */}
        <section className="px-6 md:px-12 py-24">

          <div className="max-w-6xl mx-auto">

            <div className="text-center mb-16">

              <p className="text-blue-400 font-semibold mb-3">
                SIMPLE WORKFLOW
              </p>

              <h2 className="text-4xl md:text-5xl font-bold">
                How HireFlow AI Works
              </h2>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

              {/* Step 1 */}
              <div className="text-center">

                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold">
                  1
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Create a Job
                </h3>

                <p className="text-slate-400">
                  Add your job requirements, skills, experience and
                  other important hiring criteria.
                </p>

              </div>


              {/* Step 2 */}
              <div className="text-center">

                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold">
                  2
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Find Candidates
                </h3>

                <p className="text-slate-400">
                  HireFlow AI analyzes candidates and helps identify
                  the best matches for your requirements.
                </p>

              </div>


              {/* Step 3 */}
              <div className="text-center">

                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold">
                  3
                </div>

                <h3 className="text-xl font-bold mb-3">
                  Hire the Best
                </h3>

                <p className="text-slate-400">
                  Schedule interviews, evaluate candidates and make
                  confident hiring decisions.
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* ================= CTA ================= */}
        <section className="px-6 md:px-12 py-24 bg-blue-600">

          <div className="max-w-4xl mx-auto text-center">

            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Hiring?
            </h2>

            <p className="text-blue-100 text-lg mb-10">
              Start building smarter recruitment workflows with
              HireFlow AI.
            </p>

            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 rounded-xl bg-white text-blue-600 hover:bg-slate-100 transition font-bold text-lg"
            >
              Get Started Today
            </button>

          </div>

        </section>

      </main>


      {/* ================= FOOTER ================= */}
      <footer className="px-6 md:px-12 py-10 border-t border-slate-800 bg-slate-950">

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">

          <div>

            <h3 className="text-xl font-bold text-blue-400">
              HireFlow AI
            </h3>

            <p className="text-slate-500 mt-2">
              AI-powered recruitment platform.
            </p>

          </div>


          <div className="flex gap-6 text-slate-400">

            <button
              onClick={() => navigate("/login")}
              className="hover:text-white transition"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/register")}
              className="hover:text-white transition"
            >
              Register
            </button>

          </div>

        </div>


        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-slate-800 text-center text-slate-600 text-sm">

          © 2026 HireFlow AI. All rights reserved.

        </div>

      </footer>

    </div>
  );
}

export default LandingPage;