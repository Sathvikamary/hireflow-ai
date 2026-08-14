import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

interface ProfileData {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  phone: string | null;
  location: string | null;
  education: string | null;
  experience: string | null;
  resume_url: string | null;
  profile_completion: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface FormData {
  full_name: string;
  phone: string;
  location: string;
  education: string;
  experience: string;
  resume_url: string;
}

function Profile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);

  const [formData, setFormData] = useState<FormData>({
    full_name: "",
    phone: "",
    location: "",
    education: "",
    experience: "",
    resume_url: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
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
        setError("Your session has expired. Please log in again.");
        return;
      }

      let { data, error: profileError } = await supabase
        .from("profiles")
        .select(
          `
            id,
            full_name,
            email,
            role,
            phone,
            location,
            education,
            experience,
            resume_url,
            profile_completion,
            created_at,
            updated_at
          `
        )
        .eq("id", user.id)
        .maybeSingle();

      if (!data && !profileError && user.email) {
        const emailResult = await supabase
          .from("profiles")
          .select(
            `
              id,
              full_name,
              email,
              role,
              phone,
              location,
              education,
              experience,
              resume_url,
              profile_completion,
              created_at,
              updated_at
            `
          )
          .eq("email", user.email)
          .maybeSingle();

        data = emailResult.data;
        profileError = emailResult.error;
      }

      if (profileError) {
        throw profileError;
      }

      if (!data) {
        const newProfile: ProfileData = {
          id: user.id,
          full_name: user.user_metadata?.full_name || "",
          email: user.email || "",
          role: "candidate",
          phone: "",
          location: "",
          education: "",
          experience: "",
          resume_url: "",
          profile_completion: 0,
        };

        setProfile(newProfile);

        setFormData({
          full_name: newProfile.full_name || "",
          phone: "",
          location: "",
          education: "",
          experience: "",
          resume_url: "",
        });

        return;
      }

      setProfile(data);

      setFormData({
        full_name: data.full_name || "",
        phone: data.phone || "",
        location: data.location || "",
        education: data.education || "",
        experience: data.experience || "",
        resume_url: data.resume_url || "",
      });
    } catch (err: unknown) {
      console.error("LOAD PROFILE ERROR:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Could not load your candidate profile.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const calculateCompletion = useMemo(() => {
    const fields = [
      formData.full_name,
      formData.phone,
      formData.location,
      formData.education,
      formData.experience,
      formData.resume_url,
    ];

    const completed = fields.filter(
      (field) => field.trim().length > 0
    ).length;

    return Math.round((completed / fields.length) * 100);
  }, [formData]);

  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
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
        setError("Your session has expired. Please log in again.");
        return;
      }

      const completion = calculateCompletion;

      const payload = {
        id: user.id,
        full_name: formData.full_name.trim(),
        email: user.email || profile?.email || "",
        role: profile?.role || "candidate",
        phone: formData.phone.trim() || null,
        location: formData.location.trim() || null,
        education: formData.education.trim() || null,
        experience: formData.experience.trim() || null,
        resume_url: formData.resume_url.trim() || null,
        profile_completion: completion,
        updated_at: new Date().toISOString(),
      };

      const { data, error: saveError } = await supabase
        .from("profiles")
        .upsert(payload, {
          onConflict: "id",
        })
        .select()
        .single();

      if (saveError) {
        throw saveError;
      }

      setProfile(data);
      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err: unknown) {
      console.error("SAVE PROFILE ERROR:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Could not save your profile.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!profile) return;

    setFormData({
      full_name: profile.full_name || "",
      phone: profile.phone || "",
      location: profile.location || "",
      education: profile.education || "",
      experience: profile.experience || "",
      resume_url: profile.resume_url || "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const initials = useMemo(() => {
    const name = profile?.full_name?.trim();

    if (!name) return "HF";

    const parts = name.split(/\s+/);

    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile?.full_name]);

  if (loading) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#03030b] text-white">
        <AnimatedBackground />

        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <div className="profile-3d-card rounded-3xl border border-white/10 bg-white/[0.06] px-10 py-9 text-center backdrop-blur-2xl">
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

            <p className="text-sm text-white/50">
              Loading your profile...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#03030b] text-white">
      <AnimatedBackground />

      <div className="pointer-events-none fixed inset-0 z-[1] opacity-[0.045]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "70px 70px",
          }}
        />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
        {/* HEADER */}

        <section className="mb-9 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.08] px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300 shadow-lg shadow-cyan-500/5 backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
              Candidate Portal
            </div>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              My{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Profile
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 md:text-base">
              Build a stronger professional identity and give recruiters
              everything they need to discover your potential.
            </p>
          </div>

          <div className="flex gap-3">
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="profile-button-3d rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-white/70 backdrop-blur-xl hover:bg-white/[0.09] hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="profile-button-3d rounded-2xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-black text-white shadow-xl shadow-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setSuccess("");
                  setError("");
                }}
                className="profile-button-3d rounded-2xl bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-violet-500/20"
              >
                ✦ Edit Profile
              </button>
            )}
          </div>
        </section>

        {/* MESSAGES */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/[0.08] px-5 py-4 text-sm text-red-300 shadow-lg backdrop-blur-xl">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] px-5 py-4 text-sm text-emerald-300 shadow-lg backdrop-blur-xl">
            ✓ {success}
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-[350px_1fr]">
          {/* LEFT PROFILE CARD */}

          <section className="profile-3d-card group relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-2xl">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-[80px]" />

            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-fuchsia-500/10 blur-[80px]" />

            <div className="relative">
              {/* AVATAR */}

              <div className="avatar-3d mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 via-violet-500 to-fuchsia-500 p-[2px]">
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#080812] text-4xl font-black">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/10 via-transparent to-fuchsia-500/10" />

                  <span className="relative">{initials}</span>
                </div>
              </div>

              <div className="mt-6 text-center">
                <h2 className="text-2xl font-black">
                  {profile?.full_name || "Your Name"}
                </h2>

                <div className="mt-2 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                  {profile?.role || "Candidate"}
                </div>

                <p className="mt-4 break-all text-xs leading-5 text-white/35">
                  {profile?.email || "Email not available"}
                </p>

                {profile?.location && (
                  <p className="mt-3 text-sm text-white/50">
                    📍 {profile.location}
                  </p>
                )}
              </div>

              {/* COMPLETION */}

              <div className="profile-inner-card mt-8 rounded-2xl border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">
                      Profile strength
                    </p>

                    <p className="mt-1 text-xs text-white/35">
                      Complete your profile to stand out.
                    </p>
                  </div>

                  <span className="text-2xl font-black text-cyan-300">
                    {calculateCompletion}%
                  </span>
                </div>

                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 shadow-[0_0_15px_rgba(139,92,246,0.6)] transition-all duration-700"
                    style={{
                      width: `${calculateCompletion}%`,
                    }}
                  />
                </div>

                <div className="mt-4 flex justify-between text-[11px] text-white/30">
                  <span>Profile</span>

                  <span>
                    {calculateCompletion >= 80
                      ? "Excellent"
                      : calculateCompletion >= 50
                      ? "Good"
                      : "Needs attention"}
                  </span>
                </div>
              </div>

              {/* STATS */}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <MiniStat
                  value={profile?.experience ? "✓" : "—"}
                  label="Experience"
                />

                <MiniStat
                  value={profile?.resume_url ? "✓" : "—"}
                  label="Resume"
                />
              </div>
            </div>
          </section>

          {/* RIGHT SIDE */}

          <div className="space-y-7">
            {/* PERSONAL INFORMATION */}

            <section className="profile-3d-card rounded-[30px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
              <SectionHeading
                eyebrow="Identity"
                title="Personal Information"
                description="Keep your contact details up to date."
                icon="◈"
                iconClass="bg-cyan-400/10 text-cyan-300"
              />

              <div className="grid gap-5 md:grid-cols-2">
                <ProfileField
                  label="Full Name"
                  value={formData.full_name}
                  editing={editing}
                  placeholder="Your full name"
                  onChange={(value) =>
                    handleChange("full_name", value)
                  }
                />

                <ProfileField
                  label="Email"
                  value={profile?.email || ""}
                  editing={false}
                  placeholder="Your email"
                  onChange={() => {}}
                  disabled
                />

                <ProfileField
                  label="Phone"
                  value={formData.phone}
                  editing={editing}
                  placeholder="+91 XXXXX XXXXX"
                  onChange={(value) =>
                    handleChange("phone", value)
                  }
                />

                <ProfileField
                  label="Location"
                  value={formData.location}
                  editing={editing}
                  placeholder="Chennai, India"
                  onChange={(value) =>
                    handleChange("location", value)
                  }
                />
              </div>
            </section>

            {/* EDUCATION */}

            <section className="profile-3d-card rounded-[30px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
              <SectionHeading
                eyebrow="Background"
                title="Education"
                description="Show recruiters your academic background."
                icon="🎓"
                iconClass="bg-violet-500/10 text-violet-300"
              />

              {editing ? (
                <textarea
                  value={formData.education}
                  onChange={(e) =>
                    handleChange("education", e.target.value)
                  }
                  rows={5}
                  placeholder="Example: B.Tech Computer Science Engineering..."
                  className="profile-input w-full resize-none rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-sm text-white outline-none placeholder:text-white/20"
                />
              ) : (
                <DisplayBox
                  value={profile?.education}
                  empty="No education information added yet."
                />
              )}
            </section>

            {/* EXPERIENCE */}

            <section className="profile-3d-card rounded-[30px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
              <SectionHeading
                eyebrow="Career"
                title="Experience"
                description="Highlight internships, projects and achievements."
                icon="💼"
                iconClass="bg-emerald-500/10 text-emerald-300"
              />

              {editing ? (
                <textarea
                  value={formData.experience}
                  onChange={(e) =>
                    handleChange("experience", e.target.value)
                  }
                  rows={6}
                  placeholder="Describe your internships, projects, work experience and achievements..."
                  className="profile-input w-full resize-none rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-sm text-white outline-none placeholder:text-white/20"
                />
              ) : (
                <DisplayBox
                  value={profile?.experience}
                  empty="No experience information added yet."
                />
              )}
            </section>

            {/* RESUME */}

            <section className="profile-3d-card rounded-[30px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl backdrop-blur-2xl md:p-8">
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <SectionHeading
                  eyebrow="Documents"
                  title="Resume"
                  description="Add your resume so recruiters can review your profile."
                  icon="📄"
                  iconClass="bg-orange-500/10 text-orange-300"
                />

                {profile?.resume_url ? (
                  <a
                    href={profile.resume_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="profile-button-3d rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 text-center text-sm font-bold text-cyan-300"
                  >
                    View Resume →
                  </a>
                ) : (
                  <span className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-center text-sm text-white/30">
                    No resume uploaded
                  </span>
                )}
              </div>

              {editing && (
                <div className="mt-7">
                  <label className="mb-2 block text-sm font-medium text-white/50">
                    Resume URL
                  </label>

                  <input
                    type="url"
                    value={formData.resume_url}
                    onChange={(e) =>
                      handleChange("resume_url", e.target.value)
                    }
                    placeholder="https://your-resume-link.com"
                    className="profile-input w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-sm text-white outline-none placeholder:text-white/20"
                  />
                </div>
              )}
            </section>
          </div>
        </div>

        {/* FOOTER CALLOUT */}

        <div className="profile-3d-card mt-8 rounded-[30px] border border-white/10 bg-gradient-to-r from-cyan-500/[0.06] via-violet-500/[0.06] to-fuchsia-500/[0.06] p-7 text-center backdrop-blur-2xl">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-xl shadow-xl">
            ✨
          </div>

          <p className="text-sm font-bold text-white/75">
            A complete profile gets more attention from recruiters.
          </p>

          <p className="mt-2 text-xs text-white/30">
            Keep your education, experience and resume updated for the best
            matching results.
          </p>
        </div>
      </main>

      <style>{`
        .profile-3d-card {
          transform: perspective(1200px) translateZ(0);
          transition:
            transform 400ms ease,
            border-color 400ms ease,
            box-shadow 400ms ease,
            background 400ms ease;
          will-change: transform;
        }

        .profile-3d-card:hover {
          transform:
            perspective(1200px)
            translateY(-6px)
            rotateX(1deg)
            rotateY(-1deg)
            translateZ(12px);
          border-color: rgba(255,255,255,0.16);
          box-shadow:
            0 30px 80px rgba(0,0,0,0.35),
            0 0 40px rgba(139,92,246,0.06);
        }

        .profile-inner-card {
          transition:
            transform 300ms ease,
            border-color 300ms ease,
            background 300ms ease;
        }

        .profile-inner-card:hover {
          transform: translateY(-3px) translateZ(8px);
          border-color: rgba(34,211,238,0.18);
          background: rgba(255,255,255,0.035);
        }

        .avatar-3d {
          transform:
            perspective(800px)
            rotateX(4deg)
            rotateY(-5deg);
          box-shadow:
            0 20px 50px rgba(139,92,246,0.22),
            0 0 35px rgba(34,211,238,0.08);
          transition:
            transform 450ms ease,
            box-shadow 450ms ease;
        }

        .avatar-3d:hover {
          transform:
            perspective(800px)
            rotateX(-4deg)
            rotateY(7deg)
            translateY(-5px)
            scale(1.04);
          box-shadow:
            0 30px 70px rgba(139,92,246,0.3),
            0 0 45px rgba(34,211,238,0.14);
        }

        .profile-button-3d {
          transform: translateZ(0);
          transition:
            transform 250ms ease,
            box-shadow 250ms ease,
            filter 250ms ease;
        }

        .profile-button-3d:hover {
          transform:
            translateY(-3px)
            scale(1.02);
          filter: brightness(1.08);
          box-shadow:
            0 15px 35px rgba(0,0,0,0.28);
        }

        .profile-button-3d:active {
          transform:
            translateY(1px)
            scale(0.98);
        }

        .profile-input {
          transition:
            border-color 250ms ease,
            box-shadow 250ms ease,
            transform 250ms ease,
            background 250ms ease;
        }

        .profile-input:focus {
          transform: translateY(-2px);
          border-color: rgba(34,211,238,0.45);
          background: rgba(0,0,0,0.28);
          box-shadow:
            0 12px 30px rgba(0,0,0,0.18),
            0 0 25px rgba(34,211,238,0.05);
        }

        @keyframes floatOne {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }

          50% {
            transform: translate3d(70px, -45px, 0) scale(1.08);
          }
        }

        @keyframes floatTwo {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }

          50% {
            transform: translate3d(-80px, 55px, 0) scale(1.12);
          }
        }

        @keyframes floatThree {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }

          50% {
            transform: translate3d(40px, 75px, 0);
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.25;
            transform: scale(1);
          }

          50% {
            opacity: 0.8;
            transform: scale(1.35);
          }
        }

        .profile-orb-one {
          animation: floatOne 12s ease-in-out infinite;
        }

        .profile-orb-two {
          animation: floatTwo 15s ease-in-out infinite;
        }

        .profile-orb-three {
          animation: floatThree 18s ease-in-out infinite;
        }

        .profile-glow {
          animation: pulseGlow 5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-orb-one,
          .profile-orb-two,
          .profile-orb-three,
          .profile-glow {
            animation: none;
          }

          .profile-3d-card,
          .profile-button-3d,
          .avatar-3d,
          .profile-input {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}

function MiniStat({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="profile-inner-card rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-2xl font-black text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-white/40">
        {label}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  icon,
  iconClass,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  iconClass: string;
}) {
  return (
    <div className="mb-7 flex items-center gap-4">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 text-xl shadow-lg ${iconClass}`}
      >
        {icon}
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/35">
          {eyebrow}
        </p>

        <h2 className="mt-1 text-2xl font-black">
          {title}
        </h2>

        <p className="mt-1 text-sm text-white/35">
          {description}
        </p>
      </div>
    </div>
  );
}

