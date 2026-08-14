import { useState } from "react";
import { Link } from "react-router-dom";
import PremiumPageLayout from "../../components/ui/PremiumPageLayout";

function OfferLetter() {
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("HireFlow AI");
  const [salary, setSalary] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [employmentType, setEmploymentType] =
    useState("Full Time");
  const [location, setLocation] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [additionalTerms, setAdditionalTerms] =
    useState("");

  const [generated, setGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sent, setSent] = useState(false);

  const generateOffer = () => {
    if (
      !candidateName ||
      !jobTitle ||
      !salary ||
      !joiningDate
    ) {
      alert(
        "Please fill in Candidate Name, Job Title, Salary and Joining Date."
      );
      return;
    }

    setGenerating(true);
    setGenerated(false);
    setSent(false);

    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1200);
  };

  const handleSendOffer = () => {
    if (!generated) {
      alert("Please generate the offer letter first.");
      return;
    }

    if (!candidateEmail) {
      alert("Please enter the candidate's email address.");
      return;
    }

    setSent(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const formattedJoiningDate = joiningDate
    ? new Date(
        `${joiningDate}T00:00:00`
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "________________";

  const formattedExpiryDate = expiryDate
    ? new Date(
        `${expiryDate}T00:00:00`
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "________________";

  return (
    <PremiumPageLayout>
      <div className="relative min-h-screen overflow-hidden text-white">

        {/* =====================================================
            ANIMATED BACKGROUND
        ===================================================== */}

        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

          <div
            className="
              absolute
              -left-40
              -top-40
              h-[500px]
              w-[500px]
              rounded-full
              bg-cyan-500/[0.08]
              blur-[120px]
              animate-[pulse_7s_ease-in-out_infinite]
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
              bg-violet-500/[0.10]
              blur-[120px]
              animate-[pulse_9s_ease-in-out_infinite]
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
              bg-pink-500/[0.07]
              blur-[130px]
              animate-[pulse_8s_ease-in-out_infinite]
            "
          />

          <div
            className="
              absolute
              right-[10%]
              top-[18%]
              hidden
              h-24
              w-24
              rounded-full
              border
              border-cyan-300/10
              bg-white/[0.015]
              shadow-[inset_0_0_30px_rgba(255,255,255,0.04),0_0_70px_rgba(34,211,238,0.08)]
              backdrop-blur-xl
              lg:block
              animate-[float_8s_ease-in-out_infinite]
            "
          />

          <div
            className="
              absolute
              bottom-[20%]
              left-[8%]
              hidden
              h-16
              w-16
              rounded-full
              border
              border-pink-400/10
              bg-white/[0.02]
              shadow-[0_0_60px_rgba(236,72,153,0.08)]
              backdrop-blur-xl
              lg:block
              animate-[float_10s_ease-in-out_infinite]
            "
          />

          <div
            className="
              absolute
              inset-0
              opacity-[0.025]
              [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
              [background-size:80px_80px]
            "
          />
        </div>

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <header
          className="
            sticky
            top-0
            z-50
            border-b
            border-white/[0.08]
            bg-black/20
            shadow-[0_10px_50px_rgba(0,0,0,0.15)]
            backdrop-blur-2xl
          "
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

            <Link
              to="/recruiter"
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
                  border-white/10
                  bg-gradient-to-br
                  from-cyan-400/20
                  via-violet-500/20
                  to-pink-500/20
                  text-xl
                  shadow-[0_0_35px_rgba(139,92,246,0.20)]
                  backdrop-blur-xl
                  transition
                  duration-500
                  group-hover:scale-110
                  group-hover:rotate-3
                "
              >
                ✦
              </div>

              <div className="hidden sm:block">
                <div className="text-lg font-bold">
                  HireFlow{" "}
                  <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                    AI
                  </span>
                </div>

                <div className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                  Recruiter Intelligence
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-3">

              <Link
                to="/recruiter"
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.035]
                  px-4
                  py-2
                  text-sm
                  text-white/50
                  backdrop-blur-xl
                  transition
                  hover:border-cyan-400/30
                  hover:text-cyan-300
                "
              >
                Dashboard
              </Link>

            </div>
          </div>
        </header>

        {/* =====================================================
            MAIN
        ===================================================== */}

        <main className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">

          {/* =================================================
              HERO
          ================================================= */}

          <section
            className="
              relative
              mb-8
              overflow-hidden
              rounded-[2.5rem]
              border
              border-white/[0.10]
              bg-white/[0.035]
              p-7
              shadow-[0_35px_100px_rgba(0,0,0,0.30)]
              backdrop-blur-2xl
              sm:p-10
              lg:p-12
            "
          >

            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-500/[0.12] blur-[110px]" />

            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/[0.10] blur-[110px]" />

            <div className="relative z-10">

              <div
                className="
                  mb-5
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-violet-400/20
                  bg-violet-400/[0.06]
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-violet-300
                "
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400 shadow-[0_0_14px_rgba(167,139,250,0.9)]" />

                Offer Management
              </div>

              <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">

                Create an{" "}

                <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                  Offer Letter.
                </span>

              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/40">
                Create professional candidate offers with HireFlow AI.
                Generate, review and send an offer from one intelligent
                recruitment workspace.
              </p>

            </div>
          </section>

          {/* =================================================
              SUCCESS MESSAGE
          ================================================= */}

          {sent && (
            <div
              className="
                mb-8
                rounded-2xl
                border
                border-emerald-400/20
                bg-emerald-400/[0.07]
                px-6
                py-5
                text-emerald-300
                shadow-[0_20px_60px_rgba(16,185,129,0.08)]
                backdrop-blur-xl
              "
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">✓</span>

                <div>
                  <p className="font-semibold">
                    Offer prepared successfully
                  </p>

                  <p className="mt-1 text-sm text-emerald-300/60">
                    The offer is ready to be sent to{" "}
                    {candidateEmail}.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* =================================================
              CONTENT GRID
          ================================================= */}

          <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">

            {/* =================================================
                FORM
            ================================================= */}

            <section
              className="
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.035]
                p-6
                shadow-[0_30px_90px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                sm:p-8
              "
            >

              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                  Offer Details
                </p>

                <h2 className="mt-2 text-2xl font-black">
                  Candidate Information
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  Enter the information required for the offer.
                </p>
              </div>

              <div className="space-y-5">

                {/* Candidate Name */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Candidate Name
                  </label>

                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) =>
                      setCandidateName(e.target.value)
                    }
                    placeholder="e.g. Sathvika Mary"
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
                      backdrop-blur-xl
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                      focus:bg-cyan-400/[0.03]
                    "
                  />
                </div>

                {/* Email */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Candidate Email
                  </label>

                  <input
                    type="email"
                    value={candidateEmail}
                    onChange={(e) =>
                      setCandidateEmail(e.target.value)
                    }
                    placeholder="candidate@email.com"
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
                      backdrop-blur-xl
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Job */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Job Title
                  </label>

                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) =>
                      setJobTitle(e.target.value)
                    }
                    placeholder="e.g. Software Engineer"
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
                      backdrop-blur-xl
                      transition
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Company */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Company Name
                  </label>

                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) =>
                      setCompanyName(e.target.value)
                    }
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
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Salary */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Salary / CTC
                  </label>

                  <input
                    type="text"
                    value={salary}
                    onChange={(e) =>
                      setSalary(e.target.value)
                    }
                    placeholder="e.g. ₹8,00,000 per annum"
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
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Two columns */}

                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                      Joining Date
                    </label>

                    <input
                      type="date"
                      value={joiningDate}
                      onChange={(e) =>
                        setJoiningDate(e.target.value)
                      }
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
                        focus:border-cyan-400/40
                      "
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                      Offer Expiry
                    </label>

                    <input
                      type="date"
                      value={expiryDate}
                      onChange={(e) =>
                        setExpiryDate(e.target.value)
                      }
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
                        focus:border-cyan-400/40
                      "
                    />
                  </div>

                </div>

                {/* Employment Type */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Employment Type
                  </label>

                  <select
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(e.target.value)
                    }
                    className="
                      w-full
                      rounded-xl
                      border
                      border-white/10
                      bg-[#081225]
                      px-4
                      py-3.5
                      text-sm
                      text-white
                      outline-none
                      focus:border-cyan-400/40
                    "
                  >
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                  </select>
                </div>

                {/* Location */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Work Location
                  </label>

                  <input
                    type="text"
                    value={location}
                    onChange={(e) =>
                      setLocation(e.target.value)
                    }
                    placeholder="e.g. Chennai, Tamil Nadu"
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
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Terms */}

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-white/40">
                    Additional Terms
                  </label>

                  <textarea
                    value={additionalTerms}
                    onChange={(e) =>
                      setAdditionalTerms(e.target.value)
                    }
                    rows={5}
                    placeholder="Add any additional terms, responsibilities or conditions..."
                    className="
                      w-full
                      resize-none
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      px-4
                      py-3.5
                      text-sm
                      leading-6
                      text-white
                      outline-none
                      placeholder:text-white/20
                      focus:border-cyan-400/40
                    "
                  />
                </div>

                {/* Generate */}

                <button
                  type="button"
                  onClick={generateOffer}
                  disabled={generating}
                  className="
                    group
                    relative
                    w-full
                    overflow-hidden
                    rounded-2xl
                    bg-gradient-to-r
                    from-cyan-400
                    via-violet-500
                    to-pink-500
                    px-6
                    py-4
                    text-sm
                    font-bold
                    text-white
                    shadow-[0_15px_50px_rgba(139,92,246,0.25)]
                    transition
                    duration-300
                    hover:-translate-y-1
                    hover:shadow-[0_20px_70px_rgba(139,92,246,0.35)]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  <span className="absolute inset-0 bg-white/10 opacity-0 transition group-hover:opacity-100" />

                  <span className="relative">
                    {generating
                      ? "✨ Generating Offer..."
                      : "✨ Generate Offer Letter"}
                  </span>
                </button>

              </div>
            </section>

            {/* =================================================
                PREVIEW
            ================================================= */}

            <section
              className="
                rounded-[2rem]
                border
                border-white/10
                bg-white/[0.025]
                p-5
                shadow-[0_30px_90px_rgba(0,0,0,0.25)]
                backdrop-blur-2xl
                sm:p-7
              "
            >

              <div className="mb-5 flex items-center justify-between">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
                    Live Preview
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    Offer Letter
                  </h2>
                </div>

                {generated && (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                    ✓ Generated
                  </span>
                )}

              </div>

              {/* Paper */}

              <div
                id="offer-letter"
                className="
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  text-slate-900
                  shadow-[0_30px_80px_rgba(0,0,0,0.35)]
                "
              >

                <div className="p-7 sm:p-10">

                  {/* Letter header */}

                  <div className="border-b border-slate-200 pb-6">

                    <div className="flex items-start justify-between gap-5">

                      <div>
                        <h3 className="text-2xl font-black text-slate-900">
                          {companyName || "Company Name"}
                        </h3>

                        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                          Employment Offer
                        </p>
                      </div>

                      <div className="text-right text-2xl font-black text-slate-200">
                        HF
                      </div>

                    </div>

                    <p className="mt-6 text-sm text-slate-500">
                      Date:{" "}
                      {new Date().toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>

                  </div>

                  {/* Greeting */}

                  <div className="py-8">

                    <p className="text-sm text-slate-700">
                      Dear{" "}
                      <strong>
                        {candidateName ||
                          "Candidate Name"}
                      </strong>
                      ,
                    </p>

                    <p className="mt-5 text-sm leading-7 text-slate-600">
                      We are pleased to offer you the position of{" "}
                      <strong>
                        {jobTitle ||
                          "________________"}
                      </strong>{" "}
                      at{" "}
                      <strong>
                        {companyName ||
                          "________________"}
                      </strong>
                      .
                    </p>

                    <p className="mt-5 text-sm leading-7 text-slate-600">
                      We believe your skills, experience, and
                      potential will make a valuable contribution
                      to our team. We are excited about the
                      opportunity to have you join us.
                    </p>

                  </div>

                  {/* Details */}

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                      Offer Details
                    </h4>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">

                      <div>
                        <p className="text-xs text-slate-400">
                          Position
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {jobTitle ||
                            "Not specified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Employment Type
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {employmentType}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Compensation
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {salary ||
                            "Not specified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Work Location
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {location ||
                            "Not specified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Joining Date
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formattedJoiningDate}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Offer Valid Until
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formattedExpiryDate}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* Body */}

                  <div className="py-7">

                    <p className="text-sm leading-7 text-slate-600">
                      Your employment will be subject to the
                      policies, procedures, and terms applicable
                      to your position within the organization.
                    </p>

                    <p className="mt-5 text-sm leading-7 text-slate-600">
                      Please review this offer carefully. By
                      accepting this offer, you acknowledge your
                      understanding and agreement with the terms
                      described above.
                    </p>

                    {additionalTerms && (
                      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">

                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                          Additional Terms
                        </p>

                        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                          {additionalTerms}
                        </p>

                      </div>
                    )}

                  </div>

                  {/* Closing */}

                  <div className="border-t border-slate-200 pt-7">

                    <p className="text-sm leading-7 text-slate-600">
                      We look forward to welcoming you to{" "}
                      <strong>
                        {companyName ||
                          "our organization"}
                      </strong>{" "}
                      and wish you every success in your new
                      role.
                    </p>

                    <div className="mt-8">

                      <p className="text-sm text-slate-500">
                        Sincerely,
                      </p>

                      <p className="mt-6 text-lg font-bold text-slate-900">
                        Hiring Team
                      </p>

                      <p className="text-sm text-slate-500">
                        {companyName ||
                          "Company Name"}
                      </p>

                    </div>

                  </div>

                </div>

              </div>

              {/* Actions */}

              <div className="mt-5 flex flex-wrap gap-3">

                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={!generated}
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-white/60
                    backdrop-blur-xl
                    transition
                    hover:border-cyan-400/30
                    hover:text-cyan-300
                    disabled:cursor-not-allowed
                    disabled:opacity-30
                  "
                >
                  🖨 Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={handleSendOffer}
                  disabled={!generated}
                  className="
                    rounded-xl
                    bg-gradient-to-r
                    from-cyan-400
                    via-violet-500
                    to-pink-500
                    px-5
                    py-3
                    text-sm
                    font-bold
                    shadow-[0_10px_40px_rgba(139,92,246,0.20)]
                    transition
                    hover:-translate-y-0.5
                    disabled:cursor-not-allowed
                    disabled:opacity-30
                  "
                >
                  ✉ Send Offer
                </button>

              </div>

            </section>

          </div>

          {/* =================================================
              AI FEATURES
          ================================================= */}

          <section
            className="
              relative
              mt-8
              overflow-hidden
              rounded-[2.5rem]
              border
              border-violet-400/15
              bg-gradient-to-br
              from-violet-500/[0.08]
              via-white/[0.035]
              to-cyan-400/[0.06]
              p-8
              shadow-[0_35px_100px_rgba(0,0,0,0.28)]
              backdrop-blur-2xl
              sm:p-10
            "
          >

            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/15 blur-[110px]" />

            <div className="relative z-10">

              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <div
                    className="
                      mb-4
                      inline-flex
                      items-center
                      gap-2
                      rounded-full
                      border
                      border-violet-400/20
                      bg-violet-400/[0.06]
                      px-4
                      py-2
                      text-xs
                      font-semibold
                      uppercase
                      tracking-[0.2em]
                      text-violet-300
                    "
                  >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />

                    AI Powered
                  </div>

                  <h2 className="text-2xl font-black sm:text-3xl">
                    Intelligent offer management
                  </h2>

                  <p className="mt-3 max-w-2xl text-sm leading-7 text-white/40">
                    HireFlow AI can eventually generate personalized
                    offer letters, recommend compensation, analyze
                    candidate fit, and automatically manage the
                    offer lifecycle.
                  </p>

                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-xl">
                    <div className="text-xl">🧠</div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-white/35">
                      AI Writing
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-xl">
                    <div className="text-xl">💰</div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-white/35">
                      Compensation
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-xl">
                    <div className="text-xl">📄</div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-white/35">
                      Documents
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-xl">
                    <div className="text-xl">⚡</div>
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-white/35">
                      Automation
                    </p>
                  </div>

                </div>

              </div>

            </div>
          </section>

        </main>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="relative z-10 border-t border-white/[0.06] px-5 py-8">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

            <p className="text-xs text-white/25">
              © 2026 HireFlow AI. Intelligent recruitment,
              reimagined.
            </p>

            <p className="text-xs uppercase tracking-[0.2em] text-white/20">
              Offer Management
            </p>

          </div>

        </footer>

      </div>
    </PremiumPageLayout>
  );
}

export default OfferLetter;