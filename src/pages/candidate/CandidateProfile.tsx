import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import PremiumPageLayout from "../../components/ui/PremiumPageLayout";
import { supabase } from "../../lib/supabase";

type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  skills: string;
  experience: string;
  education: string;
};

function CandidateProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile>({
    id: "",
    full_name: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    bio: "",
    skills: "",
    experience: "",
    education: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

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

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        setProfile({
          id: user.id,
          full_name:
            data?.full_name ||
            user.user_metadata?.full_name ||
            "",
          email:
            data?.email ||
            user.email ||
            "",
          phone: data?.phone || "",
          location: data?.location || "",
          headline: data?.headline || "",
          bio: data?.bio || "",
          skills: data?.skills || "",
          experience: data?.experience || "",
          education: data?.education || "",
        });
      } catch (err: unknown) {
        console.error("PROFILE ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, [navigate]);

  const handleChange = (
    field: keyof Profile,
    value: string
  ) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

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

      const { error: saveError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            full_name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            headline: profile.headline,
            bio: profile.bio,
            skills: profile.skills,
            experience: profile.experience,
            education: profile.education,
          },
          {
            onConflict: "id",
          }
        );

      if (saveError) {
        throw saveError;
      }

      setSuccess("Your profile has been saved successfully.");
    } catch (err: unknown) {
      console.error("SAVE PROFILE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PremiumPageLayout>
        <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
          <AnimatedBackground />

          <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
            <div className="rounded-3xl border border-white/10 bg-white/[0.045] px-10 py-8 text-center backdrop-blur-2xl">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

              <p className="text-sm text-white/50">
                Loading your profile...
              </p>
            </div>
          </div>
        </div>
      </PremiumPageLayout>
    );
  }

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#050510] text-white">
        <AnimatedBackground />

        {/* HEADER */}

        <header className="relative z-20 border-b border-white/10 bg-black/10 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
            <button
              type="button"
              onClick={() => navigate("/candidate")}
              className="text-2xl font-black tracking-tight"
            >
              HireFlow{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                AI
              </span>
            </button>

            <nav className="hidden items-center gap-7 md:flex">
              <button
                type="button"
                onClick={() => navigate("/candidate")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/candidate/jobs")}
                className="text-sm text-white/50 transition hover:text-white"
              >
                Find Jobs
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/candidate/applications")
                }
                className="text-sm text-white/50 transition hover:text-white"
              >
                Applications
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/candidate/interviews")
                }
                className="text-sm text-white/50 transition hover:text-white"
              >
                Interviews
              </button>
            </nav>
          </div>
        </header>

        {/* MAIN */}

        <main className="relative z-10 mx-auto max-w-5xl px-6 py-12 lg:px-10">
          {/* TITLE */}

          <section className="mb-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              Candidate Profile
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              Build your{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                profile
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 md:text-base">
              Keep your professional information updated so
              recruiters can understand your experience and
              skills.
            </p>
          </section>

          {/* MESSAGES */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
              <p className="font-semibold text-red-300">
                Profile Error
              </p>

              <p className="mt-2 text-sm leading-6 text-red-200/70">
                {error}
              </p>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5">
              <p className="font-semibold text-emerald-300">
                Profile Updated
              </p>

              <p className="mt-2 text-sm text-emerald-200/70">
                {success}
              </p>
            </div>
          )}

          {/* PERSONAL INFORMATION */}

          <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl md:p-9">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-2xl">
                👤
              </div>

              <div>
                <h2 className="text-2xl font-black">
                  Personal Information
                </h2>

                <p className="mt-1 text-sm text-white/30">
                  Basic information about you
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <InputField
                label="Full Name"
                value={profile.full_name}
                placeholder="Your full name"
                onChange={(value) =>
                  handleChange("full_name", value)
                }
              />

              <InputField
                label="Email"
                value={profile.email}
                placeholder="your@email.com"
                type="email"
                onChange={(value) =>
                  handleChange("email", value)
                }
              />

              <InputField
                label="Phone"
                value={profile.phone}
                placeholder="+91 XXXXX XXXXX"
                onChange={(value) =>
                  handleChange("phone", value)
                }
              />

              <InputField
                label="Location"
                value={profile.location}
                placeholder="Chennai, India"
                onChange={(value) =>
                  handleChange("location", value)
                }
              />
            </div>
          </section>

          {/* PROFESSIONAL INFORMATION */}

          <section className="mt-6 rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl md:p-9">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-2xl">
                💼
              </div>

              <div>
                <h2 className="text-2xl font-black">
                  Professional Information
                </h2>

                <p className="mt-1 text-sm text-white/30">
                  Help recruiters understand your profile
                </p>
              </div>
            </div>

            <InputField
              label="Professional Headline"
              value={profile.headline}
              placeholder="Example: Java Developer | React Developer | CSE Student"
              onChange={(value) =>
                handleChange("headline", value)
              }
            />

            <TextAreaField
              label="About You"
              value={profile.bio}
              placeholder="Tell recruiters about yourself, your goals, and what you are looking for..."
              onChange={(value) =>
                handleChange("bio", value)
              }
            />

            <TextAreaField
              label="Skills"
              value={profile.skills}
              placeholder="Java, React, TypeScript, SQL, Git, Spring Boot..."
              onChange={(value) =>
                handleChange("skills", value)
              }
            />
          </section>

          {/* EXPERIENCE + EDUCATION */}

          <section className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-xl">
                  🚀
                </div>

                <h2 className="text-xl font-black">
                  Experience
                </h2>
              </div>

              <textarea
                value={profile.experience}
                onChange={(event) =>
                  handleChange(
                    "experience",
                    event.target.value
                  )
                }
                placeholder="Internships, projects, work experience..."
                rows={7}
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/10 p-4 text-sm leading-6 text-white outline-none placeholder:text-white/20 focus:border-emerald-400/30 focus:ring-2 focus:ring-emerald-400/10"
              />
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-400/10 text-xl">
                  🎓
                </div>

                <h2 className="text-xl font-black">
                  Education
                </h2>
              </div>

              <textarea
                value={profile.education}
                onChange={(event) =>
                  handleChange(
                    "education",
                    event.target.value
                  )
                }
                placeholder="Degree, university, graduation year..."
                rows={7}
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/10 p-4 text-sm leading-6 text-white outline-none placeholder:text-white/20 focus:border-fuchsia-400/30 focus:ring-2 focus:ring-fuchsia-400/10"
              />
            </div>
          </section>

          {/* SAVE */}

          <div className="mt-7">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-6 py-4 text-lg font-black text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-1 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving Profile...
                </span>
              ) : (
                "Save Profile"
              )}
            </button>
          </div>

          {/* BACK */}

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => navigate("/candidate")}
              className="text-sm text-white/35 transition hover:text-cyan-300"
            >
              ← Back to Candidate Dashboard
            </button>
          </div>
        </main>
      </div>
    </PremiumPageLayout>
  );
}

function InputField({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/35">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-2xl border border-white/10 bg-black/10 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/20 transition focus:border-cyan-400/30 focus:bg-white/[0.03] focus:ring-2 focus:ring-cyan-400/10"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mt-5">
      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-white/35">
        {label}
      </label>

      <textarea
        value={value}
        placeholder={placeholder}
        rows={5}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full resize-none rounded-2xl border border-white/10 bg-black/10 px-4 py-3.5 text-sm leading-6 text-white outline-none placeholder:text-white/20 transition focus:border-violet-400/30 focus:bg-white/[0.03] focus:ring-2 focus:ring-violet-400/10"
      />
    </div>
  );
}

function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.12),transparent_35%)]" />

      <div className="absolute -left-32 top-20 h-80 w-80 animate-pulse rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="absolute right-[-120px] top-1/4 h-96 w-96 animate-pulse rounded-full bg-violet-500/10 blur-[110px]" />

      <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 animate-pulse rounded-full bg-fuchsia-500/10 blur-[120px]" />
    </div>
  );
}

export default CandidateProfile;