const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createServer, criteriaFor } = require("../backend/server");

const source = fs.readFileSync(path.join(__dirname, "main.js"), "utf8");

function createClient({ fetchImpl = async () => ({
  ok: false,
  status: 503,
  headers: { get: () => "application/json" },
  text: async () => JSON.stringify({ error: "AI unavailable." })
}), answerText = "A sufficiently detailed answer." } = {}) {
  const values = new Map();
  const app = { innerHTML: "", insertAdjacentHTML(position, html) { this.feedback = html; } };
  const answerInput = { value: answerText, focus() {} };
  const answerStatus = { textContent: "", classList: { add() {}, remove() {} } };
  const session = {
    id: "session-1",
    userId: "user-1",
    role: "Site Reliability Engineer",
    type: "Technical",
    difficulty: "Advanced",
    experience: "Experienced",
    skills: ["Observability"],
    questions: [
      "How would you debug a production issue?",
      "How would you debug a production issue?",
      "How would you debug a production issue?"
    ],
    answers: [],
    status: "in_progress"
  };
  values.set("iq_currentUser", JSON.stringify({ id: "user-1", name: "Test User", email: "test@example.com" }));
  values.set("iq_activeInterview", JSON.stringify(session));
  values.set("iq_sessions", JSON.stringify([session]));

  const document = {
    getElementById(id) {
      if (id === "app") return app;
      if (id === "answerInput") return answerInput;
      if (id === "answerStatus") return answerStatus;
      return null;
    },
    querySelectorAll() { return []; },
    querySelector() { return null; }
  };
  const location = { hash: "#/home" };
  const window = { addEventListener() {}, scrollTo() {} };
  const context = vm.createContext({
    document,
    location,
    window,
    fetch: fetchImpl,
    localStorage: {
      getItem(key) { return values.get(key) || null; },
      setItem(key, value) { values.set(key, String(value)); }
    },
    setInterval() { return 1; },
    clearInterval() {},
    console: { error() {}, log() {} }
  });
  vm.runInContext(`${source}\nglobalThis.testHooks = { submitAnswer, dashboardPage, setupPage, analyticsPage, resultsPage, historyPage, savedPage, roadmapPage, skillGapPage, profilePage, settingsPage, skillPerformance, interviewTable };`, context);
  return { context, values, app, answerStatus, answerInput };
}

const criteria = ["Technical accuracy", "Problem-solving approach", "Completeness", "Relevance", "Communication and structure"];
const validEvaluation = {
  score: 8.1,
  performanceLabel: "Strong",
  criterionScores: Object.fromEntries(criteria.map(name => [name, 8])),
  strengths: ["Correlates production logs with the issue"],
  weaknesses: ["Does not mention safe rollout"],
  accuracy: "The debugging sequence is sound.",
  relevance: "Directly addresses the production incident.",
  completeness: "Post-fix monitoring is missing.",
  communication: "The steps are clearly sequenced.",
  improvementSuggestion: "Explain how you would roll out and monitor the fix.",
  improvedAnswer: "Correlate telemetry, test the fix safely, and monitor the rollout.",
  recommendedTopics: ["Observability"]
};

