/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type SettingsData = {
  jobAlerts: boolean;
  applicationUpdates: boolean;
  interviewReminders: boolean;
  preferredJobType: string;
  preferredLocation: string;
  preferredExperience: string;
};

const defaultSettings: SettingsData = {
  jobAlerts: true,
  applicationUpdates: true,
  interviewReminders: true,
  preferredJobType: "Any",
  preferredLocation: "",
  preferredExperience: "Any",
};

type ToggleProps = {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
};

function Toggle({
  title,
  description,
  checked,
  onChange,
}: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-5 py-4">
      <div className="flex-1">
        <h3 className="font-medium text-slate-200">
          {title}
        </h3>

        <p className="text-sm text-slate-500 mt-1">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        aria-pressed={checked}
        aria-label={`${title} ${
          checked ? "enabled" : "disabled"
        }`}
        className={`relative flex-shrink-0 w-12 h-7 rounded-full transition ${
          checked
            ? "bg-blue-600"
            : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
            checked
              ? "translate-x-6"
              : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("candidate");

  const [settings, setSettings] =
    useState<SettingsData>(defaultSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] =
    useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  // ============================================================
  // LOAD SETTINGS
  // ============================================================

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      // Get logged-in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        navigate("/login");
        return;
      }

      // --------------------------------------------------------
      // ACCOUNT EMAIL
      // --------------------------------------------------------

      setEmail(user.email ?? "");

      // --------------------------------------------------------
      // GET PROFILE ROLE
      // --------------------------------------------------------

      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error(
          "Error loading profile role:",
          profileError
        );
      }

      if (profile?.role) {
        setRole(profile.role);
      }

      // --------------------------------------------------------
      // LOAD SETTINGS
      //
      // We are using the existing Supabase Auth user metadata
      // for these preferences. No new database table is needed.
      // --------------------------------------------------------

      const metadata = user.user_metadata ?? {};

      setSettings({
        jobAlerts:
          typeof metadata.jobAlerts === "boolean"
            ? metadata.jobAlerts
            : true,

        applicationUpdates:
          typeof metadata.applicationUpdates ===
          "boolean"
            ? metadata.applicationUpdates
            : true,

        interviewReminders:
          typeof metadata.interviewReminders ===
          "boolean"
            ? metadata.interviewReminders
            : true,

        preferredJobType:
          typeof metadata.preferredJobType === "string"
            ? metadata.preferredJobType
            : "Any",

        preferredLocation:
          typeof metadata.preferredLocation === "string"
            ? metadata.preferredLocation
            : "",

        preferredExperience:
          typeof metadata.preferredExperience ===
          "string"
            ? metadata.preferredExperience
            : "Any",
      });
    } catch (err) {
      console.error(
        "Error loading settings:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load settings."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // ============================================================
  // LOAD SETTINGS WHEN PAGE OPENS
  // ============================================================

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // ============================================================
  // UPDATE SETTING
  // ============================================================

  function updateSetting<K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
    setError("");
  }

  // ============================================================
  // SAVE SETTINGS
  // ============================================================

  async function savePreferences() {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        navigate("/login");
        return;
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          data: {
            jobAlerts: settings.jobAlerts,
            applicationUpdates:
              settings.applicationUpdates,
            interviewReminders:
              settings.interviewReminders,
            preferredJobType:
              settings.preferredJobType,
            preferredLocation:
              settings.preferredLocation,
            preferredExperience:
              settings.preferredExperience,
          },
        });

      if (updateError) {
        throw updateError;
      }

      setMessage(
        "Preferences saved successfully."
      );
    } catch (err) {
      console.error(
        "Error saving preferences:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  // ============================================================
  // CHANGE PASSWORD
  // ============================================================

  async function changePassword() {
    try {
      setMessage("");
      setError("");

      if (!newPassword.trim()) {
        setError(
          "Please enter a new password."
        );
        return;
      }

      if (newPassword.length < 6) {
        setError(
          "Password must be at least 6 characters."
        );
        return;
      }

      if (!confirmPassword.trim()) {
        setError(
          "Please confirm your new password."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        setError(
          "The passwords do not match."
        );
        return;
      }

      setChangingPassword(true);

      const { error: passwordError } =
        await supabase.auth.updateUser({
          password: newPassword,
        });

      if (passwordError) {
        throw passwordError;
      }

      setNewPassword("");
      setConfirmPassword("");

      setMessage(
        "Password changed successfully."
      );
    } catch (err) {
      console.error(
        "Error changing password:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  // ============================================================
  // SIGN OUT
  // ============================================================

  async function signOut() {
    try {
      setError("");
      setMessage("");

      const { error: signOutError } =
        await supabase.auth.signOut();

      if (signOutError) {
        throw signOutError;
      }

      navigate("/login");
    } catch (err) {
      console.error(
        "Error signing out:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign out."
      );
    }
  }

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-slate-400">
            Loading settings...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // MAIN PAGE
  // ============================================================

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">
      <div className="max-w-5xl mx-auto">

        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="mb-8">
          <p className="text-blue-400 text-sm font-medium mb-2">
            Candidate Settings
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            Settings
          </h1>

          <p className="text-slate-400 mt-2">
            Manage your account, notifications,
            job preferences, and security.
          </p>
        </div>

        {/* ======================================================
            SUCCESS MESSAGE
        ====================================================== */}

        {message && (
          <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-300">
            {message}
          </div>
        )}

        {/* ======================================================
            ERROR MESSAGE
        ====================================================== */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
            {error}
          </div>
        )}

        {/* ======================================================
            ACCOUNT
        ====================================================== */}

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">

          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              Account
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Your HireFlow AI account information.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Email */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>

              <div className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300">
                {email || "Not available"}
              </div>
            </div>

            {/* Role */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Account Role
              </label>

              <div className="px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 capitalize">
                {role || "candidate"}
              </div>
            </div>

          </div>
        </section>

        {/* ======================================================
            NOTIFICATIONS
        ====================================================== */}

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">

          <div className="mb-5">
            <h2 className="text-xl font-semibold">
              Notification Preferences
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Choose which notifications you want
              to receive.
            </p>
          </div>

          <div className="divide-y divide-slate-800">

            <Toggle
              title="Job Alerts"
              description="Receive notifications about jobs that match your preferences."
              checked={settings.jobAlerts}
              onChange={(value) =>
                updateSetting(
                  "jobAlerts",
                  value
                )
              }
            />

            <Toggle
              title="Application Updates"
              description="Get notified when your application status changes."
              checked={
                settings.applicationUpdates
              }
              onChange={(value) =>
                updateSetting(
                  "applicationUpdates",
                  value
                )
              }
            />

            <Toggle
              title="Interview Reminders"
              description="Receive reminders about upcoming interviews."
              checked={
                settings.interviewReminders
              }
              onChange={(value) =>
                updateSetting(
                  "interviewReminders",
                  value
                )
              }
            />

          </div>
        </section>

        {/* ======================================================
            JOB PREFERENCES
        ====================================================== */}

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">

          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              Job Preferences
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Tell HireFlow AI what type of jobs
              you're interested in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Job Type */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Preferred Job Type
              </label>

              <select
                value={
                  settings.preferredJobType
                }
                onChange={(event) =>
                  updateSetting(
                    "preferredJobType",
                    event.target.value
                  )
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Any">
                  Any
                </option>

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

            {/* Experience */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Preferred Experience Level
              </label>

              <select
                value={
                  settings.preferredExperience
                }
                onChange={(event) =>
                  updateSetting(
                    "preferredExperience",
                    event.target.value
                  )
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Any">
                  Any
                </option>

                <option value="Fresher">
                  Fresher
                </option>

                <option value="Entry Level">
                  Entry Level
                </option>

                <option value="Mid Level">
                  Mid Level
                </option>

                <option value="Senior Level">
                  Senior Level
                </option>
              </select>
            </div>

            {/* Location */}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Preferred Location
              </label>

              <input
                type="text"
                value={
                  settings.preferredLocation
                }
                onChange={(event) =>
                  updateSetting(
                    "preferredLocation",
                    event.target.value
                  )
                }
                placeholder="Example: Chennai, Bangalore, Hyderabad, Remote"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

          </div>

          {/* Save Preferences */}

          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={savePreferences}
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving
                ? "Saving..."
                : "Save Preferences"}
            </button>
          </div>
        </section>

        {/* ======================================================
            SECURITY
        ====================================================== */}

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">

          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              Security
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Update your HireFlow AI account
              password.
            </p>
          </div>

          <div className="space-y-5">

            {/* New Password */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                New Password
              </label>

              <input
                type="password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(
                    event.target.value
                  )
                }
                placeholder="Enter new password"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Confirm Password */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Confirm New Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                placeholder="Confirm new password"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Password Button */}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={changePassword}
                disabled={changingPassword}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {changingPassword
                  ? "Updating..."
                  : "Change Password"}
              </button>
            </div>

          </div>
        </section>

        {/* ======================================================
            ACCOUNT ACTIONS
        ====================================================== */}

        <section className="bg-slate-900 border border-red-500/20 rounded-2xl p-6">

          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              Account Actions
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Sign out from your HireFlow AI
              account.
            </p>
          </div>

          <button
            type="button"
            onClick={signOut}
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold transition"
          >
            Sign Out
          </button>
        </section>

      </div>
    </div>
  );
}