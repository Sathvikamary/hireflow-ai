import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { supabase } from "../../lib/supabase";

type Candidate = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type Job = {
  id: string;
  title: string;
  company: string | null;
};

function SendOffer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedCandidate = searchParams.get("candidate");

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  const [candidateId, setCandidateId] = useState(
    preselectedCandidate || ""
  );

  const [jobId, setJobId] = useState("");

  const [salary, setSalary] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [employmentType, setEmploymentType] =
    useState("Full Time");

  const [offerDetails, setOfferDetails] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      /*
       * Load candidates
       *
       * This assumes your profiles table contains:
       * id, full_name, email, role
       */

      const { data: candidateData, error: candidateError } =
        await supabase
          .from("profiles")
          .select("id, full_name, email")
          .eq("role", "candidate")
          .order("full_name", {
            ascending: true,
          });

      if (candidateError) {
        throw candidateError;
      }

      setCandidates(candidateData || []);

      /*
       * Load recruiter jobs
       */

      const { data: jobData, error: jobError } =
        await supabase
          .from("jobs")
          .select("id, title, company")
          .order("created_at", {
            ascending: false,
          });

      if (jobError) {
        throw jobError;
      }

      setJobs(jobData || []);
    } catch (err) {
      console.error("Unable to load offer data:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load candidates and jobs."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOffer(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!candidateId) {
      setError("Please select a candidate.");
      return;
    }

    if (!jobId) {
      setError("Please select a job.");
      return;
    }

    if (!salary.trim()) {
      setError("Please enter the offered salary.");
      return;
    }

    if (!joiningDate) {
      setError("Please select the joining date.");
      return;
    }

    setSending(true);

    try {
      /*
       * Get currently logged-in recruiter
       */

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      const selectedCandidate = candidates.find(
        (candidate) => candidate.id === candidateId
      );

      const selectedJob = jobs.find(
        (job) => job.id === jobId
      );

      /*
       * Insert offer letter
       *
       * The fields below are the expected fields
       * in the offer_letters table.
       */

      const { error: insertError } = await supabase
        .from("offer_letters")
        .insert({
          candidate_id: candidateId,
          recruiter_id: user.id,
          job_id: jobId,

          candidate_name:
            selectedCandidate?.full_name || "",

          candidate_email:
            selectedCandidate?.email || "",

          job_title:
            selectedJob?.title || "",

          company:
            selectedJob?.company || "",

          salary: salary.trim(),

          joining_date: joiningDate,

          employment_type: employmentType,

          offer_details:
            offerDetails.trim() || null,

          status: "pending",
        });

      if (insertError) {
        throw insertError;
      }

      setSuccess(
        "Offer letter sent successfully."
      );

      /*
       * Clear form
       */

      setCandidateId("");
      setJobId("");
      setSalary("");
      setJoiningDate("");
      setEmploymentType("Full Time");
      setOfferDetails("");

    } catch (err) {
      console.error("Send offer error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to send offer letter."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* Background */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-violet-500/10 blur-[120px]" />

        <div className="absolute bottom-[-200px] left-[30%] h-[450px] w-[450px] rounded-full bg-pink-500/10 blur-[120px]" />

      </div>

      {/* Header */}

      <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            to="/recruiter"
            className="text-xl font-black"
          >
            HireFlow{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
              AI
            </span>
          </Link>

          <Link
            to="/recruiter"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            ← Dashboard
          </Link>

        </div>

      </header>

      {/* Main */}

      <main className="relative z-10 mx-auto max-w-4xl px-6 py-12">

        {/* Heading */}

        <div className="mb-8">

          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/20 via-violet-500/20 to-pink-500/20 text-2xl">
            ✦
          </div>

          <h1 className="text-4xl font-black">
            Send Offer Letter
          </h1>

          <p className="mt-2 text-white/40">
            Select a candidate and create a personalized
            offer through HireFlow AI.
          </p>

        </div>

        {/* Loading */}

        {loading && (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-xl">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

            <p className="text-sm text-white/50">
              Loading candidates and jobs...
            </p>
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Success */}

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300">
            ✓ {success}
          </div>
        )}

        {/* Form */}

        {!loading && (
          <form
            onSubmit={handleSendOffer}
            className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-10"
          >

            {/* Candidate */}

            <div className="mb-6">

              <label className="mb-2 block text-sm font-semibold text-white/70">
                Candidate
              </label>

              <select
                value={candidateId}
                onChange={(event) =>
                  setCandidateId(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3.5 text-sm text-white outline-none transition focus:border-cyan-400/40"
              >
                <option value="">
                  Select candidate
                </option>

                {candidates.map((candidate) => (
                  <option
                    key={candidate.id}
                    value={candidate.id}
                  >
                    {candidate.full_name ||
                      "Unnamed Candidate"}{" "}
                    {candidate.email
                      ? `— ${candidate.email}`
                      : ""}
                  </option>
                ))}
              </select>

            </div>

            {/* Job */}

            <div className="mb-6">

              <label className="mb-2 block text-sm font-semibold text-white/70">
                Job Position
              </label>

              <select
                value={jobId}
                onChange={(event) =>
                  setJobId(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3.5 text-sm text-white outline-none transition focus:border-cyan-400/40"
              >
                <option value="">
                  Select job
                </option>

                {jobs.map((job) => (
                  <option
                    key={job.id}
                    value={job.id}
                  >
                    {job.title}
                    {job.company
                      ? ` — ${job.company}`
                      : ""}
                  </option>
                ))}
              </select>

            </div>

            {/* Two columns */}

            <div className="grid gap-6 md:grid-cols-2">

              {/* Salary */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-white/70">
                  Offered Salary
                </label>

                <input
                  type="text"
                  value={salary}
                  onChange={(event) =>
                    setSalary(event.target.value)
                  }
                  placeholder="₹18 LPA"
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-400/40"
                />

              </div>

              {/* Joining Date */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-white/70">
                  Joining Date
                </label>

                <input
                  type="date"
                  value={joiningDate}
                  onChange={(event) =>
                    setJoiningDate(event.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition focus:border-cyan-400/40"
                />

              </div>

            </div>

            {/* Employment Type */}

            <div className="mt-6">

              <label className="mb-2 block text-sm font-semibold text-white/70">
                Employment Type
              </label>

              <select
                value={employmentType}
                onChange={(event) =>
                  setEmploymentType(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3.5 text-sm text-white outline-none transition focus:border-cyan-400/40"
              >
                <option value="Full Time">
                  Full Time
                </option>

                <option value="Part Time">
                  Part Time
                </option>

                <option value="Contract">
                  Contract
                </option>

                <option value="Internship">
                  Internship
                </option>
              </select>

            </div>

            {/* Offer Details */}

            <div className="mt-6">

              <label className="mb-2 block text-sm font-semibold text-white/70">
                Offer Details
              </label>

              <textarea
                value={offerDetails}
                onChange={(event) =>
                  setOfferDetails(event.target.value)
                }
                rows={6}
                placeholder="Add additional information about the offer, benefits, responsibilities, or joining instructions..."
                className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-cyan-400/40"
              />

            </div>

            {/* Preview */}

            <div className="mt-8 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04] p-5">

              <div className="mb-3 flex items-center gap-2">

                <span className="text-cyan-300">
                  ✦
                </span>

                <span className="text-sm font-bold">
                  Offer Preview
                </span>

              </div>

              <div className="grid gap-3 text-sm text-white/50 sm:grid-cols-2">

                <div>
                  Candidate:{" "}
                  <span className="text-white/80">
                    {candidates.find(
                      (candidate) =>
                        candidate.id === candidateId
                    )?.full_name ||
                      "Not selected"}
                  </span>
                </div>

                <div>
                  Position:{" "}
                  <span className="text-white/80">
                    {jobs.find(
                      (job) => job.id === jobId
                    )?.title ||
                      "Not selected"}
                  </span>
                </div>

                <div>
                  Salary:{" "}
                  <span className="text-white/80">
                    {salary || "Not specified"}
                  </span>
                </div>

                <div>
                  Joining:{" "}
                  <span className="text-white/80">
                    {joiningDate ||
                      "Not specified"}
                  </span>
                </div>

              </div>

            </div>

            {/* Buttons */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <Link
                to="/recruiter"
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-5 py-3.5 text-center text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={sending}
                className="flex-1 rounded-xl bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-[0_15px_50px_rgba(139,92,246,0.20)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_60px_rgba(139,92,246,0.30)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending
                  ? "Sending Offer..."
                  : "✦ Send Offer Letter"}
              </button>

            </div>

          </form>
        )}

      </main>

    </div>
  );
}

export default SendOffer;