test("renders workspace pages with useful empty states, filters, and saved preferences", () => {
  const client = createClient();
  const user = JSON.parse(client.values.get("iq_currentUser"));
  client.values.set(`iq_preferences_${user.id}`, JSON.stringify({
    role: "Data Analyst",
    type: "Behavioral",
    difficulty: "Advanced",
    questionCount: 10,
    duration: 30,
    showAnswerTips: false
  }));
  client.values.set("iq_savedQuestions", JSON.stringify(["Describe a production incident and your response."]));
  client.values.set("iq_roadmapProgress", JSON.stringify({ [user.id]: [0] }));
  const session = {
    id: "history-session",
    userId: user.id,
    role: "Data Analyst",
    type: "Behavioral",
    difficulty: "Advanced",
    status: "completed",
    createdAt: "2026-01-01T00:00:00.000Z",
    score: 82,
    evaluationSource: "gemini",
    questions: ["Describe a production incident and your response."],
    answers: []
  };
  client.values.set("iq_sessions", JSON.stringify([session]));
  const pages = client.context.testHooks;

  assert.match(pages.dashboardPage(), /Continue interview/);
  assert.match(pages.setupPage(), /Data Analyst/);
  assert.match(pages.setupPage(), /Behavioral/);
  assert.match(pages.setupPage(), /30 min/);
  assert.match(pages.historyPage(), /historySearch/);
  assert.match(pages.historyPage(), /View report/);
  assert.match(pages.savedPage(), /savedSearch/);
  assert.match(pages.savedPage(), /Unsave/);
  assert.match(pages.roadmapPage(), /Beginner/);
  assert.match(pages.roadmapPage(), /Intermediate/);
  assert.match(pages.roadmapPage(), /Advanced/);
  assert.match(pages.roadmapPage(), /1\/9 complete/);
  assert.match(pages.analyticsPage(), /82%/);
  assert.match(pages.skillGapPage(), /skill profile/);
  assert.match(pages.profilePage(), /profileForm/);
  assert.match(pages.settingsPage(), /preferredQuestionCount/);
});

test("sends actual answer context and only saves validated AI feedback", async () => {
  let request;
  const client = createClient({
    answerText: "I would correlate logs and metrics, test a fix safely, and monitor deployment.",
    fetchImpl: async (url, options) => {
      request = { url, payload: JSON.parse(options.body) };
      return {
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        text: async () => JSON.stringify(validEvaluation)
      };
    }
  });

  await client.context.testHooks.submitAnswer(false);

  assert.equal(request.url, "/api/evaluate");
  assert.deepEqual(request.payload, {
    jobRole: "Site Reliability Engineer",
    interviewType: "Technical",
    difficulty: "Advanced",
    experienceLevel: "Experienced",
    skills: ["Observability"],
    criteria,
    question: "How would you debug a production issue?",
    answer: "I would correlate logs and metrics, test a fix safely, and monitor deployment."
  });
  const saved = JSON.parse(client.values.get("iq_activeInterview")).answers[0];
  assert.equal(saved.feedback.source, "gemini");
  assert.equal(saved.feedback.score, 8.1);
  assert.match(client.app.feedback, /Correlates production logs with the issue/);
});

test("does not save a failed evaluation and identifies legacy scores as non-AI", async () => {
  const client = createClient();
  await client.context.testHooks.submitAnswer(false);
  assert.equal(JSON.parse(client.values.get("iq_activeInterview")).answers.length, 0);
  assert.match(client.answerStatus.textContent, /not saved/i);
  assert.equal(client.answerInput.value, "A sufficiently detailed answer.");

  const legacySession = {
    id: "old-session",
    userId: "user-1",
    role: "Engineer",
    type: "Technical",
    difficulty: "Intermediate",
    status: "completed",
    score: 93,
    questions: ["Old question"],
    answers: [{ question: "Old question", answer: "Old answer", skipped: false, feedback: { score: 9.3, strengths: ["Generic strength"] } }]
  };
  client.values.set("iq_sessions", JSON.stringify([legacySession]));
  client.values.set("iq_latestResult", JSON.stringify(legacySession));

  assert.deepEqual(Array.from(client.context.testHooks.skillPerformance([legacySession])), []);
  assert.doesNotMatch(client.context.testHooks.interviewTable([legacySession]), /93%/);
  assert.doesNotMatch(client.context.testHooks.dashboardPage(), /93%/);
  assert.doesNotMatch(client.context.testHooks.analyticsPage(), /93%/);
  const report = client.context.testHooks.resultsPage();
  assert.match(report, /Legacy report — not AI-evaluated/);
  assert.match(report, /not shown or included in analytics/);
  assert.doesNotMatch(report, /9\.3\/10/);
});

