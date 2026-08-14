import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

type Question = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
};

const questions: Question[] = [
  {
    id: 1,
    question:
      "What is the time complexity of binary search on a sorted array?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    correctAnswer: 1,
  },
  {
    id: 2,
    question:
      "Which data structure follows the FIFO principle?",
    options: ["Stack", "Tree", "Queue", "Graph"],
    correctAnswer: 2,
  },
  {
    id: 3,
    question:
      "Which keyword is used to declare a constant in JavaScript?",
    options: ["var", "let", "const", "static"],
    correctAnswer: 2,
  },
  {
    id: 4,
    question:
      "Which HTTP status code means 'Not Found'?",
    options: ["200", "301", "404", "500"],
    correctAnswer: 2,
  },
  {
    id: 5,
    question:
      "Which SQL command is used to retrieve data?",
    options: ["INSERT", "SELECT", "UPDATE", "DELETE"],
    correctAnswer: 1,
  },
  {
    id: 6,
    question:
      "Which concept allows a class to have multiple forms?",
    options: [
      "Encapsulation",
      "Inheritance",
      "Polymorphism",
      "Abstraction",
    ],
    correctAnswer: 2,
  },
  {
    id: 7,
    question:
      "What does API stand for?",
    options: [
      "Application Programming Interface",
      "Advanced Programming Input",
      "Application Process Integration",
      "Automated Program Interface",
    ],
    correctAnswer: 0,
  },
  {
    id: 8,
    question:
      "Which of these is NOT a JavaScript primitive type?",
    options: [
      "String",
      "Boolean",
      "Integer",
      "Undefined",
    ],
    correctAnswer: 2,
  },
  {
    id: 9,
    question:
      "Which data structure is commonly used for DFS?",
    options: [
      "Stack",
      "Queue",
      "Heap",
      "Hash table",
    ],
    correctAnswer: 0,
  },
  {
    id: 10,
    question:
      "What does SQL stand for?",
    options: [
      "Structured Query Language",
      "System Query Logic",
      "Structured Question Language",
      "Sequential Query Language",
    ],
    correctAnswer: 0,
  },
];

const TOTAL_TIME = 10 * 60;

