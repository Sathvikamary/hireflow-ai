import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

type Profile = {
  id: string;
  role: string | null;
};

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      // =====================================================
      // VALIDATION
      // =====================================================

      const cleanEmail = email.trim().toLowerCase();

      if (!cleanEmail || !password) {
        setError("Please enter your email and password.");
        setLoading(false);
        return;
      }

      // =====================================================
      // SUPABASE LOGIN
      // =====================================================

      const {
        data: loginData,
        error: loginError,
      } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (loginError) {
        throw loginError;
      }

      const user = loginData.user;

      if (!user) {
        throw new Error("Unable to authenticate your account.");
      }

      console.log("=================================");
      console.log("LOGIN SUCCESS");
      console.log("User ID:", user.id);
      console.log("Email:", user.email);
      console.log("=================================");

      // =====================================================
      // GET PROFILE
      // =====================================================

      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .maybeSingle();

      // =====================================================
      // PROFILE QUERY ERROR
      // =====================================================

      if (profileError) {
        console.error("Profile query error:", profileError);

        setError(
          "Your account was authenticated, but we could not determine your account role. Please check your profile."
        );

        await supabase.auth.signOut();

        return;
      }

      // =====================================================
      // PROFILE DOES NOT EXIST
      // =====================================================

      if (!profile) {
        console.error("No profile found for user:", user.id);

        setError(
          "Your account does not have a profile yet. Please contact the administrator."
        );

        await supabase.auth.signOut();

        return;
      }

      // =====================================================
      // GET ROLE
      // =====================================================

      const role = profile.role
        ?.trim()
        .toLowerCase();

      console.log("Profile:", profile);
      console.log("Role:", role);

      // =====================================================
      // RECRUITER
      // =====================================================

      if (
        role === "recruiter" ||
        role === "hr" ||
        role === "admin"
      ) {
        console.log("Redirecting to recruiter dashboard...");

        navigate("/recruiter", {
          replace: true,
        });

        return;
      }

      // =====================================================
      // CANDIDATE
      // =====================================================

      if (
        role === "candidate" ||
        role === "applicant" ||
        !role
      ) {
        console.log("Redirecting to candidate dashboard...");

        navigate("/candidate", {
          replace: true,
        });

        return;
      }

      // =====================================================
      // UNKNOWN ROLE
      // =====================================================

      console.error("Unknown role:", role);

      setError(
        `Unknown account role "${profile.role}". Please contact the administrator.`
      );

      await supabase.auth.signOut();
    } catch (err) {
      console.error("Login error:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to login. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* =====================================================
          BACKGROUND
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
            bg-cyan-500/10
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
            bg-violet-500/10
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
            bg-pink-500/10
            blur-[130px]
          "
        />

      </div>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="
          relative
          z-10
          border-b
          border-white/10
          bg-black/20
          backdrop-blur-xl
        "
      >
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            px-6
            py-5
          "
        >

          <Link
            to="/"
            className="text-xl font-black"
          >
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
          </Link>

          <Link
            to="/register"
            className="
              rounded-xl
              border
              border-white/10
              bg-white/5
              px-4
              py-2
              text-sm
              text-white/70
              transition
              hover:border-cyan-400/30
              hover:text-cyan-300
            "
          >
            Create Account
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
          flex
          min-h-[calc(100vh-81px)]
          items-center
          justify-center
          px-6
          py-12
        "
      >

        <div className="w-full max-w-md">

          {/* =================================================
              LOGIN CARD
          ================================================= */}

          <div
            className="
              rounded-[2rem]
              border
              border-white/10
              bg-white/[0.04]
              p-8
              shadow-[0_30px_100px_rgba(0,0,0,0.35)]
              backdrop-blur-2xl
              sm:p-10
            "
          >

            {/* ICON */}

            <div
              className="
                mx-auto
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-2xl
                border
                border-cyan-400/20
                bg-gradient-to-br
                from-cyan-400/20
                via-violet-500/20
                to-pink-500/20
                text-2xl
                shadow-[0_0_40px_rgba(34,211,238,0.12)]
              "
            >
              ✦
            </div>

            <h1 className="mt-6 text-center text-3xl font-black">
              Welcome back
            </h1>

            <p className="mt-2 text-center text-sm text-white/40">
              Sign in to your HireFlow AI account.
            </p>

            {/* =================================================
                ERROR
            ================================================= */}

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

            {/* =================================================
                FORM
            ================================================= */}

            <form
              onSubmit={handleLogin}
              className="mt-8 space-y-5"
            >

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="
                    mb-2
                    block
                    text-sm
                    font-medium
                    text-white/60
                  "
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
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
                    transition
                    placeholder:text-white/20
                    focus:border-cyan-400/40
                    focus:bg-white/[0.04]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label
                  htmlFor="password"
                  className="
                    mb-2
                    block
                    text-sm
                    font-medium
                    text-white/60
                  "
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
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
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                />

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="
                  w-full
                  rounded-xl
                  bg-gradient-to-r
                  from-cyan-400
                  via-violet-500
                  to-pink-500
                  px-5
                  py-3.5
                  text-sm
                  font-bold
                  text-white
                  shadow-[0_15px_50px_rgba(139,92,246,0.20)]
                  transition
                  hover:-translate-y-0.5
                  hover:shadow-[0_20px_60px_rgba(139,92,246,0.30)]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>

            {/* REGISTER */}

            <p className="mt-7 text-center text-sm text-white/40">

              Don't have an account?{" "}

              <Link
                to="/register"
                className="
                  font-semibold
                  text-cyan-300
                  hover:text-cyan-200
                "
              >
                Create one
              </Link>

            </p>

          </div>

        </div>

      </main>

    </div>
  );
}

export default LoginPage;