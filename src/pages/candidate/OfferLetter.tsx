import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type OfferLetterData = {
  id: string;
  candidate_id: string;
  job_id: string | null;
  company_name: string | null;
  job_title: string | null;
  salary: string | null;
  employment_type: string | null;
  joining_date: string | null;
  location: string | null;
  offer_message: string | null;
  status: string | null;
  created_at: string | null;
};

function OfferLetter() {
  const { offerId } = useParams();

  const [offer, setOffer] = useState<OfferLetterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadOfferLetter();
  }, [offerId]);

  async function loadOfferLetter() {
    try {
      setLoading(true);
      setError("");

      if (!offerId) {
        setError("Offer letter ID is missing.");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please log in to view your offer letter.");
        return;
      }

      const { data, error: offerError } = await supabase
        .from("offer_letters")
        .select("*")
        .eq("id", offerId)
        .eq("candidate_id", user.id)
        .single();

      if (offerError) {
        throw offerError;
      }

      setOffer(data as OfferLetterData);
    } catch (err) {
      console.error("Offer letter error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load offer letter."
      );
    } finally {
      setLoading(false);
    }
  }

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] text-white">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />

          <p className="text-sm text-slate-400">
            Loading your offer letter...
          </p>
        </div>
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6 text-white">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#081225] p-8 text-center">
          <div className="mb-5 text-5xl">📄</div>

          <h1 className="text-2xl font-bold">
            Offer Letter Unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {error || "We couldn't find your offer letter."}
          </p>

          <Link
            to="/candidate"
            className="mt-7 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const formattedJoiningDate = offer.joining_date
    ? new Date(offer.joining_date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "To be confirmed";

  const formattedCreatedDate = offer.created_at
    ? new Date(offer.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "—";

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Header */}

      <header className="border-b border-slate-800 bg-[#081225] print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/candidate"
            className="text-xl font-bold"
          >
            HireFlow{" "}
            <span className="text-blue-500">AI</span>
          </Link>

          <Link
            to="/candidate"
            className="text-sm text-slate-400 transition hover:text-white"
          >
            ← Candidate Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
        {/* Action buttons */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              Career Opportunity
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Your Offer Letter
            </h1>
          </div>

          <button
            onClick={handlePrint}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            🖨 Print / Save PDF
          </button>
        </div>

        {/* Offer Letter */}

        <article className="overflow-hidden rounded-3xl border border-slate-700 bg-white text-slate-900 shadow-2xl">
          {/* Letter Header */}

          <div className="border-b border-slate-200 px-7 py-8 md:px-12 md:py-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-2xl font-black tracking-tight">
                  HireFlow{" "}
                  <span className="text-blue-600">AI</span>
                </p>

                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                  Intelligent Recruitment Platform
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Offer Date
                </p>

                <p className="mt-1 font-semibold">
                  {formattedCreatedDate}
                </p>
              </div>
            </div>
          </div>

          {/* Letter Body */}

          <div className="px-7 py-9 md:px-12 md:py-12">
            <div className="mb-8">
              <span
                className={`inline-flex rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                  offer.status?.toLowerCase() === "accepted"
                    ? "bg-green-100 text-green-700"
                    : offer.status?.toLowerCase() === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {offer.status || "Offer Received"}
              </span>
            </div>

            <h2 className="text-3xl font-black md:text-4xl">
              Congratulations!
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              We are pleased to offer you the position of{" "}
              <strong className="text-slate-900">
                {offer.job_title || "Selected Position"}
              </strong>{" "}
              at{" "}
              <strong className="text-slate-900">
                {offer.company_name || "Our Company"}
              </strong>
              .
            </p>

            {offer.offer_message && (
              <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-6">
                <p className="text-sm leading-7 text-slate-700">
                  {offer.offer_message}
                </p>
              </div>
            )}

            {/* Offer Details */}

            <section className="mt-10">
              <h3 className="text-lg font-bold">
                Offer Details
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Position
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {offer.job_title || "Not specified"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Company
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {offer.company_name || "Not specified"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Compensation
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {offer.salary
                      ? `₹ ${offer.salary}`
                      : "To be discussed"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Employment Type
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {offer.employment_type || "Full Time"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Joining Date
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {formattedJoiningDate}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Work Location
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {offer.location || "To be confirmed"}
                  </p>
                </div>
              </div>
            </section>

            {/* Terms */}

            <section className="mt-10 border-t border-slate-200 pt-8">
              <h3 className="text-lg font-bold">
                Terms & Conditions
              </h3>

              <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
                <p>
                  This offer is subject to the successful completion
                  of the company's applicable onboarding and
                  verification procedures.
                </p>

                <p>
                  The employment relationship will be governed by
                  the applicable company policies and employment
                  terms communicated during onboarding.
                </p>

                <p>
                  Any additional employment conditions will be
                  provided by the employer where applicable.
                </p>
              </div>
            </section>

            {/* Closing */}

            <section className="mt-10 border-t border-slate-200 pt-8">
              <p className="text-sm leading-7 text-slate-600">
                We are excited about the possibility of having you
                join the team and look forward to your contributions.
              </p>

              <p className="mt-8 text-sm text-slate-600">
                Sincerely,
              </p>

              <p className="mt-2 text-lg font-bold text-slate-900">
                Hiring Team
              </p>

              <p className="text-sm text-slate-500">
                {offer.company_name || "HireFlow AI"}
              </p>
            </section>
          </div>

          {/* Footer */}

          <div className="border-t border-slate-200 bg-slate-50 px-7 py-5 text-center md:px-12">
            <p className="text-xs text-slate-400">
              This offer letter was generated through HireFlow AI.
            </p>
          </div>
        </article>

        {/* Bottom actions */}

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <Link
            to="/candidate"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            ← Dashboard
          </Link>

          <Link
            to="/candidate/find-jobs"
            className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            Find More Jobs
          </Link>
        </div>
      </main>
    </div>
  );
}

export default OfferLetter;