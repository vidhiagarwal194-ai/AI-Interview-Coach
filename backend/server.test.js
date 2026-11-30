const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer, criteriaFor } = require("./server");

const question = "How would you approach debugging a production issue you cannot reproduce locally?";
const cases = [
  {
    answer: "I would restart the service and hope it works.",
    score: 2.4,
    performanceLabel: "Needs improvement",
    strength: "Identifies a possible temporary mitigation",
    weakness: "Does not gather evidence or isolate the root cause"
  },
  {
    answer: "I would check production logs and recent deployments, then try to reproduce the issue.",
    score: 6.2,
    performanceLabel: "Developing",
    strength: "Checks logs and recent changes",
    weakness: "Does not explain safe verification or monitoring after a fix"
  },
  {
    answer: "I would correlate user reports with timestamps, request IDs, traces, and production metrics. I would compare recent deployments and configuration, reproduce the environment safely, form a testable hypothesis, and use targeted observability to isolate the cause. After a fix, I would add a regression test, deploy gradually, monitor key metrics, and document the incident.",
    score: 9.4,
    performanceLabel: "Excellent",
    strength: "Uses correlated telemetry and a safe verification plan",
    weakness: "Could mention who owns follow-up actions"
  }
];

function modelEvaluation(example) {
  const criteria = criteriaFor("Technical");
  return {
    score: example.score,
    performanceLabel: example.performanceLabel,
    criterionScores: Object.fromEntries(criteria.map((criterion, index) => [criterion, Math.max(0, Math.min(10, example.score - index * 0.2))])),
    strengths: [example.strength],
    weaknesses: [example.weakness],
    accuracy: `Assessment tied to this answer: ${example.strength}.`,
    relevance: "The response addresses production debugging.",
    completeness: example.weakness,
    communication: "The answer is understandable.",
    improvementSuggestion: `Address this gap: ${example.weakness}.`,
    improvedAnswer: `A stronger response would include the following: ${example.strength}.`,
    recommendedTopics: ["Incident response", "Observability"]
  };
}

async function withServer(options, callback) {
  const server = createServer(options);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test("passes full interview context and preserves distinct answer evaluations", async () => {
  const calls = [];
  let callIndex = 0;
  await withServer({
    apiKey: "test-key-not-a-real-secret",
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      const evaluation = modelEvaluation(cases[callIndex++]);
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(evaluation) }] } }] })
      };
    }
  }, async baseUrl => {
    const results = [];
    for (const example of cases) {
      const response = await fetch(`${baseUrl}/api/evaluate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: "Site Reliability Engineer",
          interviewType: "Technical",
          difficulty: "Advanced",
          experienceLevel: "Experienced",
          skills: ["Observability", "Incident response"],
          criteria: criteriaFor("Technical"),
          question,
          answer: example.answer
        })
      });
      assert.equal(response.status, 200);
      results.push(await response.json());
    }

    assert.deepEqual(results.map(result => result.score), [2.4, 6.2, 9.4]);
    assert.notEqual(results[0].strengths[0], results[2].strengths[0]);
    assert.notEqual(results[0].weaknesses[0], results[2].weaknesses[0]);
    assert.equal(calls.length, 3);
    for (let index = 0; index < calls.length; index++) {
      assert.equal(calls[index].url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
      assert.equal(calls[index].options.headers["x-goog-api-key"], "test-key-not-a-real-secret");
      const providerRequest = JSON.parse(calls[index].options.body);
      const prompt = providerRequest.contents[0].parts[0].text;
      const contextJson = prompt.split("Interview context (JSON):\n")[1];
      const context = JSON.parse(contextJson);
      assert.equal(context.jobRole, "Site Reliability Engineer");
      assert.equal(context.interviewType, "Technical");
      assert.equal(context.difficulty, "Advanced");
      assert.equal(context.experienceLevel, "Experienced");
      assert.equal(context.question, question);
      assert.equal(context.submittedAnswer, cases[index].answer);
      assert.deepEqual(context.evaluationCriteria, criteriaFor("Technical"));
      assert.equal(providerRequest.generationConfig.responseMimeType, "application/json");
      assert.equal(providerRequest.generationConfig.temperature, undefined);
      assert.deepEqual(providerRequest.generationConfig.responseSchema.required, [
        "score", "performanceLabel", "criterionScores", "strengths", "weaknesses", "accuracy",
        "relevance", "completeness", "communication", "improvementSuggestion", "improvedAnswer", "recommendedTopics"
      ]);
    }
  });
});

test("returns a clear configuration error without fabricating a score", async () => {
  await withServer({ apiKey: "" }, async baseUrl => {
    const response = await fetch(`${baseUrl}/api/evaluate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, answer: "A submitted answer" })
    });
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.match(body.error, /GEMINI_API_KEY/);
    assert.equal("score" in body, false);
  });
});