test("shows provider errors and keeps the answer available for retry", async () => {
  const providerError = "Gemini API request failed (HTTP 403): PERMISSION_DENIED.";
  const client = createClient({
    answerText: "I would investigate the issue, test a fix safely, and monitor the rollout.",
    fetchImpl: async () => ({
      ok: false,
      status: 502,
      headers: { get: () => "application/json" },
      text: async () => JSON.stringify({ error: providerError })
    })
  });

  await client.context.testHooks.submitAnswer(false);

  assert.match(client.answerStatus.textContent, /HTTP 403/);
  assert.match(client.answerStatus.textContent, /PERMISSION_DENIED/);
  assert.equal(client.answerInput.value, "I would investigate the issue, test a fix safely, and monitor the rollout.");
  assert.equal(JSON.parse(client.values.get("iq_activeInterview")).answers.length, 0);
});

test("explains when the evaluation backend cannot be reached and retains the answer", async () => {
  const client = createClient({
    fetchImpl: async () => { throw new TypeError("fetch failed"); }
  });

  await client.context.testHooks.submitAnswer(false);

  assert.match(client.answerStatus.textContent, /Could not reach the InterviewIQ evaluation backend/);
  assert.equal(client.answerInput.value, "A sufficiently detailed answer.");
  assert.equal(JSON.parse(client.values.get("iq_activeInterview")).answers.length, 0);
});

test("explains an HTML/static-server response instead of reporting unreadable JSON", async () => {
  const client = createClient({
    fetchImpl: async () => ({
      ok: false,
      status: 404,
      headers: { get: () => "text/html; charset=utf-8" },
      text: async () => "<!doctype html><title>Not Found</title>"
    })
  });

  await client.context.testHooks.submitAnswer(false);

  assert.match(client.answerStatus.textContent, /static or outdated server/i);
  assert.match(client.answerStatus.textContent, /node backend\/server\.js/);
  assert.equal(JSON.parse(client.values.get("iq_activeInterview")).answers.length, 0);
});

test("completes three mocked provider evaluations through the API and saves each result", async () => {
  const examples = [
    { answer: "I would restart the service and hope it works.", score: 2.2, label: "Needs improvement", strength: "Suggests a temporary restart", weakness: "Does not gather evidence or isolate the cause" },
    { answer: "I would check production logs and recent deployments, then try to reproduce the issue.", score: 6.3, label: "Developing", strength: "Checks logs and recent changes", weakness: "Does not explain verification or post-fix monitoring" },
    { answer: "I would correlate reports with timestamps, traces, and metrics, compare recent changes, isolate the cause, test a fix safely, and monitor a gradual rollout.", score: 9.2, label: "Excellent", strength: "Correlates telemetry and includes safe rollout monitoring", weakness: "Could state how to document follow-up actions" }
  ];
  const criteria = criteriaFor("Technical");
  const server = createServer({
    apiKey: "test-key",
    fetchImpl: async (url, options) => {
      const request = JSON.parse(options.body);
      const prompt = request.contents[0].parts[0].text;
      const context = JSON.parse(prompt.split("Interview context (JSON):\n")[1]);
      const example = examples.find(item => item.answer === context.submittedAnswer);
      assert.ok(example, "the submitted answer should reach Gemini");
      assert.equal(context.question, "How would you debug a production issue?");
      const evaluation = {
        ...validEvaluation,
        score: example.score,
        performanceLabel: example.label,
        criterionScores: Object.fromEntries(criteria.map(name => [name, example.score])),
        strengths: [example.strength],
        weaknesses: [example.weakness],
        accuracy: `Accuracy review for: ${example.strength}.`,
        completeness: example.weakness,
        improvedAnswer: `A stronger answer would address: ${example.weakness}.`
      };
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(evaluation) }] } }] })
      };
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const client = createClient({
    fetchImpl: (url, options) => fetch(new URL(url, baseUrl), options)
  });

  try {
    for (const example of [examples[2], examples[0], examples[1]]) {
      client.answerInput.value = example.answer;
      await client.context.testHooks.submitAnswer(false);
    }
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }

  const saved = JSON.parse(client.values.get("iq_activeInterview")).answers;
  assert.deepEqual(saved.map(item => item.feedback.score), [9.2, 2.2, 6.3]);
  assert.deepEqual(saved.map(item => item.feedback.strengths[0]), [
    examples[2].strength,
    examples[0].strength,
    examples[1].strength
  ]);
  assert.ok(saved.every(item => item.feedback.source === "gemini"));
});