function DisplayBox({
  value,
  empty,
}: {
  value: string | null | undefined;
  empty: string;
}) {
  return (
    <div className="profile-inner-card rounded-2xl border border-white/10 bg-black/20 p-5">
      {value ? (
        <p className="whitespace-pre-wrap text-sm leading-7 text-white/70">
          {value}
        </p>
      ) : (
        <p className="text-sm text-white/30">
          {empty}
        </p>
      )}
    </div>
  );
}

const ProfileField = ({
  label,
  value,
  editing,
  placeholder,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  editing: boolean;
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-white/45">
        {label}
      </label>

      {editing && !disabled ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="profile-input w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-3.5 text-sm text-white outline-none placeholder:text-white/20"
        />
      ) : (
        <div className="profile-inner-card min-h-[52px] rounded-2xl border border-white/10 bg-black/20 px-5 py-3.5 text-sm text-white/70">
          {value || (
            <span className="text-white/25">
              {placeholder}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

const AnimatedBackground = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_90%,rgba(236,72,153,0.12),transparent_35%)]" />

      <div className="profile-orb-one absolute -left-32 top-20 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="profile-orb-two absolute right-[-120px] top-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-[110px]" />

      <div className="profile-orb-three absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[120px]" />

      <div className="profile-glow absolute left-[12%] top-[20%] h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.9)]" />

      <div className="profile-glow absolute left-[72%] top-[15%] h-1 w-1 rounded-full bg-violet-300 shadow-[0_0_20px_rgba(167,139,250,0.9)]" />

      <div className="profile-glow absolute left-[85%] top-[55%] h-1.5 w-1.5 rounded-full bg-pink-300 shadow-[0_0_20px_rgba(244,114,182,0.9)]" />

      <div className="profile-glow absolute left-[25%] top-[75%] h-1 w-1 rounded-full bg-blue-300 shadow-[0_0_20px_rgba(96,165,250,0.9)]" />

      <div className="absolute left-[45%] top-[10%] h-2 w-2 animate-pulse rounded-full bg-emerald-300 shadow-[0_0_25px_rgba(52,211,153,0.8)]" />

      <div className="absolute left-[60%] top-[75%] h-1.5 w-1.5 animate-pulse rounded-full bg-orange-300 shadow-[0_0_25px_rgba(251,146,60,0.8)]" />
    </div>
  );
};

export default Profile;