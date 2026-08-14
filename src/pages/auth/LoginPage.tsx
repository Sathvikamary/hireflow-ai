import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        throw loginError;
      }

      if (!data.user) {
        throw new Error("Login failed. Please try again.");
      }

      const { data: sessionData } = await supabase.auth.getSession();

      if (!sessionData.session) {
        throw new Error("Unable to establish your session. Please try again.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile loading error:", profileError);
      }

      if (profile?.role === "recruiter") {
        navigate("/recruiter", { replace: true });
      } else {
        navigate("/candidate", { replace: true });
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your credentials.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumPageLayout>
      <div className="min-h-screen bg-transparent">

        {/* =====================================================
            TOP NAVIGATION
        ===================================================== */}

        <header className="relative z-20 border-b border-white/[0.08] bg-black/10 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

            <Link
              to="/"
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
                  border-white/15
                  bg-white/[0.08]
                  text-xl
                  shadow-[0_0_30px_rgba(236,72,153,0.18)]
                  backdrop-blur-xl
                  transition
                  duration-300
                  group-hover:scale-105
                  group-hover:border-pink-400/40
                "
              >
                ✦
              </div>

              <div>
                <div className="text-lg font-bold tracking-tight">
                  HireFlow{" "}
                  <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    AI
                  </span>
                </div>

                <div className="text-[9px] uppercase tracking-[0.28em] text-white/35">
                  Intelligent Hiring
                </div>
              </div>
            </Link>

            <Link
              to="/register"
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.05]
                px-4
                py-2.5
                text-sm
                font-medium
                text-white/70
                backdrop-blur-xl
                transition
                hover:border-white/20
                hover:bg-white/[0.1]
                hover:text-white
              "
            >
              Create Account
            </Link>

          </div>
        </header>

        {/* =====================================================
            MAIN LOGIN AREA
        ===================================================== */}

        <main className="relative z-10 flex min-h-[calc(100vh-76px)] items-center justify-center px-6 py-12">

          <div className="grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_480px]">

            {/* =================================================
                LEFT SIDE
            ================================================= */}

            <section className="hidden lg:block">

              <div className="max-w-xl">

                <div
                  className="
                    mb-6
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-pink-400/20
                    bg-pink-400/[0.06]
                    px-4
                    py-2
                    text-xs
                    font-semibold
                    uppercase
                    tracking-[0.2em]
                    text-pink-300
                    backdrop-blur-xl
                  "
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-[0_0_12px_rgba(244,114,182,1)]" />

                  Welcome Back
                </div>

                <h1 className="text-6xl font-black leading-[0.95] tracking-tight">

                  <span className="block text-white">
                    Your hiring
                  </span>

                  <span
                    className="
                      block
                      bg-gradient-to-r
                      from-pink-400
                      via-violet-400
                      to-cyan-400
                      bg-clip-text
                      text-transparent
                    "
                  >
                    intelligence awaits.
                  </span>

                </h1>

                <p className="mt-7 max-w-lg text-lg leading-8 text-white/45">
                  Sign in to continue your journey with HireFlow AI and
                  experience a smarter, faster recruitment workflow.
                </p>

                {/* Feature cards */}

                <div className="mt-10 space-y-4">

                  <div
                    className="
                      group
                      flex
                      items-center
                      gap-4
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.045]
                      p-4
                      backdrop-blur-xl
                      transition
                      duration-300
                      hover:-translate-y-1
                      hover:border-pink-400/20
                      hover:bg-white/[0.07]
                    "
                  >
                    <div
                      className="
                        flex
                        h-12
                        w-12
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-gradient-to-br
                        from-pink-500/20
                        to-violet-500/20
                        text-xl
                      "
                    >
                      ✦
                    </div>

                    <div>
                      <h3 className="font-semibold text-white">
                        AI Resume Analysis
                      </h3>

                      <p className="mt-1 text-sm text-white/40">
                        Discover candidate strengths and skill gaps.
                      </p>
                    </div>
                  </div>

                  <div
                    className="
                      group
                      flex
                      items-center
                      gap-4
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.045]
                      p-4
                      backdrop-blur-xl
                      transition
                      duration-300
                      hover:-translate-y-1
                      hover:border-violet-400/20
                      hover:bg-white/[0.07]
                    "
                  >
                    <div
                      className="
                        flex
                        h-12
                        w-12
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-gradient-to-br
                        from-violet-500/20
                        to-cyan-500/20
                        text-xl
                      "
                    >
                      ◈
                    </div>

                    <div>
                      <h3 className="font-semibold text-white">
                        Intelligent Hiring
                      </h3>

                      <p className="mt-1 text-sm text-white/40">
                        Manage the entire hiring process in one place.
                      </p>
                    </div>
                  </div>

                  <div
                    className="
                      group
                      flex
                      items-center
                      gap-4
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.045]
                      p-4
                      backdrop-blur-xl
                      transition
                      duration-300
                      hover:-translate-y-1
                      hover:border-cyan-400/20
                      hover:bg-white/[0.07]
                    "
                  >
                    <div
                      className="
                        flex
                        h-12
                        w-12
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-gradient-to-br
                        from-cyan-500/20
                        to-pink-500/20
                        text-xl
                      "
                    >
                      ⚡
                    </div>

                    <div>
                      <h3 className="font-semibold text-white">
                        Faster Decisions
                      </h3>

                      <p className="mt-1 text-sm text-white/40">
                        Move from application to offer with confidence.
                      </p>
                    </div>
                  </div>

                </div>

              </div>

            </section>

            {/* =================================================
                LOGIN CARD
            ================================================= */}

            <section>

              <div
                className="
                  relative
                  overflow-hidden
                  rounded-[2rem]
                  border
                  border-white/[0.12]
                  bg-[#0d0a18]/80
                  p-7
                  shadow-[0_30px_100px_rgba(0,0,0,0.45)]
                  backdrop-blur-2xl
                  sm:p-9
                "
              >

                {/* Card glow */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-24
                    -top-24
                    h-64
                    w-64
                    rounded-full
                    bg-pink-500/10
                    blur-[80px]
                  "
                />

                <div
                  className="
                    pointer-events-none
                    absolute
                    -bottom-24
                    -left-24
                    h-64
                    w-64
                    rounded-full
                    bg-cyan-500/10
                    blur-[80px]
                  "
                />

                <div className="relative">

                  {/* Icon */}

                  <div
                    className="
                      mb-6
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-white/10
                      bg-gradient-to-br
                      from-pink-500/20
                      via-violet-500/20
                      to-cyan-400/20
                      text-2xl
                      shadow-[0_0_30px_rgba(168,85,247,0.2)]
                    "
                  >
                    ✦
                  </div>

                  <h2 className="text-3xl font-black">
                    Welcome back
                  </h2>

                  <p className="mt-2 text-sm text-white/40">
                    Sign in to continue to HireFlow AI
                  </p>

                  {/* Error */}

                  {error && (
                    <div
                      className="
                        mt-6
                        rounded-xl
                        border
                        border-red-400/20
                        bg-red-500/10
                        px-4
                        py-3
                        text-sm
                        leading-6
                        text-red-300
                      "
                    >
                      {error}
                    </div>
                  )}

                  {/* Form */}

                  <form
                    onSubmit={handleLogin}
                    className="mt-7 space-y-5"
                  >

                    {/* Email */}

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-white/75"
                      >
                        Email
                      </label>

                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className="
                          w-full
                          rounded-xl
                          border
                          border-white/10
                          bg-white/[0.055]
                          px-4
                          py-3.5
                          text-white
                          outline-none
                          placeholder:text-white/25
                          transition
                          focus:border-pink-400/50
                          focus:bg-white/[0.08]
                          focus:ring-2
                          focus:ring-pink-400/10
                        "
                      />
                    </div>

                    {/* Password */}

                    <div>
                      <div className="mb-2 flex items-center justify-between">

                        <label
                          htmlFor="password"
                          className="block text-sm font-medium text-white/75"
                        >
                          Password
                        </label>

                      </div>

                      <div className="relative">

                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          required
                          className="
                            w-full
                            rounded-xl
                            border
                            border-white/10
                            bg-white/[0.055]
                            px-4
                            py-3.5
                            pr-14
                            text-white
                            outline-none
                            placeholder:text-white/25
                            transition
                            focus:border-violet-400/50
                            focus:bg-white/[0.08]
                            focus:ring-2
                            focus:ring-violet-400/10
                          "
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          className="
                            absolute
                            right-3
                            top-1/2
                            -translate-y-1/2
                            rounded-lg
                            px-2
                            py-1
                            text-xs
                            text-white/35
                            transition
                            hover:bg-white/10
                            hover:text-white
                          "
                          aria-label={
                            showPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>

                      </div>
                    </div>

                    {/* Submit */}

                    <button
                      type="submit"
                      disabled={loading}
                      className="
                        group
                        relative
                        w-full
                        overflow-hidden
                        rounded-xl
                        bg-gradient-to-r
                        from-pink-500
                        via-violet-500
                        to-cyan-400
                        px-5
                        py-4
                        font-bold
                        text-white
                        shadow-[0_0_35px_rgba(168,85,247,0.25)]
                        transition
                        duration-300
                        hover:scale-[1.01]
                        hover:shadow-[0_0_50px_rgba(236,72,153,0.35)]
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >

                      <span className="relative z-10">
                        {loading ? "Signing In..." : "Sign In"}
                      </span>

                      <span
                        className="
                          absolute
                          inset-0
                          -translate-x-full
                          bg-white/20
                          transition
                          duration-700
                          group-hover:translate-x-full
                        "
                      />

                    </button>

                  </form>

                  {/* Register */}

                  <div className="mt-7 text-center text-sm text-white/40">

                    Don't have an account?{" "}

                    <Link
                      to="/register"
                      className="
                        font-semibold
                        text-pink-400
                        transition
                        hover:text-cyan-400
                      "
                    >
                      Create one
                    </Link>

                  </div>

                  {/* Bottom decoration */}

                  <div className="mt-7 flex items-center justify-center gap-2">

                    <span className="h-px w-12 bg-gradient-to-r from-transparent to-pink-400/30" />

                    <span className="text-[9px] uppercase tracking-[0.3em] text-white/20">
                      Secure AI Hiring
                    </span>

                    <span className="h-px w-12 bg-gradient-to-l from-transparent to-cyan-400/30" />

                  </div>

                </div>
              </div>

            </section>

          </div>

        </main>

      </div>
    </PremiumPageLayout>
  );
}

export default LoginPage;