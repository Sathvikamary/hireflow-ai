import { createClient } from "@supabase/supabase-js";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type TestCase = {
  input: string;
  expected: string;
};

type RequestBody = {
  code: string;
  language: string;
  testCases: TestCase[];
};

type PistonResponse = {
  run?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    code?: number;
    signal?: string | null;
  };
  message?: string;
};

const LANGUAGE_MAP: Record<
  string,
  {
    language: string;
    version: string;
  }
> = {
  javascript: {
    language: "javascript",
    version: "18.15.0",
  },

  typescript: {
    language: "typescript",
    version: "5.0.3",
  },

  python: {
    language: "python",
    version: "3.10.0",
  },

  java: {
    language: "java",
    version: "15.0.2",
  },

  "c++": {
    language: "c++",
    version: "10.2.0",
  },

  cpp: {
    language: "c++",
    version: "10.2.0",
  },

  c: {
    language: "c",
    version: "10.2.0",
  },
};

function normalize(value: string): string {
  return value
    .trim()
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ");
}

function getLanguage(language: string) {
  const normalized = language.trim().toLowerCase();

  return LANGUAGE_MAP[normalized] ?? null;
}

async function executeCode(
  code: string,
  language: string,
  version: string,
  input: string,
): Promise<PistonResponse> {
  const response = await fetch("https://emkc.org/api/v2/piston/execute", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      language,
      version,
      files: [
        {
          name:
            language === "java"
              ? "Main.java"
              : language === "typescript"
                ? "main.ts"
                : language === "python"
                  ? "main.py"
                  : language === "c++"
                    ? "main.cpp"
                    : language === "c"
                      ? "main.c"
                      : "main.js",
          content: code,
        },
      ],
      stdin: input,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Code execution service returned ${response.status}: ${errorText}`,
    );
  }

  return await response.json();
}

Deno.serve(async (req) => {
  /*
   * ---------------------------------------------------------
   * CORS
   * ---------------------------------------------------------
   */

  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  /*
   * ---------------------------------------------------------
   * Only POST requests are accepted
   * ---------------------------------------------------------
   */

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({
        success: false,
        error: "Only POST requests are allowed.",
      }),
      {
        status: 405,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }

  try {
    /*
     * -------------------------------------------------------
     * Environment
     * -------------------------------------------------------
     */

    const supabaseUrl = Deno.env.get("SUPABASE_URL");

    const supabaseAnonKey = Deno.env.get(
      "SUPABASE_ANON_KEY",
    );

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        "Supabase environment variables are not configured.",
      );
    }

    /*
     * -------------------------------------------------------
     * Supabase client
     * -------------------------------------------------------
     */

    const supabase = createClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        global: {
          headers: {
            Authorization:
              req.headers.get("Authorization") ?? "",
          },
        },
      },
    );

    /*
     * -------------------------------------------------------
     * Authenticate user
     * -------------------------------------------------------
     */

    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Authentication required.",
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const token = authHeader.replace("Bearer ", "");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Invalid or expired authentication token.",
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    /*
     * -------------------------------------------------------
     * Read request
     * -------------------------------------------------------
     */

    const body = (await req.json()) as RequestBody;

    const code = body.code?.trim();
    const language = body.language?.trim();
    const testCases = body.testCases;

    /*
     * -------------------------------------------------------
     * Validate request
     * -------------------------------------------------------
     */

    if (!code) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Code is required.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    if (!language) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Programming language is required.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    if (
      !Array.isArray(testCases) ||
      testCases.length === 0
    ) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "At least one test case is required.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    /*
     * -------------------------------------------------------
     * Prevent excessively large submissions
     * -------------------------------------------------------
     */

    if (code.length > 50_000) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Code submission is too large.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    /*
     * -------------------------------------------------------
     * Maximum test cases
     * -------------------------------------------------------
     */

    if (testCases.length > 20) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "A maximum of 20 test cases is allowed.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    /*
     * -------------------------------------------------------
     * Resolve language
     * -------------------------------------------------------
     */

    const languageConfig = getLanguage(language);

    if (!languageConfig) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Unsupported programming language: ${language}`,
          supportedLanguages: Object.keys(LANGUAGE_MAP),
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    /*
     * -------------------------------------------------------
     * Execute every test case
     * -------------------------------------------------------
     */

    const results = [];

    for (let index = 0; index < testCases.length; index++) {
      const testCase = testCases[index];

      const input =
        typeof testCase.input === "string"
          ? testCase.input
          : String(testCase.input ?? "");

      const expected =
        typeof testCase.expected === "string"
          ? testCase.expected
          : String(testCase.expected ?? "");

      try {
        const execution = await executeCode(
          code,
          languageConfig.language,
          languageConfig.version,
          input,
        );

        const run = execution.run;

        const stdout = (run?.stdout ?? "").trim();

        const stderr = (run?.stderr ?? "").trim();

        const output =
          stdout ||
          run?.output ||
          "";

        const passed =
          run?.code === 0 &&
          normalize(output) === normalize(expected);

        results.push({
          testCase: index + 1,
          input,
          expected,
          actual: output,
          passed,
          error: stderr || null,
          exitCode: run?.code ?? null,
          signal: run?.signal ?? null,
        });
      } catch (error) {
        results.push({
          testCase: index + 1,
          input,
          expected,
          actual: "",
          passed: false,
          error:
            error instanceof Error
              ? error.message
              : "Unknown execution error.",
          exitCode: null,
          signal: null,
        });
      }
    }

    /*
     * -------------------------------------------------------
     * Calculate score
     * -------------------------------------------------------
     */

    const passedTests = results.filter(
      (result) => result.passed,
    ).length;

    const totalTests = results.length;

    const score =
      totalTests > 0
        ? Math.round((passedTests / totalTests) * 100)
        : 0;

    const allPassed =
      totalTests > 0 &&
      passedTests === totalTests;

    /*
     * -------------------------------------------------------
     * Return result
     * -------------------------------------------------------
     */

    return new Response(
      JSON.stringify({
        success: true,

        userId: user.id,

        language: languageConfig.language,

        score,

        passedTests,

        totalTests,

        allPassed,

        results,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    console.error("evaluate-code error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unexpected server error.",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }
});