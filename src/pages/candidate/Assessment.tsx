import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";

type Assessment = {
  id: string;
  title: string;
  description: string | null;
  difficulty: string | null;
  passing_score: number | null;
  duration_minutes: number | null;
  created_at: string;
};

type AssessmentQuestion = {
  id: string;
  assessment_id: string;
  question_number: number;
  title: string;
  description: string | null;
  starter_code: string | null;
  difficulty: string | null;
  created_at: string;
};

type AssessmentOption = {
  id: string;
  question_id: string;
  option_label: string;
  option_text: string;
  is_correct: boolean;
  created_at: string;
};

type AnswerMap = Record<string, string>;

function Assessment() {
  const { assessmentId } = useParams();
  const navigate = useNavigate();

  const [assessment, setAssessment] =
    useState<Assessment | null>(null);

  const [questions, setQuestions] =
    useState<AssessmentQuestion[]>([]);

  const [options, setOptions] =
    useState<Record<string, AssessmentOption[]>>({});

  const [answers, setAnswers] =
    useState<AnswerMap>({});

  const [currentQuestion, setCurrentQuestion] =
    useState(0);

  const [timeLeft, setTimeLeft] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const hasSubmitted =
    useRef(false);

  /*
   * ============================================================
   * LOAD ASSESSMENT
   * ============================================================
   */

  useEffect(() => {
    if (!assessmentId) {
      setError("Assessment ID is missing.");
      setLoading(false);
      return;
    }

    void loadAssessment();
  }, [assessmentId]);

  async function loadAssessment() {
    try {
      setLoading(true);
      setError("");

      /*
       * AUTH
       */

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

      /*
       * ========================================================
       * LOAD ASSESSMENT
       * ========================================================
       */

      const {
        data: assessmentData,
        error: assessmentError,
      } = await supabase
        .from("assessments")
        .select(
          `
            id,
            title,
            description,
            difficulty,
            passing_score,
            duration_minutes,
            created_at
          `
        )
        .eq("id", assessmentId)
        .single();

      if (assessmentError) {
        throw assessmentError;
      }

      /*
       * ========================================================
       * LOAD QUESTIONS
       *
       * IMPORTANT:
       * The database column is "title", NOT "question".
       * ========================================================
       */

      const {
        data: questionData,
        error: questionError,
      } = await supabase
        .from("assessment_questions")
        .select(
          `
            id,
            assessment_id,
            question_number,
            title,
            description,
            starter_code,
            difficulty,
            created_at
          `
        )
        .eq("assessment_id", assessmentId)
        .order("question_number", {
          ascending: true,
        });

      if (questionError) {
        throw questionError;
      }

      const loadedQuestions =
        (questionData ?? []) as AssessmentQuestion[];

      /*
       * ========================================================
       * LOAD OPTIONS
       *
       * 20 questions × 4 options = 80 rows
       * ========================================================
       */

      const questionIds =
        loadedQuestions.map(
          (question) => question.id
        );

      let loadedOptions: AssessmentOption[] = [];

      if (questionIds.length > 0) {
        const {
          data: optionData,
          error: optionError,
        } = await supabase
          .from("assessment_question_options")
          .select(
            `
              id,
              question_id,
              option_label,
              option_text,
              is_correct,
              created_at
            `
          )
          .in(
            "question_id",
            questionIds
          )
          .order("option_label", {
            ascending: true,
          });

        if (optionError) {
          throw optionError;
        }

        loadedOptions =
          (optionData ?? []) as AssessmentOption[];
      }

      /*
       * ========================================================
       * CREATE OPTION MAP
       * ========================================================
       */

      const optionMap: Record<
        string,
        AssessmentOption[]
      > = {};

      loadedOptions.forEach((option) => {
        if (!optionMap[option.question_id]) {
          optionMap[option.question_id] = [];
        }

        optionMap[option.question_id].push(option);
      });

      /*
       * ========================================================
       * SET STATE
       * ========================================================
       */

      const loadedAssessment =
        assessmentData as Assessment;

      setAssessment(
        loadedAssessment
      );

      setQuestions(
        loadedQuestions
      );

      setOptions(
        optionMap
      );

      /*
       * ========================================================
       * TIMER
       * ========================================================
       */

      const duration =
        Number(
          loadedAssessment.duration_minutes
        ) || 60;

      setTimeLeft(
        duration * 60
      );

    } catch (err) {
      console.error(
        "Assessment loading error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load assessment."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ============================================================
   * TIMER
   * ============================================================
   */

  useEffect(() => {
    if (
      loading ||
      timeLeft <= 0 ||
      submitting ||
      hasSubmitted.current
    ) {
      return;
    }

    const timer =
      window.setInterval(() => {
        setTimeLeft((current) => {
          if (current <= 1) {
            window.clearInterval(
              timer
            );

            if (!hasSubmitted.current) {
              void handleSubmit(true);
            }

            return 0;
          }

          return current - 1;
        });
      }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    loading,
    submitting,
  ]);

  /*
   * ============================================================
   * CURRENT QUESTION
   * ============================================================
   */

  const question =
    questions[currentQuestion];

  const currentOptions =
    question
      ? options[question.id] ?? []
      : [];

  /*
   * ============================================================
   * TIMER FORMAT
   * ============================================================
   */

  const formattedTime =
    useMemo(() => {
      const minutes =
        Math.floor(
          timeLeft / 60
        );

      const seconds =
        timeLeft % 60;

      return `${String(
        minutes
      ).padStart(2, "0")}:${String(
        seconds
      ).padStart(2, "0")}`;
    }, [timeLeft]);

  const timerDanger =
    timeLeft <= 300;

  /*
   * ============================================================
   * ANSWER
   * ============================================================
   */

  function handleAnswerChange(
    optionId: string
  ) {
    if (
      !question ||
      hasSubmitted.current ||
      submitting
    ) {
      return;
    }

    setAnswers((current) => ({
      ...current,
      [question.id]:
        optionId,
    }));
  }

  /*
   * ============================================================
   * NAVIGATION
   * ============================================================
   */

  function goNext() {
    if (
      currentQuestion <
      questions.length - 1
    ) {
      setCurrentQuestion(
        (current) =>
          current + 1
      );
    }
  }

  function goPrevious() {
    if (
      currentQuestion > 0
    ) {
      setCurrentQuestion(
        (current) =>
          current - 1
      );
    }
  }

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  async function handleSubmit(
    automatic = false
  ) {
    if (!assessmentId) {
      setError(
        "Assessment ID is missing."
      );
      return;
    }

    if (
      hasSubmitted.current ||
      submitting
    ) {
      return;
    }

    /*
     * CONFIRMATION
     */

    if (!automatic) {
      const unanswered =
        questions.filter(
          (item) =>
            !answers[item.id]
        ).length;

      const message =
        unanswered > 0
          ? `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`
          : "Are you sure you want to submit your assessment?";

      const confirmed =
        window.confirm(
          message
        );

      if (!confirmed) {
        return;
      }
    }

    try {
      setSubmitting(true);
      setError("");

      /*
       * ========================================================
       * AUTH
       * ========================================================
       */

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

      /*
       * ========================================================
       * FIND APPLICATION ASSESSMENT
       * ========================================================
       */

      const {
        data: assignment,
        error: assignmentError,
      } = await supabase
        .from(
          "application_assessments"
        )
        .select(
          `
            id,
            application_id,
            assessment_id,
            status,
            score,
            submitted_at,
            created_at
          `
        )
        .eq(
          "assessment_id",
          assessmentId
        )
        .eq(
          "status",
          "not_started"
        )
        .order(
          "created_at",
          {
            ascending: false,
          }
        )
        .limit(1)
        .maybeSingle();

      if (assignmentError) {
        throw assignmentError;
      }

      if (!assignment) {
        throw new Error(
          "No active assessment assignment was found for this assessment."
        );
      }

      /*
       * Prevent duplicate submission
       */

      hasSubmitted.current =
        true;

      /*
       * ========================================================
       * CALCULATE SCORE
       * ========================================================
       */

      let correctAnswers = 0;

      questions.forEach(
        (item) => {
          const selectedId =
            answers[item.id];

          if (!selectedId) {
            return;
          }

          const questionOptions =
            options[item.id] ??
            [];

          const selectedOption =
            questionOptions.find(
              (option) =>
                option.id ===
                selectedId
            );

          if (
            selectedOption?.is_correct ===
            true
          ) {
            correctAnswers++;
          }
        }
      );

      const totalQuestions =
        questions.length;

      const percentage =
        totalQuestions > 0
          ? Math.round(
              (correctAnswers /
                totalQuestions) *
                100
            )
          : 0;

      const passingScore =
        Number(
          assessment?.passing_score
        ) || 60;

      const passed =
        percentage >=
        passingScore;

      /*
       * ========================================================
       * SAVE ANSWERS
       * ========================================================
       */

      const answerRows =
        questions.map(
          (item) => ({
            application_assessment_id:
              assignment.id,

            question_id:
              item.id,

            selected_option_id:
              answers[
                item.id
              ] ?? null,
          })
        );

      /*
       * Remove old answers first
       */

      const {
        error: deleteError,
      } = await supabase
        .from(
          "assessment_answers"
        )
        .delete()
        .eq(
          "application_assessment_id",
          assignment.id
        );

      if (deleteError) {
        throw deleteError;
      }

      /*
       * Insert answers
       */

      if (
        answerRows.length > 0
      ) {
        const {
          error:
            answerError,
        } = await supabase
          .from(
            "assessment_answers"
          )
          .insert(
            answerRows
          );

        if (answerError) {
          throw answerError;
        }
      }

      /*
       * ========================================================
       * UPDATE APPLICATION ASSESSMENT
       * ========================================================
       */

      const now =
        new Date().toISOString();

      const {
        error:
          assignmentUpdateError,
      } = await supabase
        .from(
          "application_assessments"
        )
        .update({
          status:
            "completed",
          score:
            percentage,
          submitted_at:
            now,
        })
        .eq(
          "id",
          assignment.id
        );

      if (
        assignmentUpdateError
      ) {
        throw assignmentUpdateError;
      }

      /*
       * ========================================================
       * OPTIONAL ATTEMPT HISTORY
       * ========================================================
       */

      const attemptRows =
        questions.map(
          (item) => {
            const selectedId =
              answers[
                item.id
              ] ?? null;

            const questionOptions =
              options[
                item.id
              ] ?? [];

            const selectedOption =
              questionOptions.find(
                (option) =>
                  option.id ===
                  selectedId
              );

            return {
              assessment_id:
                assessmentId,

              candidate_id:
                user.id,

              question_id:
                item.id,

              language:
                "multiple-choice",

              submitted_code:
                selectedId ?? "",

              score:
                selectedOption
                  ?.is_correct
                  ? 100
                  : 0,

              passed:
                passed,

              started_at:
                now,

              submitted_at:
                now,
            };
          }
        );

      if (
        attemptRows.length > 0
      ) {
        const {
          error:
            attemptError,
        } = await supabase
          .from(
            "assessment_attempts"
          )
          .insert(
            attemptRows
          );

        /*
         * Attempt history is optional.
         * Do not block the result if RLS
         * prevents this insert.
         */

        if (
          attemptError
        ) {
          console.warn(
            "Assessment attempt history could not be saved:",
            attemptError
          );
        }
      }

      /*
       * ========================================================
       * GO TO RESULT PAGE
       * ========================================================
       */

      navigate(
        `/candidate/assessment-result/${assessmentId}`,
        {
          replace: true,
        }
      );

    } catch (err) {
      console.error(
        "Assessment submission error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit assessment."
      );

      hasSubmitted.current =
        false;

    } finally {
      setSubmitting(false);
    }
  }

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] text-white">
        <div className="text-center">

          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />

          <p className="text-slate-400">
            Loading assessment...
          </p>

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (
    error ||
    !assessment
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6 text-white">

        <div className="w-full max-w-lg rounded-3xl border border-red-500/20 bg-[#081225] p-8 text-center shadow-2xl">

          <div className="mb-5 text-5xl">
            ⚠️
          </div>

          <h1 className="text-2xl font-bold">
            Unable to load assessment
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {error ||
              "Assessment could not be found."}
          </p>

          <Link
            to="/candidate/applications"
            className="mt-7 inline-block rounded-xl bg-cyan-600 px-6 py-3 text-sm font-semibold transition hover:bg-cyan-500"
          >
            Back to Applications
          </Link>

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * NO QUESTIONS
   * ============================================================
   */

  if (
    questions.length === 0
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] px-6 text-white">

        <div className="text-center">

          <div className="mb-4 text-5xl">
            🧠
          </div>

          <h1 className="text-2xl font-bold">
            No questions found
          </h1>

          <p className="mt-3 text-slate-400">
            This assessment does not
            contain any questions yet.
          </p>

          <Link
            to="/candidate/applications"
            className="mt-6 inline-block rounded-xl bg-cyan-600 px-6 py-3 font-semibold"
          >
            Back to Applications
          </Link>

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * MAIN DATA
   * ============================================================
   */

  const answeredCount =
    questions.filter(
      (item) =>
        Boolean(
          answers[item.id]
        )
    ).length;

  const progress =
    Math.round(
      ((currentQuestion + 1) /
        questions.length) *
        100
    );

  /*
   * ============================================================
   * MAIN UI
   * ============================================================
   */

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/95 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">

          <Link
            to="/candidate"
            className="text-xl font-black sm:text-2xl"
          >
            HireFlow{" "}
            <span className="text-cyan-400">
              AI
            </span>
          </Link>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Time Remaining
              </p>

              <p
                className={`font-mono text-xl font-black ${
                  timerDanger
                    ? "text-red-400"
                    : "text-cyan-400"
                }`}
              >
                {formattedTime}
              </p>

            </div>

            <div
              className={`rounded-2xl border px-4 py-2 font-mono font-bold sm:hidden ${
                timerDanger
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
              }`}
            >
              {formattedTime}
            </div>

          </div>
        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">

        {/* TITLE */}

        <div className="mb-8">

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
                Technical Assessment
              </p>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {assessment.title}
              </h1>

              {assessment.description && (
                <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
                  {assessment.description}
                </p>
              )}

            </div>

            <div className="flex gap-2">

              <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-bold uppercase text-violet-300">
                {assessment.difficulty ??
                  "Medium"}
              </span>

              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold uppercase text-cyan-300">
                {questions.length} Questions
              </span>

            </div>

          </div>
        </div>

        {/* MOBILE TIMER */}

        <div
          className={`mb-5 rounded-2xl border p-4 sm:hidden ${
            timerDanger
              ? "border-red-500/30 bg-red-500/10"
              : "border-cyan-400/20 bg-cyan-400/10"
          }`}
        >

          <div className="flex items-center justify-between">

            <span className="text-sm font-semibold text-slate-300">
              Time remaining
            </span>

            <span
              className={`font-mono text-xl font-black ${
                timerDanger
                  ? "text-red-400"
                  : "text-cyan-300"
              }`}
            >
              {formattedTime}
            </span>

          </div>

        </div>

        {/* PROGRESS */}

        <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">

          <div className="mb-3 flex items-center justify-between">

            <div>

              <p className="text-sm font-bold text-white">
                Question{" "}
                {currentQuestion + 1}{" "}
                of{" "}
                {questions.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {answeredCount} answered
              </p>

            </div>

            <p className="text-sm font-bold text-cyan-400">
              {progress}%
            </p>

          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">

            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-300"
              style={{
                width:
                  `${progress}%`,
              }}
            />

          </div>

        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

          {/* QUESTION */}

          <section>

            <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5 shadow-2xl sm:p-8">

              <div className="mb-7 flex items-start justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 font-black text-cyan-300">
                    {question.question_number}
                  </div>

                  <div>

                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                      Question{" "}
                      {question.question_number}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Multiple Choice
                    </p>

                  </div>
                </div>

                {question.difficulty && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {question.difficulty}
                  </span>
                )}

              </div>

              {/* QUESTION TITLE */}

              <h2 className="text-xl font-bold leading-8 text-white sm:text-2xl">
                {question.title}
              </h2>

              {question.description && (
                <p className="mt-4 text-sm leading-7 text-slate-400">
                  {question.description}
                </p>
              )}

              {/* OPTIONS */}

              <div className="mt-8 space-y-3">

                {currentOptions.map(
                  (option) => {

                    const selected =
                      answers[
                        question.id
                      ] ===
                      option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleAnswerChange(
                            option.id
                          )
                        }
                        disabled={
                          submitting
                        }
                        className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? "border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_30px_rgba(34,211,238,0.08)]"
                            : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]"
                        } disabled:cursor-not-allowed disabled:opacity-70`}
                      >

                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-black transition ${
                            selected
                              ? "border-cyan-400 bg-cyan-400 text-slate-950"
                              : "border-white/10 bg-white/5 text-slate-400 group-hover:border-cyan-400/30 group-hover:text-cyan-300"
                          }`}
                        >
                          {
                            option.option_label
                          }
                        </span>

                        <span
                          className={`pt-2 text-sm leading-6 ${
                            selected
                              ? "font-semibold text-white"
                              : "text-slate-300"
                          }`}
                        >
                          {
                            option.option_text
                          }
                        </span>

                        {selected && (
                          <span className="ml-auto pt-2 text-cyan-400">
                            ✓
                          </span>
                        )}

                      </button>
                    );
                  }
                )}

              </div>

              {currentOptions.length ===
                0 && (
                <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm text-amber-300">
                  No answer options have
                  been added for this
                  question.
                </div>
              )}

              {/* NAVIGATION */}

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-6">

                <button
                  type="button"
                  onClick={
                    goPrevious
                  }
                  disabled={
                    currentQuestion ===
                      0 ||
                    submitting
                  }
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ← Previous
                </button>

                {currentQuestion <
                questions.length -
                  1 ? (
                  <button
                    type="button"
                    onClick={
                      goNext
                    }
                    disabled={
                      submitting
                    }
                    className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      void handleSubmit(
                        false
                      )
                    }
                    disabled={
                      submitting
                    }
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-black text-slate-950 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit Assessment ✓"}
                  </button>
                )}

              </div>

              {/* SUBMIT ERROR */}

              {error && (
                <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

            </div>

          </section>

          {/* QUESTION NAVIGATOR */}

          <aside>

            <div className="sticky top-24 rounded-3xl border border-white/10 bg-white/[0.03] p-5">

              <div className="mb-5">

                <p className="text-sm font-black text-white">
                  Questions
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Click any question to
                  navigate
                </p>

              </div>

              <div className="grid grid-cols-5 gap-2">

                {questions.map(
                  (
                    item,
                    index
                  ) => {

                    const answered =
                      Boolean(
                        answers[
                          item.id
                        ]
                      );

                    const active =
                      index ===
                      currentQuestion;

                    return (
                      <button
                        key={
                          item.id
                        }
                        type="button"
                        onClick={() =>
                          setCurrentQuestion(
                            index
                          )
                        }
                        disabled={
                          submitting
                        }
                        className={`flex h-10 items-center justify-center rounded-xl text-xs font-black transition ${
                          active
                            ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20"
                            : answered
                            ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                            : "border border-white/10 bg-white/[0.03] text-slate-500 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        {index +
                          1}
                      </button>
                    );
                  }
                )}

              </div>

              <div className="mt-6 space-y-3 border-t border-white/10 pt-5">

                <div className="flex items-center gap-2 text-xs text-slate-500">

                  <span className="h-3 w-3 rounded bg-cyan-500" />

                  Current

                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">

                  <span className="h-3 w-3 rounded border border-emerald-400/30 bg-emerald-400/10" />

                  Answered

                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">

                  <span className="h-3 w-3 rounded border border-white/10 bg-white/[0.03]" />

                  Not answered

                </div>

              </div>

              <div className="mt-6 rounded-2xl border border-violet-400/10 bg-violet-400/5 p-4">

                <p className="text-xs leading-5 text-slate-400">

                  Passing score:{" "}

                  <span className="font-bold text-violet-300">

                    {assessment.passing_score ??
                      60}
                    %

                  </span>

                </p>

                <p className="mt-2 text-xs leading-5 text-slate-500">

                  You can review your
                  answers before
                  submitting.

                </p>

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default Assessment;