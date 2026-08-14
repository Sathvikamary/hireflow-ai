import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";

function InterviewFeedback() {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();

  const [candidateName, setCandidateName] = useState("");
  const [interviewType, setInterviewType] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  const [rating, setRating] = useState("5");
  const [recommendation, setRecommendation] = useState("Recommended");
  const [feedback, setFeedback] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!interviewId) {
      setError("Interview ID is missing.");
      setLoading(false);
      return;
    }

    loadInterview();
  }, [interviewId]);

  const loadInterview = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error: interviewError } = await supabase
        .from("interviews")
        .select(`
          id,
          candidate_id,
          interview_type,
          scheduled_at,
          feedback,
          rating,
          recommendation
        `)
        .eq("id", interviewId)
        .single();

      if (interviewError) {
        throw interviewError;
      }

      if (!data) {
        throw new Error("Interview not found.");
      }

      setInterviewType(data.interview_type || "Interview");
      setScheduledAt(data.scheduled_at || "");

      setFeedback(data.feedback || "");
      setRating(data.rating ? String(data.rating) : "5");
      setRecommendation(data.recommendation || "Recommended");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.candidate_id)
        .single();

      if (profileError) {
        console.warn("PROFILE ERROR:", profileError);
      }

      setCandidateName(profile?.full_name || "Candidate");
    } catch (err: unknown) {
      console.error("LOAD FEEDBACK ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load interview.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!interviewId) {
      setError("Interview ID is missing.");
      return;
    }

    if (!feedback.trim()) {
      setError("Please enter interview feedback.");
      return;
    }

    setSaving(true);

    try {
      const { error: updateError } = await supabase
        .from("interviews")
        .update({
          feedback: feedback.trim(),
          rating: Number(rating),
          recommendation,
          status: "completed",
        })
        .eq("id", interviewId);

      if (updateError) {
        throw updateError;
      }

      setSuccess("Interview feedback saved successfully.");

      setTimeout(() => {
        navigate("/recruiter/interviews");
      }, 1200);
    } catch (err: unknown) {
      console.error("SAVE FEEDBACK ERROR:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save interview feedback.");
      }
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date: string) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-[#081225]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/recruiter"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>

          <nav className="flex flex-wrap gap-6 text-sm">
            <Link
              to="/recruiter"
              className="text-slate-300 hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="text-slate-300 hover:text-white"
            >
              Jobs
            </Link>

            <Link
              to="/recruiter/applications"
              className="text-slate-300 hover:text-white"
            >
              Applications
            </Link>

            <Link
              to="/recruiter/candidates"
              className="text-slate-300 hover:text-white"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/interviews"
              className="font-semibold text-blue-400"
            >
              Interviews
            </Link>
          </nav>
        </div>
      </header>

      {/* MAIN */}
      <main className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-purple-400">
            Interview Management
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Give Interview Feedback
          </h1>

          <p className="mt-3 text-slate-400">
            Evaluate the candidate after completing the interview.
          </p>
        </div>

        {loading && (
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-10 text-center">
            <p className="text-slate-400">
              Loading interview details...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        {!loading && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-800 bg-[#0f1a2e] p-8"
          >
            {/* CANDIDATE */}
            <div className="rounded-xl bg-[#081225] p-5">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Candidate
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                {candidateName}
              </h2>
            </div>

            {/* INTERVIEW DETAILS */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-[#081225] p-4">
                <p className="text-xs uppercase text-slate-500">
                  Interview Type
                </p>

                <p className="mt-2 font-semibold">
                  {interviewType || "Interview"}
                </p>
              </div>

              <div className="rounded-xl bg-[#081225] p-4">
                <p className="text-xs uppercase text-slate-500">
                  Date
                </p>

                <p className="mt-2 font-semibold">
                  {formatDate(scheduledAt)}
                </p>
              </div>

              <div className="rounded-xl bg-[#081225] p-4">
                <p className="text-xs uppercase text-slate-500">
                  Time
                </p>

                <p className="mt-2 font-semibold">
                  {formatTime(scheduledAt)}
                </p>
              </div>
            </div>

            {/* RATING */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Candidate Rating *
              </label>

              <select
                value={rating}
                onChange={(event) => setRating(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#081225] p-3 text-white outline-none focus:border-purple-500"
              >
                <option value="5">⭐⭐⭐⭐⭐ — Excellent</option>
                <option value="4">⭐⭐⭐⭐ — Very Good</option>
                <option value="3">⭐⭐⭐ — Good</option>
                <option value="2">⭐⭐ — Needs Improvement</option>
                <option value="1">⭐ — Poor</option>
              </select>
            </div>

            {/* RECOMMENDATION */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Recommendation *
              </label>

              <select
                value={recommendation}
                onChange={(event) =>
                  setRecommendation(event.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-[#081225] p-3 text-white outline-none focus:border-purple-500"
              >
                <option value="Recommended">
                  Recommended
                </option>

                <option value="Highly Recommended">
                  Highly Recommended
                </option>

                <option value="Maybe">
                  Maybe
                </option>

                <option value="Not Recommended">
                  Not Recommended
                </option>
              </select>
            </div>

            {/* FEEDBACK */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Interview Feedback *
              </label>

              <textarea
                value={feedback}
                onChange={(event) =>
                  setFeedback(event.target.value)
                }
                rows={7}
                placeholder="Enter your detailed feedback about the candidate's technical skills, communication, problem-solving ability, strengths, weaknesses, and overall performance..."
                className="w-full resize-none rounded-xl border border-slate-700 bg-[#081225] p-4 text-white outline-none focus:border-purple-500"
              />
            </div>

            {success && (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-400">
                {success}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                {error}
              </div>
            )}

            {/* BUTTONS */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-purple-600 px-6 py-4 font-bold hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving Feedback..."
                  : "Save Interview Feedback →"}
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/recruiter/interviews")
                }
                className="rounded-xl border border-slate-700 px-6 py-4 font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
        © 2026 HireFlow AI • AI-powered recruitment platform
      </footer>
    </div>
  );
}

export default InterviewFeedback;