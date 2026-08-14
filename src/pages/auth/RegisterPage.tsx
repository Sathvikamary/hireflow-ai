import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // ============================================================
      // CREATE SUPABASE AUTH USER
      // ============================================================

      const {
        data: authData,
        error: signUpError,
      } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            role: "candidate",
          },
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      const user = authData.user;

      if (!user) {
        throw new Error(
          "Registration could not be completed. Please try again."
        );
      }

      // ============================================================
      // CREATE / UPDATE CANDIDATE PROFILE
      //
      // Your profiles table may already have a row created by a
      // database trigger. Upsert prevents duplicate-row problems.
      // ============================================================

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            full_name: trimmedName,
            email: trimmedEmail,
            role: "candidate",
          },
          {
            onConflict: "id",
          }
        );

      if (profileError) {
        console.warn(
          "REGISTER PROFILE WARNING:",
          profileError
        );
      }

      // ============================================================
      // EMAIL CONFIRMATION
      // ============================================================

      if (!authData.session) {
        setSuccess(
          "Account created successfully. Please check your email to verify your account."
        );

        return;
      }

      // ============================================================
      // USER IS ALREADY AUTHENTICATED
      // ============================================================

      setSuccess("Account created successfully.");

      setTimeout(() => {
        navigate("/candidate", {
          replace: true,
        });
      }, 700);
    } catch (err: unknown) {
      console.error("REGISTER ERROR:", err);

      if (err instanceof Error) {
        setError(
          err.message || "Unable to create your account."
        );
      } else {
        setError("Unable to create your account.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent text-white">
      {/* ============================================================
          BACKGROUND GLOW
          ============================================================ */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="
            absolute
            left-1/2
            top-[-15%]
            h-[500px]
            w-[500px]
            -translate-x-1/2
            rounded-full
            bg-cyan-400/[0.08]
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            bottom-[-15%]
            left-[-10%]
            h-[450px]
            w-[450px]
            rounded-full
            bg-violet-500/[0.08]
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            right-[-10%]
            top-[30%]
            h-[350px]
            w-[350px]
            rounded-full
            bg-blue-500/[0.07]
            blur-[110px]
          "
        />
      </div>

      {/* ============================================================
          NAVIGATION
          ============================================================ */}

      <header className="relative z-20 border-b border-white/[0.06] bg-black/10 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link
            to="/"
            className="group flex items-center gap-3"
          >
            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-white/10
                bg-gradient-to-br
                from-pink-500/20
                via-violet-500/20
                to-cyan-400/20
                text-lg
                shadow-[0_0_30px_rgba(139,92,246,0.18)]
                transition
                duration-300
                group-hover:scale-105
              "
            >
              ✦
            </div>

            <div>
              <div className="text-base font-bold tracking-tight sm:text-lg">
                HireFlow{" "}
                <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  AI
                </span>
              </div>

              <div className="hidden text-[8px] uppercase tracking-[0.3em] text-white/30 sm:block">
                Candidate Intelligence
              </div>
            </div>
          </Link>

          <Link
            to="/login"
            className="
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
              px-4
              py-2
              text-sm
              font-semibold
              text-white/70
              transition
              hover:border-cyan-400/30
              hover:bg-white/[0.07]
              hover:text-white
            "
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* ============================================================
          CONTENT
          ============================================================ */}

      <div className="relative z-10 flex min-h-[calc(100vh-73px)] items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-md">

          {/* ========================================================
              BRAND / INTRO
              ======================================================== */}

          <div className="mb-8 text-center">
            <div
              className="
                mx-auto
                mb-5
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                border
                border-cyan-400/20
                bg-cyan-400/[0.07]
                text-2xl
                shadow-[0_0_40px_rgba(34,211,238,0.12)]
              "
            >
              ✨
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Candidate Portal
            </p>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Create your{" "}
              <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                HireFlow
              </span>{" "}
              account
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/40">
              Build your candidate profile and discover opportunities
              matched to your skills.
            </p>
          </div>

          {/* ========================================================
              CARD
              ======================================================== */}

          <div
            className="
              rounded-[2rem]
              border
              border-white/[0.09]
              bg-white/[0.045]
              p-6
              shadow-[0_30px_100px_rgba(0,0,0,0.35)]
              backdrop-blur-2xl
              sm:p-8
            "
          >
            {/* ======================================================
                ERROR
                ====================================================== */}

            {error && (
              <div
                className="
                  mb-6
                  rounded-2xl
                  border
                  border-rose-400/20
                  bg-rose-500/[0.07]
                  p-4
                "
              >
                <div className="flex items-start gap-3">
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-rose-500/10
                      text-sm
                      font-bold
                      text-rose-300
                    "
                  >
                    !
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-rose-300">
                      Registration failed
                    </p>

                    <p className="mt-1 text-xs leading-5 text-rose-200/60">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================
                SUCCESS
                ====================================================== */}

            {success && (
              <div
                className="
                  mb-6
                  rounded-2xl
                  border
                  border-emerald-400/20
                  bg-emerald-500/[0.07]
                  p-4
                "
              >
                <div className="flex items-start gap-3">
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-emerald-500/10
                      text-sm
                      font-bold
                      text-emerald-300
                    "
                  >
                    ✓
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-emerald-300">
                      Account created
                    </p>

                    <p className="mt-1 text-xs leading-5 text-emerald-200/60">
                      {success}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================
                FORM
                ====================================================== */}

            <form
              onSubmit={handleRegister}
              className="space-y-5"
            >
              {/* FULL NAME */}

              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50"
                >
                  Full Name
                </label>

                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(event.target.value)
                  }
                  placeholder="Enter your full name"
                  autoComplete="name"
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
                    placeholder:text-white/20
                    transition
                    focus:border-cyan-400/40
                    focus:bg-white/[0.05]
                    focus:ring-2
                    focus:ring-cyan-400/10
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />
              </div>

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="you@example.com"
                  autoComplete="email"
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
                    placeholder:text-white/20
                    transition
                    focus:border-cyan-400/40
                    focus:bg-white/[0.05]
                    focus:ring-2
                    focus:ring-cyan-400/10
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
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
                    placeholder:text-white/20
                    transition
                    focus:border-cyan-400/40
                    focus:bg-white/[0.05]
                    focus:ring-2
                    focus:ring-cyan-400/10
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/50"
                >
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Enter your password again"
                  autoComplete="new-password"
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
                    placeholder:text-white/20
                    transition
                    focus:border-cyan-400/40
                    focus:bg-white/[0.05]
                    focus:ring-2
                    focus:ring-cyan-400/10
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />
              </div>

              {/* ROLE */}

              <div
                className="
                  rounded-xl
                  border
                  border-cyan-400/10
                  bg-cyan-400/[0.035]
                  p-4
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-lg
                      bg-cyan-400/10
                      text-cyan-300
                    "
                  >
                    👤
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white/80">
                      Candidate Account
                    </p>

                    <p className="mt-0.5 text-xs text-white/35">
                      You'll be registered as a candidate.
                    </p>
                  </div>
                </div>
              </div>

              {/* SUBMIT */}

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
                  py-3.5
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_40px_rgba(139,92,246,0.2)]
                  transition
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-[0_20px_50px_rgba(139,92,246,0.3)]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  disabled:hover:translate-y-0
                "
              >
                <span className="relative z-10">
                  {loading
                    ? "Creating Account..."
                    : "Create Candidate Account →"}
                </span>

                <span
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    -translate-x-full
                    bg-white/10
                    transition
                    duration-700
                    group-hover:translate-x-full
                  "
                />
              </button>
            </form>

            {/* ======================================================
                LOGIN LINK
                ====================================================== */}

            <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">
              <p className="text-sm text-white/35">
                Already have an account?
              </p>

              <Link
                to="/login"
                className="
                  mt-2
                  inline-block
                  text-sm
                  font-semibold
                  text-cyan-300
                  transition
                  hover:text-cyan-200
                "
              >
                Sign in to HireFlow AI →
              </Link>
            </div>
          </div>

          {/* ========================================================
              FOOTER
              ======================================================== */}

          <p className="mt-6 text-center text-[11px] leading-5 text-white/20">
            By creating an account, you agree to use HireFlow AI
            responsibly and provide accurate candidate information.
          </p>
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;