function CodingAssessment() {
  const navigate = useNavigate();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [submitted, setSubmitted] = useState(false);

  const question = questions[currentQuestion];

  useEffect(() => {
    if (submitted) return;

    if (timeLeft <= 0) {
      setSubmitted(true);
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [timeLeft, submitted]);

  const score = useMemo(() => {
    return questions.reduce((total, item) => {
      return total +
        (answers[item.id] === item.correctAnswer ? 1 : 0);
    }, 0);
  }, [answers]);

  const percentage = Math.round(
    (score / questions.length) * 100
  );

  const passed = percentage >= 60;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  const handleAnswer = (answerIndex: number) => {
    setAnswers((previous) => ({
      ...previous,
      [question.id]: answerIndex,
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);
    }
  };

  const submitAssessment = () => {
    setSubmitted(true);

    localStorage.setItem(
      "hireflow_assessment_result",
      JSON.stringify({
        score,
        total: questions.length,
        percentage,
        passed,
        completedAt: new Date().toISOString(),
      })
    );
  };

  const restartAssessment = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setTimeLeft(TOTAL_TIME);
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#05030f] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[-100px] top-[-100px] h-96 w-96 rounded-full bg-fuchsia-500/20 blur-[130px]" />
          <div className="absolute right-[-100px] top-1/3 h-96 w-96 rounded-full bg-cyan-400/20 blur-[130px]" />
          <div className="absolute bottom-[-150px] left-1/3 h-96 w-96 rounded-full bg-violet-500/20 blur-[130px]" />
        </div>

        <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
            <Link
              to="/candidate"
              className="text-2xl font-black"
            >
              HireFlow{" "}
              <span className="text-cyan-400">AI</span>
            </Link>

            <Link
              to="/candidate"
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-2 text-sm text-slate-300 hover:bg-white/10"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <main className="relative z-10 flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-12">
          <div className="w-full max-w-3xl rounded-[2rem] border border-white/10 bg-white/[0.05] p-8 text-center shadow-2xl backdrop-blur-2xl sm:p-12">
            <div
              className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full text-4xl ${
                passed
                  ? "bg-cyan-400/10 text-cyan-300"
                  : "bg-rose-400/10 text-rose-300"
              }`}
            >
              {passed ? "✓" : "!"}
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-cyan-400">
              Assessment Complete
            </p>

            <h1 className="mt-3 text-4xl font-black">
              {passed
                ? "Congratulations!"
                : "Keep Practicing!"}
            </h1>

            <p className="mt-3 text-slate-400">
              Your technical assessment has been evaluated.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-6">
                <p className="text-3xl font-black text-fuchsia-300">
                  {score}/{questions.length}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Score
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-6">
                <p className="text-3xl font-black text-cyan-300">
                  {percentage}%
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Percentage
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 p-6">
                <p
                  className={`text-3xl font-black ${
                    passed
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {passed ? "PASS" : "FAIL"}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Result
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm text-slate-400">
              Passing score:{" "}
              <span className="font-bold text-white">
                60%
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={restartAssessment}
                className="rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-7 py-3 font-bold transition hover:scale-105"
              >
                Retake Assessment
              </button>

              <button
                onClick={() =>
                  navigate("/candidate")
                }
                className="rounded-xl border border-white/10 bg-white/5 px-7 py-3 font-bold text-slate-300 hover:bg-white/10"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05030f] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[130px]" />
        <div className="absolute right-[-120px] top-1/4 h-[500px] w-[500px] rounded-full bg-cyan-400/15 blur-[150px]" />
        <div className="absolute bottom-[-150px] left-1/3 h-[400px] w-[400px] rounded-full bg-violet-500/15 blur-[130px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/candidate"
            className="text-2xl font-black"
          >
            HireFlow{" "}
            <span className="text-cyan-400">AI</span>
          </Link>

          <Link
            to="/candidate"
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2 text-sm text-slate-300 hover:bg-white/10"
          >
            Exit
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-fuchsia-400">
              Technical Assessment
            </p>

            <h1 className="mt-2 text-4xl font-black">
              Full Stack Developer Test
            </h1>

            <p className="mt-2 text-slate-400">
              Evaluate your programming and computer science fundamentals.
            </p>
          </div>

          <div
            className={`rounded-2xl border px-6 py-4 text-center backdrop-blur-xl ${
              timeLeft <= 60
                ? "border-rose-400/40 bg-rose-400/10 text-rose-300"
                : "border-white/10 bg-white/[0.05]"
            }`}
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Time Remaining
            </p>

            <p className="mt-1 text-3xl font-black">
              {formattedTime}
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-slate-400">
              Question {currentQuestion + 1} of{" "}
              {questions.length}
            </span>

            <span className="text-cyan-400">
              {Object.keys(answers).length} answered
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 transition-all"
              style={{
                width: `${
                  ((currentQuestion + 1) /
                    questions.length) *
                  100
                }%`,
              }}
            />
          </div>
        </div>

        {/* Question */}
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-8 shadow-2xl backdrop-blur-2xl">
          <span className="inline-flex rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-4 py-2 text-xs font-bold text-fuchsia-300">
            QUESTION {currentQuestion + 1}
          </span>

          <h2 className="mt-6 text-2xl font-black leading-relaxed">
            {question.question}
          </h2>

          <div className="mt-8 space-y-3">
            {question.options.map((option, index) => {
              const selected =
                answers[question.id] === index;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    handleAnswer(index)
                  }
                  className={`group flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition ${
                    selected
                      ? "border-cyan-400/60 bg-cyan-400/10"
                      : "border-white/10 bg-black/20 hover:border-violet-400/40 hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-bold ${
                      selected
                        ? "border-cyan-400 bg-cyan-400 text-black"
                        : "border-white/10 bg-white/5 text-slate-400"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span
                    className={
                      selected
                        ? "font-semibold text-white"
                        : "text-slate-300"
                    }
                  >
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
              className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Previous
            </button>

            {currentQuestion ===
            questions.length - 1 ? (
              <button
                type="button"
                onClick={submitAssessment}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 px-7 py-3 font-black text-black transition hover:scale-105"
              >
                Submit Assessment ✓
              </button>
            ) : (
              <button
                type="button"
                onClick={nextQuestion}
                className="rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-7 py-3 font-black transition hover:scale-105"
              >
                Next Question →
              </button>
            )}
          </div>
        </section>

        {/* Navigator */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
          <p className="mb-4 text-sm font-bold text-slate-300">
            Question Navigator
          </p>

          <div className="flex flex-wrap gap-2">
            {questions.map((item, index) => {
              const answered =
                answers[item.id] !== undefined;

              const active =
                index === currentQuestion;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setCurrentQuestion(index)
                  }
                  className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                    active
                      ? "bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-black"
                      : answered
                      ? "bg-emerald-400/15 text-emerald-300"
                      : "bg-white/5 text-slate-500 hover:bg-white/10"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default CodingAssessment;