import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Candidate = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  skills: string | null;
  experience_level: string | null;
  resume_url: string | null;
  created_at: string;
  applicationCount: number;
  shortlistedCount: number;
  interviewCount: number;
};

function RecruiterCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const loadCandidates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.user) {
        throw new Error("Please log in as a recruiter.");
      }

      /*
       * STEP 1
       * Get applications.
       */
      const { data: applicationsData, error: applicationsError } =
        await supabase
          .from("applications")
          .select(`
            id,
            candidate_id,
            status,
            resume_url,
            created_at
          `)
          .order("created_at", {
            ascending: false,
          });

      if (applicationsError) {
        throw applicationsError;
      }

      const applications = applicationsData ?? [];

      /*
       * STEP 2
       * Get unique candidate IDs.
       */
      const candidateIds = [
        ...new Set(
          applications
            .map((application) => application.candidate_id)
            .filter(Boolean)
        ),
      ];

      if (candidateIds.length === 0) {
        setCandidates([]);
        return;
      }

      /*
       * STEP 3
       * Load candidate profiles.
       */
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          email,
          phone,
          skills,
          experience_level,
          created_at
        `)
        .in("id", candidateIds);

      if (profilesError) {
        throw profilesError;
      }

      const profiles = profilesData ?? [];

      /*
       * STEP 4
       * Load interviews.
       *
       * We only use candidate_id here so this works
       * with your current interviews table.
       */
      const { data: interviewsData, error: interviewsError } =
        await supabase
          .from("interviews")
          .select(`
            id,
            candidate_id
          `)
          .in("candidate_id", candidateIds);

      if (interviewsError) {
        console.warn(
          "INTERVIEW LOAD WARNING:",
          interviewsError.message
        );
      }

      const interviews = interviewsData ?? [];

      /*
       * STEP 5
       * Create profile map.
       */
      const profileMap = new Map<
        string,
        {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          skills: string | null;
          experience_level: string | null;
          created_at: string;
        }
      >();

      profiles.forEach((profile) => {
        profileMap.set(profile.id, profile);
      });

      /*
       * STEP 6
       * Combine everything.
       */
      const combinedCandidates: Candidate[] = candidateIds.map(
        (candidateId) => {
          const profile = profileMap.get(candidateId);

          const candidateApplications = applications.filter(
            (application) =>
              application.candidate_id === candidateId
          );

          const shortlistedApplications =
            candidateApplications.filter(
              (application) =>
                application.status?.toLowerCase() ===
                "shortlisted"
            );

          const candidateInterviews = interviews.filter(
            (interview) =>
              interview.candidate_id === candidateId
          );

          const latestApplication =
            candidateApplications[0];

          return {
            id: candidateId,

            full_name:
              profile?.full_name ?? "Candidate",

            email:
              profile?.email ?? null,

            phone:
              profile?.phone ?? null,

            skills:
              profile?.skills ?? null,

            experience_level:
              profile?.experience_level ?? null,

            resume_url:
              latestApplication?.resume_url ?? null,

            created_at:
              profile?.created_at ??
              latestApplication?.created_at ??
              new Date().toISOString(),

            applicationCount:
              candidateApplications.length,

            shortlistedCount:
              shortlistedApplications.length,

            interviewCount:
              candidateInterviews.length,
          };
        }
      );

      setCandidates(combinedCandidates);
    } catch (err: unknown) {
      console.error(
        "RECRUITER CANDIDATES ERROR:",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load candidates.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCandidates();
  }, [loadCandidates]);

  /*
   * SEARCH
   */
  const filteredCandidates = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    if (!search) {
      return candidates;
    }

    return candidates.filter((candidate) => {
      return (
        (candidate.full_name ?? "")
          .toLowerCase()
          .includes(search) ||
        (candidate.email ?? "")
          .toLowerCase()
          .includes(search) ||
        (candidate.skills ?? "")
          .toLowerCase()
          .includes(search) ||
        (candidate.experience_level ?? "")
          .toLowerCase()
          .includes(search)
      );
    });
  }, [candidates, searchTerm]);

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /*
   * LOADING
   */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] text-white">
        <header className="border-b border-slate-800 bg-[#081225]">
          <div className="mx-auto max-w-7xl px-6 py-5">
            <Link
              to="/recruiter"
              className="text-2xl font-bold text-blue-400"
            >
              HireFlow AI
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12">
          <h1 className="text-4xl font-bold">
            Candidates
          </h1>

          <p className="mt-3 text-slate-400">
            Loading candidates...
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl bg-slate-900"
              />
            ))}
          </div>
        </main>
      </div>
    );
  }

  /*
   * ERROR
   */
  if (error) {
    return (
      <div className="min-h-screen bg-[#020617] px-6 py-12 text-white">
        <div className="mx-auto max-w-2xl">
          <Link
            to="/recruiter"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>

          <div className="mt-10 rounded-2xl border border-red-500/30 bg-red-500/10 p-8">
            <h1 className="text-2xl font-bold text-red-400">
              Unable to load candidates
            </h1>

            <p className="mt-3 text-slate-300">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                void loadCandidates();
              }}
              className="mt-6 rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  /*
   * MAIN PAGE
   */
  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#081225]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            to="/recruiter"
            className="text-2xl font-bold text-blue-400"
          >
            HireFlow AI
          </Link>

          <nav className="hidden items-center gap-7 md:flex">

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
              className="font-semibold text-blue-400"
            >
              Candidates
            </Link>

            <Link
              to="/recruiter/interviews"
              className="text-slate-300 hover:text-white"
            >
              Interviews
            </Link>
          </nav>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = "/login";
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-semibold hover:border-red-500/50 hover:text-red-400"
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-6 py-10">

        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            Recruiter
          </p>

          <h1 className="text-4xl font-bold">
            Candidates
          </h1>

          <p className="mt-3 max-w-2xl text-lg text-slate-400">
            Discover candidates who have applied to your
            job openings.
          </p>
        </section>

        {/* SEARCH + TOTAL */}
        <section className="mb-8">
          <div className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-5">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

              <div>
                <p className="text-sm text-slate-400">
                  Total Candidates
                </p>

                <p className="mt-1 text-3xl font-bold">
                  {candidates.length}
                </p>
              </div>

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search candidates..."
                className="w-full rounded-xl border border-slate-700 bg-[#081225] px-5 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500 md:max-w-md"
              />
            </div>
          </div>
        </section>

        {/* EMPTY */}
        {filteredCandidates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0f1a2e] p-12 text-center">

            <div className="text-5xl">
              👥
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              No candidates found
            </h2>

            <p className="mt-3 text-slate-400">
              Candidates will appear here when they
              apply for your jobs.
            </p>
          </div>
        ) : (

          /* CANDIDATE CARDS */
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filteredCandidates.map((candidate) => (

              <div
                key={candidate.id}
                className="rounded-2xl border border-slate-800 bg-[#0f1a2e] p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
              >

                {/* PROFILE */}
                <div className="mb-5 flex items-center gap-4">

                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/10 text-2xl">
                    👤
                  </div>

                  <div className="min-w-0">

                    <h2 className="truncate text-xl font-bold">
                      {candidate.full_name ||
                        "Candidate"}
                    </h2>

                    <p className="truncate text-sm text-slate-400">
                      {candidate.email ||
                        "Email not available"}
                    </p>

                  </div>
                </div>

                {/* DETAILS */}
                <div className="space-y-4">

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Experience
                    </p>

                    <p className="mt-1 text-sm text-slate-300">
                      {candidate.experience_level ||
                        "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Skills
                    </p>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-300">
                      {candidate.skills ||
                        "Not specified"}
                    </p>
                  </div>

                </div>

                {/* STATS */}
                <div className="mt-5 grid grid-cols-3 gap-2">

                  <div className="rounded-xl bg-[#081225] p-3 text-center">
                    <p className="text-lg font-bold text-white">
                      {candidate.applicationCount}
                    </p>

                    <p className="text-[10px] uppercase text-slate-500">
                      Applications
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#081225] p-3 text-center">
                    <p className="text-lg font-bold text-yellow-400">
                      {candidate.shortlistedCount}
                    </p>

                    <p className="text-[10px] uppercase text-slate-500">
                      Shortlisted
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#081225] p-3 text-center">
                    <p className="text-lg font-bold text-blue-400">
                      {candidate.interviewCount}
                    </p>

                    <p className="text-[10px] uppercase text-slate-500">
                      Interviews
                    </p>
                  </div>

                </div>

                {/* ADDED */}
                <div className="mt-4">

                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Added
                  </p>

                  <p className="mt-1 text-sm text-slate-300">
                    {formatDate(candidate.created_at)}
                  </p>

                </div>

                {/* RESUME */}
                {candidate.resume_url && (
                  <a
                    href={candidate.resume_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 block rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-center font-semibold text-blue-400 hover:bg-blue-500/20"
                  >
                    📄 View Resume
                  </a>
                )}

                {/* VIEW APPLICATIONS */}
                <Link
                  to={`/recruiter/applications?candidate=${encodeURIComponent(
                    candidate.id
                  )}`}
                  className="mt-3 block rounded-xl border border-slate-700 px-4 py-3 text-center font-semibold text-slate-300 hover:border-blue-500/40 hover:text-white"
                >
                  View Applications →
                </Link>

                {/* SCHEDULE INTERVIEW */}
                <Link
                  to="/recruiter/schedule-interview"
                  className="mt-3 block rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold hover:bg-blue-500"
                >
                  📅 Schedule Interview
                </Link>

              </div>
            ))}
          </div>
        )}

      </main>

      <footer className="mt-10 border-t border-slate-800 bg-[#081225]">
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-slate-500">
          © {new Date().getFullYear()} HireFlow AI — AI-powered recruitment platform
        </div>
      </footer>

    </div>
  );
}

export default RecruiterCandidates;