test("reports Gemini HTTP details without logging or returning the API key", async () => {
  const apiKey = "test-key-that-must-never-be-logged";
  const originalError = console.error;
  let logs = "";
  console.error = (...args) => { logs += args.join(" "); };

  try {
    await withServer({
      apiKey,
      fetchImpl: async (url, options) => {
        assert.equal(new URL(url).search, "");
        assert.equal(options.headers["x-goog-api-key"], apiKey);
        return {
          ok: false,
          status: 403,
          statusText: "Forbidden",
          json: async () => ({
            error: {
              code: 403,
              status: "PERMISSION_DENIED",
              message: `API key ${apiKey} was rejected.`
            }
          })
        };
      }
    }, async baseUrl => {
      const response = await fetch(`${baseUrl}/api/evaluate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: "Engineer", interviewType: "Technical", difficulty: "Beginner", experienceLevel: "Student",
          skills: [], criteria: criteriaFor("Technical"), question, answer: "An answer with details."
        })
      });
      const body = await response.json();
      assert.equal(response.status, 502);
      assert.match(body.error, /HTTP 403/);
      assert.equal(body.error.includes(apiKey), false);
      assert.equal("score" in body, false);
    });
  } finally {
    console.error = originalError;
  }

  assert.match(logs, /403/);
  assert.match(logs, /PERMISSION_DENIED/);
  assert.equal(logs.includes(apiKey), false);
});

test("serves the frontend and an explicit AI configuration health status", async () => {
  await withServer({ apiKey: "" }, async baseUrl => {
    const [pageResponse, scriptResponse, healthResponse] = await Promise.all([
      fetch(baseUrl),
      fetch(`${baseUrl}/js/main.js`),
      fetch(`${baseUrl}/api/health`)
    ]);
    assert.equal(pageResponse.status, 200);
    assert.match(await pageResponse.text(), /InterviewIQ/);
    assert.equal(scriptResponse.status, 200);
    assert.match(await scriptResponse.text(), /async function submitAnswer/);
    assert.deepEqual(await healthResponse.json(), { status: "ok", aiConfigured: false });
  });
});

test("does not return successful feedback when Gemini fails or returns invalid JSON", async t => {
  await t.test("provider error", async () => {
    await withServer({
      apiKey: "test-key",
      fetchImpl: async () => ({ ok: false, status: 429, json: async () => ({}) })
    }, async baseUrl => {
      const response = await fetch(`${baseUrl}/api/evaluate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: "Engineer", interviewType: "Technical", difficulty: "Beginner", experienceLevel: "Student",
          skills: [], criteria: criteriaFor("Technical"), question, answer: "An answer with details."
        })
      });
      const body = await response.json();
      assert.equal(response.status, 502);
      assert.match(body.error, /not scored or saved/);
      assert.equal("score" in body, false);
    });
  });

  await t.test("malformed model response", async () => {
    await withServer({
      apiKey: "test-key",
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: "not JSON" }] } }] }) })
    }, async baseUrl => {
      const response = await fetch(`${baseUrl}/api/evaluate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: "Engineer", interviewType: "Technical", difficulty: "Beginner", experienceLevel: "Student",
          skills: [], criteria: criteriaFor("Technical"), question, answer: "An answer with details."
        })
      });
      const body = await response.json();
      assert.equal(response.status, 502);
      assert.match(body.error, /unusable evaluation/);
      assert.equal("score" in body, false);
    });
  });

  await t.test("markdown fenced JSON response", async () => {
    const evaluation = modelEvaluation(cases[2]);
    await withServer({
      apiKey: "test-key",
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: `Here is the evaluation:\n\`\`\`json\n${JSON.stringify(evaluation)}\n\`\`\`` }] } }] })
      })
    }, async baseUrl => {
      const response = await fetch(`${baseUrl}/api/evaluate`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: "Engineer", interviewType: "Technical", difficulty: "Beginner", experienceLevel: "Student",
          skills: [], criteria: criteriaFor("Technical"), question, answer: cases[2].answer
        })
      });
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.improvedAnswer, `A stronger response would include the following: ${cases[2].strength}.`);
      assert.equal(body.accuracy, `Assessment tied to this answer: ${cases[2].strength}.`);
      assert.equal("improvedSampleAnswer" in body, false);
    });
  });
});
