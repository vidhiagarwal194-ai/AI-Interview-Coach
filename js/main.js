const app = document.getElementById("app");
const store = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

const icons = {
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.7 4.6L6 9l4.3 1.4L12 15l1.7-4.6L18 9l-4.3-1.4L12 3Z"/><path d="m5 16-.8 2.2L2 19l2.2.8L5 22l.8-2.2L8 19l-2.2-.8L5 16Z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m7 16 4-4 3 2 5-7"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h7v18h-7"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19 13.5a7.5 7.5 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L13.5 2h-4L9 5a7.5 7.5 0 0 0-2.6 1.5L4 5.5 2 9l2 1.5a7.5 7.5 0 0 0 0 3L2 15l2 3.5 2.4-1A7.5 7.5 0 0 0 9 19l.5 3h4l.5-3a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.5-2-1.5Z"/></svg>'
};
const INTERVIEW_ROLES = ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Java Developer", "Python Developer", "Software Engineer", "Data Analyst", "Other"];
const INTERVIEW_TYPES = ["Technical", "HR", "Behavioral", "Coding", "Internship", "Placement"];
const INTERVIEW_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

function currentUser() { return store.get("iq_currentUser"); }
function currentRoute() { return location.hash.replace(/^#\/?/, "") || "home"; }
function getSessions() { return store.get("iq_sessions", []); }
function saveSessions(sessions) { store.set("iq_sessions", sessions); }
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
}
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function initials(name) {
  return name.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();
}

function navbar() {
  const user = currentUser();
  return `
  <header class="navbar"><div class="container nav-inner">
    <a class="brand" href="#" data-route="home"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></a>
    <nav class="nav-links" id="navLinks">
      <a href="#features">Features</a><a href="#how">How it works</a><a href="#modes">Interview modes</a>
    </nav>
    <div class="nav-actions">
      ${user
        ? `<button class="btn btn-ghost" data-action="dashboard">Dashboard</button><button class="btn btn-primary" data-route="setup">Start practicing</button>`
        : `<button class="btn btn-ghost" data-route="login">Log in</button><button class="btn btn-primary" data-route="signup">Get started</button>`}
      <button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu">☰</button>
    </div>
  </div></header>`;
}

function landing() {
  return `${navbar()}
  <main>
    <section class="hero" id="home"><div class="container hero-grid">
      <div>
        <div class="eyebrow">AI-assisted interview preparation</div>
        <h1>Walk Into Every Interview <span class="gradient-text">With Confidence.</span></h1>
        <p class="hero-copy">Practice role-focused questions, receive Gemini-powered answer feedback, and turn your improvement areas into strengths.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-route="setup">Start practicing <span>→</span></button>
          <a class="btn" href="#features">Explore features</a>
        </div>
        <div class="trust"><span><i class="dot"></i> Role-focused question practice</span><span><i class="dot"></i> Gemini feedback on submitted answers</span></div>
      </div>
      <div class="preview">
        <div class="preview-bar"><span>Sample interview preview</span><span>02:41</span></div>
        <div class="preview-body">
          <div class="preview-label"><span>Question 3 of 5</span><span>Technical</span></div>
          <div class="progress"><span></span></div>
          <h3>Explain how React state updates work and what the useEffect hook is used for.</h3>
          <div class="fake-answer">React state is updated using setters from useState. Updates are scheduled...<br><br>UseEffect lets us synchronize components...</div>
        </div>
        <div class="preview-score"><span style="color:var(--muted);font-size:12px">Personalized AI feedback</span><strong>Answer-specific insights</strong></div>
      </div>
    </div></section>

    <section class="section" id="features"><div class="container">
      <div class="section-head center"><div class="eyebrow">Everything you need</div><h2>From practice to placement</h2><p>Targeted preparation tools that turn every interview into measurable progress.</p></div>
      <div class="feature-grid">
        <article class="feature-card"><div class="feature-icon">${icons.spark}</div><h3>Role-focused mock interviews</h3><p>Practice question prompts adapted to your role, interview type, and chosen skills, with Gemini evaluation for submitted answers.</p></article>
        <article class="feature-card"><div class="feature-icon">${icons.chart}</div><h3>Personalized feedback</h3><p>See what worked, what was missing, and how to shape a stronger answer.</p></article>
        <article class="feature-card"><div class="feature-icon">${icons.chart}</div><h3>Skill gap analysis</h3><p>Spot the areas where focused practice can make the biggest difference.</p></article>
        <article class="feature-card"><div class="feature-icon">${icons.history}</div><h3>Progress tracking</h3><p>Follow your interview results over time and recognize the progress you make.</p></article>
        <article class="feature-card"><div class="feature-icon">${icons.map}</div><h3>Personal learning roadmap</h3><p>Get practical next steps built around your interview practice.</p></article>
        <article class="feature-card"><div class="feature-icon">${icons.user}</div><h3>Resume-based questions</h3><p>Prepare for questions about projects, skills, and experience on your resume.</p></article>
      </div>
    </div></section>

    <section class="section" id="how"><div class="container">
      <div class="section-head center"><div class="eyebrow">How it works</div><h2>Three steps to confidence</h2></div>
      <div class="steps">
        <article class="step"><span class="step-number">1</span><div><h3>Choose your interview</h3><p>Set a role, format, difficulty, and the skills you want to practice.</p></div></article>
        <article class="step"><span class="step-number">2</span><div><h3>Practice with AI</h3><p>Work through realistic questions in a focused interview room.</p></div></article>
        <article class="step"><span class="step-number">3</span><div><h3>Improve with feedback</h3><p>Use clear feedback to build confidence and target your next practice.</p></div></article>
      </div>
    </div></section>

    <section class="section modes-section" id="modes"><div class="container">
      <div class="section-head center"><div class="eyebrow">Interview modes</div><h2>Practice for every opportunity</h2></div>
      <div class="feature-grid">
        <article class="mode-card"><span class="mode-tag">Engineering</span><h3>Technical</h3><p>Concepts, architecture, code reasoning, and problem-solving.</p></article>
        <article class="mode-card"><span class="mode-tag">People & culture</span><h3>HR</h3><p>Communication, motivation, strengths, and team fit.</p></article>
        <article class="mode-card"><span class="mode-tag">Real scenarios</span><h3>Behavioral</h3><p>Practice structured answers for challenging workplace moments.</p></article>
        <article class="mode-card"><span class="mode-tag">Problem solving</span><h3>Coding</h3><p>Explain your approach, trade-offs, and reasoning as you solve.</p></article>
      </div>
    </div></section>
    <section class="final-cta"><div class="container"><h2>Your next interview starts here.</h2><p>Build a stronger first impression, one thoughtful practice session at a time.</p><button class="btn" data-route="setup">Start practicing</button></div></section>
  </main>
  <footer class="footer"><div class="container footer-inner"><div class="brand"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></div><span>© 2026 InterviewIQ. Practice Smarter. Interview Better.</span></div></footer>`;
}

function authPage(mode) {
  const isSignup = mode === "signup";
  return `<main class="auth-page">
    <aside class="auth-aside">
      <a class="brand" href="#" data-route="home"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></a>
      <div><div class="eyebrow">Practice with purpose</div><h1>${isSignup ? "Your next opportunity starts with preparation." : "Welcome back to your practice space."}</h1><p>${isSignup ? "Build confidence with focused practice and feedback that helps you grow." : "Pick up where you left off and keep building interview confidence."}</p></div>
      <span class="auth-aside-note">Practice Smarter. Interview Better.</span>
    </aside>
    <section class="auth-content"><div class="auth-panel">
      <div class="auth-panel-heading"><span class="eyebrow">${isSignup ? "Create your account" : "Good to see you again"}</span><h2>${isSignup ? "Get started" : "Sign in"}</h2><p>${isSignup ? "Save your sessions and track your progress." : "Sign in to continue to InterviewIQ."}</p></div>
      <form id="authForm">
        ${isSignup ? `<div class="field"><label for="authName">Name</label><input id="authName" required minlength="2" autocomplete="name" placeholder="Your name"></div>` : ""}
        <div class="field"><label for="authEmail">Email</label><input id="authEmail" type="email" required autocomplete="email" placeholder="you@example.com"></div>
        <div class="field"><label for="authPassword">Password</label><input id="authPassword" type="password" required minlength="6" autocomplete="${isSignup?"new-password":"current-password"}" placeholder="At least 6 characters"></div>
        ${isSignup ? `<div class="field"><label for="authConfirm">Confirm password</label><input id="authConfirm" type="password" required minlength="6" autocomplete="new-password"></div>` : ""}
        <div class="auth-error" id="authError" role="alert"></div>
        <button class="btn btn-primary" type="submit" style="width:100%">${isSignup ? "Create account" : "Log in"}</button>
      </form>
      <p class="auth-switch">${isSignup ? "Already have an account?" : "New to InterviewIQ?"} <a href="#${isSignup?"login":"signup"}" data-route="${isSignup?"login":"signup"}">${isSignup?"Log in":"Create an account"}</a></p>
      <button class="btn btn-ghost auth-back" data-route="home">← Back to home</button>
    </div></section>
  </main>`;
}

function sidebar() {
  const user = currentUser();
  const route = currentRoute() || "dashboard";
  const links = [
    ["dashboard","grid","Dashboard"],["setup","spark","New interview"],["history","history","History"],
    ["saved","bookmark","Saved questions"],["roadmap","map","Roadmap"],["analytics","chart","Analytics"],
    ["skill-gap","chart","Skill gaps"],["profile","user","Profile"],["settings","settings","Settings"]
  ];
  return `<aside class="sidebar">
    <a class="brand" href="#dashboard"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></a>
    <nav class="sidebar-nav">${links.map(([name, icon, label]) => `
      <button class="sidebar-link ${route === name ? "active" : ""}" data-route="${name}" title="${label}">
        ${icons[icon] || ""}<span>${label}</span>
      </button>`).join("")}</nav>
    <div class="sidebar-footer"><div class="profile-row"><div class="avatar">${initials(user?.name || "Guest")}</div><div><strong>${esc(user?.name || "Guest")}</strong><span>${esc(user?.email || "")}</span></div></div>
      <button class="sidebar-link" data-action="logout">${icons.logout}<span>Log out</span></button>
    </div>
  </aside>`;
}

function noUserRedirect() {
  return !currentUser();
}

function notFoundPage() {
  return `<main class="not-found"><a class="brand" href="#" data-route="home"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></a><span class="eyebrow">404 · Page not found</span><h1>We couldn't find that page.</h1><p>It may have moved, or the address may be incorrect.</p><button class="btn btn-primary" data-route="home">Return home</button></main>`;
}

function dashboardPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const sessions = getSessions().filter(s => s.userId === user.id);
  const completed = sessions.filter(s => s.status === "completed");
  const scored = completed.filter(session => session.evaluationSource === "gemini" && Number.isFinite(session.score));
  const avg = scored.length ? Math.round(scored.reduce((sum,s)=>sum+s.score,0)/scored.length) : null;
  const latest = completed.at(-1);
  const improvement = scored.length > 1 ? scored[scored.length - 1].score - scored[scored.length - 2].score : null;
  const skills = skillSummary(completed);
  const activeInterview = store.get("iq_activeInterview");
  const canResume = activeInterview?.userId === user.id && activeInterview.status === "in_progress";
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Welcome back, ${esc(user.name)}</h1><p>Here’s how your interview preparation is progressing.</p></div><div class="topbar-actions">${canResume ? `<button class="btn" data-route="interview">Continue interview</button>` : ""}<button class="btn btn-primary" data-route="setup">+ New interview</button></div></div>
    <div class="stat-grid">
      <div class="stat-card"><span>Total interviews</span><strong>${completed.length}</strong></div>
      <div class="stat-card"><span>Average score</span><strong>${avg === null ? "—" : avg+"%"}</strong></div>
      <div class="stat-card"><span>Latest performance</span><strong>${latest?.evaluationSource === "gemini" && Number.isFinite(latest.score) ? latest.score+"%" : "—"}</strong></div>
      <div class="stat-card"><span>Score improvement</span><strong>${improvement === null ? "—" : (improvement > 0 ? "+" : "") + improvement + "%"}</strong><small>${improvement === null ? "Complete another interview to compare" : "vs. previous interview"}</small></div>
    </div>
    <div class="content-grid">
      <div class="panel"><div class="panel-head"><h3>Performance trend</h3><span class="pill">${completed.length ? "Last "+completed.length+" interview"+(completed.length>1?"s":"") : "No data"}</span></div>
        ${scored.length ? `<div class="chart" role="img" aria-label="Scores from your last ${Math.min(scored.length,8)} evaluated interviews">${scored.slice(-8).map((s,i)=>`<div class="chart-bar" style="height:${Math.max(s.score,8)}%" title="${esc(s.role)} · ${s.score}%"><strong>${s.score}%</strong><span>${i+1}</span></div>`).join("")}</div>` : `<div class="empty-state"><h3>Start your first interview</h3><p>Complete an interview to unlock performance insights.</p><button class="btn btn-primary" style="margin-top:14px" data-route="setup">Start practicing</button></div>`}
      </div>
      <div class="panel"><div class="panel-head"><h3>Recommended next</h3></div>
        ${completed.length ? `<p style="color:var(--muted);line-height:1.6">A focused session can help you build on what’s working and target your next growth area.</p><div class="skill-callout"><span>Strong skill</span><strong>${esc(skills.strong || "Not enough data")}</strong><span>Focus area</span><strong>${esc(skills.weak || "Not enough data")}</strong></div><button class="btn btn-primary" style="width:100%;margin-top:16px" data-route="setup">Practice again</button>` : `<div class="empty-state" style="padding:24px 12px"><h3>Ready when you are</h3><p>Configure a focused mock interview.</p><button class="btn btn-primary" style="margin-top:16px" data-route="setup">Quick start</button></div>`}
      </div>
    </div>
    <div class="panel" style="margin-top:14px"><div class="panel-head"><h3>Recent interviews</h3><button class="btn btn-ghost" data-route="history">View all</button></div>
      ${completed.length ? `<div class="table-wrap">${interviewTable(completed.slice(-5).reverse())}</div>` : `<div class="empty-state" style="padding:28px"><p>No interview history yet.</p></div>`}
    </div>
    <section class="quick-modules"><h2>Continue your preparation</h2><div class="quick-module-grid">
      <button class="quick-module" data-route="analytics"><span>${icons.chart}</span><strong>Performance analytics</strong><small>Review your progress</small></button>
      <button class="quick-module" data-route="skill-gap"><span>${icons.chart}</span><strong>Skill gap analysis</strong><small>Choose a focus area</small></button>
      <button class="quick-module" data-route="roadmap"><span>${icons.map}</span><strong>Learning roadmap</strong><small>Plan your next steps</small></button>
      <button class="quick-module" data-route="saved"><span>${icons.bookmark}</span><strong>Saved questions</strong><small>Revisit important prompts</small></button>
    </div></section>
  </main></div>`;
}

function skillSummary(sessions) {
  const ranked = skillPerformance(sessions);
  return { strong: ranked[0]?.name, weak: ranked.at(-1)?.name };
}

function skillPerformance(sessions) {
  const scores = new Map();
  sessions.forEach(session => {
    (session.answers || []).forEach(answer => {
      const skill = answer.feedback?.skill;
      const score = Number(answer.feedback?.score);
      if (answer.skipped || answer.feedback?.source !== "gemini" || !skill || !Number.isFinite(score)) return;
      if (!scores.has(skill)) scores.set(skill, []);
      scores.get(skill).push(score * 10);
    });
  });
  return Array.from(scores, ([name, values]) => ({
    name,
    score: Math.round(values.reduce((sum, score) => sum + score, 0) / values.length)
  })).sort((a, b) => b.score - a.score);
}

function interviewTable(sessions) {
  if (!sessions.length) return "";
  return `<table class="table"><thead><tr><th>Date</th><th>Role</th><th>Type</th><th>Score</th><th>Status</th><th></th></tr></thead><tbody>${sessions.map(s=>`
    <tr data-history-row data-status="${esc(s.status)}"><td>${s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"}</td><td>${esc(s.role)}</td><td>${esc(s.type)}</td><td><strong>${s.evaluationSource === "gemini" && Number.isFinite(s.score) ? s.score + "%" : "—"}</strong></td><td><span class="pill">${esc(s.status)}</span></td><td>${s.status === "completed" ? `<button class="table-action" data-action="view-interview" data-id="${esc(s.id)}">View report</button>` : ""}</td></tr>`).join("")}</tbody></table>`;
}

function setupPage() {
  if (noUserRedirect()) return;
  const preferences = store.get("iq_preferences_" + currentUser().id, {});
  const defaultRole = preferences.role || INTERVIEW_ROLES[0];
  const defaultType = preferences.type || "Technical";
  const defaultDifficulty = preferences.difficulty || "Intermediate";
  const defaultCount = [5, 10].includes(Number(preferences.questionCount)) ? Number(preferences.questionCount) : 5;
  const defaultDuration = [15, 30, 45].includes(Number(preferences.duration)) ? Number(preferences.duration) : 15;
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Configure interview</h1><p>Shape this practice session around your target opportunity.</p></div></div>
    <form id="setupForm" class="setup-grid">
      <div class="form-panel"><div class="field-grid">
        <div class="field"><label for="role">Job role</label><select id="role" required>${INTERVIEW_ROLES.map(role=>`<option ${defaultRole===role?"selected":""}>${role}</option>`).join("")}</select></div>
        <div class="field"><label for="type">Interview type</label><select id="type" required>${INTERVIEW_TYPES.map(type=>`<option ${defaultType===type?"selected":""}>${type}</option>`).join("")}</select></div>
        <div class="field"><label for="difficulty">Difficulty</label><select id="difficulty" required>${INTERVIEW_DIFFICULTIES.map(level=>`<option ${defaultDifficulty===level?"selected":""}>${level}</option>`).join("")}</select></div>
        <div class="field"><label>Experience level</label><select id="experience" required><option>Fresher</option><option selected>Student</option><option>Entry-Level</option><option>Experienced</option></select></div>
        <div class="field"><label for="questionCount">Number of questions</label><select id="questionCount" required><option value="5" ${defaultCount===5?"selected":""}>5 questions</option><option value="10" ${defaultCount===10?"selected":""}>10 questions</option><option value="custom">Custom</option></select></div>
        <div class="field"><label for="duration">Duration</label><select id="duration" required><option value="15" ${defaultDuration===15?"selected":""}>15 minutes</option><option value="30" ${defaultDuration===30?"selected":""}>30 minutes</option><option value="45" ${defaultDuration===45?"selected":""}>45 minutes</option></select></div>
        <div class="field full" id="customCountField" style="display:none"><label>Custom question count (1–20)</label><input id="customCount" type="number" min="1" max="20" value="7"></div>
        <div class="field full"><label for="skills">Relevant skills</label><input id="skills" value="JavaScript, React, Problem Solving" placeholder="e.g. JavaScript, React, CSS"></div>
      </div></div>
      <aside class="summary-card"><h3>Session summary</h3><div class="summary-row"><span>Interview</span><strong id="summaryType">${esc(defaultType)}</strong></div><div class="summary-row"><span>Level</span><strong id="summaryDifficulty">${esc(defaultDifficulty)}</strong></div><div class="summary-row"><span>Questions</span><strong id="summaryCount">${defaultCount}</strong></div><div class="summary-row"><span>Duration</span><strong id="summaryDuration">${defaultDuration} min</strong></div><button class="btn btn-primary" type="submit" style="width:100%;margin-top:20px">Start interview</button></aside>
    </form>
  </main></div>`;
}

const questionBank = {
  Technical: [
    "Explain the difference between synchronous and asynchronous programming and give a practical example.",
    "How would you approach debugging a production issue you cannot reproduce locally?",
    "Describe a time when you improved the performance of an application.",
    "Explain a core concept in {skill} and discuss a common mistake developers make.",
    "How would you design a scalable solution for {role} users?",
    "What trade-offs would you consider when choosing a technology or data structure?"
  ],
  Coding: [
    "How would you approach solving a problem before writing any code?",
    "Explain the time and space complexity of a solution you recently implemented.",
    "How would you test and handle edge cases in a function that processes user input?",
    "Describe a data structure you would choose for this problem and explain why.",
    "How do you balance code readability with performance when solving a coding challenge?"
  ],
  HR: [
    "Tell me about yourself and how your experience connects to this role.",
    "Describe a situation where you resolved a disagreement with a teammate.",
    "What is a weakness you are actively working to improve?",
    "Why are you interested in this role and organization?",
    "Give an example of a time you handled a challenging deadline."
  ],
  Behavioral: [
    "Tell me about a time you took initiative without being asked.",
    "Describe a situation where you had to learn something quickly.",
    "Give an example of a mistake you made and how you handled it.",
    "How do you prioritize multiple tasks with competing deadlines?",
    "Tell me about a team project where you had to influence others."
  ],
  Internship: [
    "What project are you most proud of and what was your contribution?",
    "How do you prefer to receive feedback from mentors or teammates?",
    "Explain a technical concept you recently learned.",
    "What is a skill you want to develop during this internship?",
    "How would you approach a task outside your current comfort zone?"
  ],
  Placement: [
    "Why should we select you for this placement opportunity?",
    "Describe a group project and your specific contribution.",
    "How do you keep your technical knowledge up to date?",
    "Explain a difficult problem you solved and the process you used.",
    "Where do you see yourself developing professionally over the next two years?"
  ]
};

function generateQuestions(config) {
  const pool = questionBank[config.type] || questionBank.Technical;
  const skills = config.skills.length ? config.skills : ["your primary skill"];
  return Array.from({length: config.count}, (_, i) => {
    const template = pool[i % pool.length];
    return template.replace("{skill}", skills[i % skills.length]).replace("{role}", config.role);
  });
}

function createInterview(config) {
  const user = currentUser();
  const session = {
    id: crypto.randomUUID(),
    userId: user.id,
    role: config.role,
    type: config.type,
    difficulty: config.difficulty,
    experience: config.experience,
    skills: config.skills,
    duration: config.duration,
    questions: generateQuestions(config),
    answers: [],
    status: "in_progress",
    createdAt: new Date().toISOString(),
    score: 0
  };
  const sessions = getSessions();
  sessions.push(session);
  saveSessions(sessions);
  store.set("iq_activeInterview", session);
  return session;
}

let interviewSeconds = 0;
let interviewTimer = null;

function interviewPage() {
  const session = store.get("iq_activeInterview");
  if (!session || session.status === "completed") {
    location.hash = "setup";
    return setupPage();
  }
  const index = session.answers.length;
  const savedQuestions = store.get("iq_savedQuestions", []);
  const questionSaved = savedQuestions.includes(session.questions[index]);
  const preferences = store.get("iq_preferences_" + currentUser()?.id, {});
  if (index >= session.questions.length) {
    finishInterview();
    return resultsPage();
  }

  return `<div class="interview-page">
    <div class="interview-nav"><a class="brand" href="#dashboard"><span class="brand-mark">${icons.spark}</span><span>InterviewIQ</span></a><button class="btn btn-danger" data-action="end-interview">End interview</button></div>
    <div class="room">
      <section class="question-card">
        <div class="question-meta"><span>Question ${index + 1} of ${session.questions.length}</span><span>${esc(session.type)} · ${esc(session.difficulty)}</span></div>
        <div class="progress"><span style="width:${((index + 1)/session.questions.length)*100}%"></span></div>
        <h2>${esc(session.questions[index])}</h2>
        <textarea class="answer-box" id="answerInput" placeholder="Write a clear, structured answer..."></textarea>
        ${preferences.showAnswerTips === false ? "" : `<p class="answer-tip">Tip: lead with your main point, explain your reasoning, and use a specific example where possible.</p>`}
        <div class="answer-actions"><button class="btn ${questionSaved?"btn-primary":""}" data-action="save-question" aria-pressed="${questionSaved}">${questionSaved?"Saved":"Save question"}</button><button class="btn" data-action="skip-answer">Skip question</button><button class="btn btn-primary" data-action="submit-answer">Submit answer</button></div>
        <p class="answer-status" id="answerStatus" role="status" aria-live="polite"></p>
        <p class="evaluation-disclosure">Your answer and interview context are sent to the configured AI provider for evaluation.</p>
      </section>
      <aside class="room-side">
        <div class="timer"><strong id="timerDisplay">${formatTime(interviewSeconds)}</strong><span>Session time</span></div>
        <div class="question-dots"><span style="color:var(--muted);font-size:12px">${esc(session.role)}</span><div class="dots">${session.questions.map((_, i)=>`<div class="dot-question ${i < index ? "done" : i === index ? "current" : ""}">${i+1}</div>`).join("")}</div></div>
      </aside>
    </div>
  </div>`;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2,"0")}:${String(seconds % 60).padStart(2,"0")}`;
}

function startInterviewTimer() {
  clearInterval(interviewTimer);
  interviewTimer = setInterval(() => {
    interviewSeconds++;
    const display = document.getElementById("timerDisplay");
    if (display) display.textContent = formatTime(interviewSeconds);
  }, 1000);
}

function evaluationCriteria(type) {
  if (type === "Technical" || type === "Coding") {
    return ["Technical accuracy","Problem-solving approach","Completeness","Relevance","Communication and structure"];
  }
  return ["Relevance","Specificity and examples","Reflection and ownership","Completeness","Communication and structure"];
}

function validateEvaluationResult(result, criteria) {
  if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("The evaluation service returned an invalid response.");
  if (!Number.isFinite(result.score) || result.score < 0 || result.score > 10) throw new Error("The evaluation service returned an invalid score.");
  if (!["Excellent","Strong","Developing","Needs improvement"].includes(result.performanceLabel)) throw new Error("The evaluation service returned an invalid performance label.");
  for (const field of ["strengths","weaknesses","recommendedTopics"]) {
    if (!Array.isArray(result[field]) || result[field].some(item => typeof item !== "string")) {
      throw new Error(`The evaluation service returned invalid ${field}.`);
    }
  }
  for (const field of ["accuracy","relevance","completeness","communication","improvementSuggestion","improvedAnswer"]) {
    if (typeof result[field] !== "string" || !result[field].trim()) {
      throw new Error(`The evaluation service returned invalid ${field}.`);
    }
  }
  const scores = result.criterionScores;
  if (!scores || typeof scores !== "object" || Array.isArray(scores) || criteria.some(name => !Number.isFinite(scores[name]) || scores[name] < 0 || scores[name] > 10)) {
    throw new Error("The evaluation service returned incomplete criteria scores.");
  }
  return result;
}

async function submitAnswer(skipped = false) {
  const session = store.get("iq_activeInterview");
  if (!session) return;
  const index = session.answers.length;
  const input = document.getElementById("answerInput");
  const answer = skipped ? "" : (input?.value || "").trim();
  if (!skipped && answer.length < 8) {
    toast("Write at least a few words before submitting.");
    input?.focus();
    return;
  }
  if (skipped) {
    session.answers.push({ question:session.questions[index], answer:"", skipped:true, feedback:null });
    updateActiveAndStored(session);
    if (session.answers.length >= session.questions.length) { finishInterview(); render(); }
    else render();
    return;
  }

  const criteria = evaluationCriteria(session.type);
  const status = document.getElementById("answerStatus");
  const actionButtons = document.querySelectorAll(".answer-actions button");
  actionButtons.forEach(button => { button.disabled = true; });
  if (status) {
    status.classList.remove("error");
    status.textContent = "Evaluating this answer with Gemini…";
  }

  let feedback;
  try {
    let response;
    try {
      response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jobRole: session.role,
          interviewType: session.type,
          difficulty: session.difficulty,
          experienceLevel: session.experience,
          skills: session.skills,
          criteria,
          question: session.questions[index],
          answer
        })
      });
    } catch {
      throw new Error("Could not reach the InterviewIQ evaluation backend. Check that it is running, then retry.");
    }

    let responseText;
    try {
      responseText = await response.text();
    } catch {
      throw new Error("The evaluation server response could not be read. Your answer was not scored or saved.");
    }
    let responseBody;
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      const contentType = response.headers?.get("content-type") || "unknown content type";
      const status = Number.isFinite(response.status) ? ` (HTTP ${response.status})` : "";
      const errorMessage = /json/i.test(contentType)
        ? `The evaluation endpoint declared ${contentType}${status} but returned invalid JSON. Check that the current backend is running and inspect its logs. Your answer was not scored or saved.`
        : `The evaluation endpoint returned ${contentType}${status}, not JSON. This usually means the app is being served by a static or outdated server. Start it with "node backend/server.js" and open the URL it prints (default: http://127.0.0.1:3001). Your answer was not scored or saved.`;
      throw new Error(errorMessage);
    }
    if (!response.ok) throw new Error(responseBody.error || "AI evaluation failed. Your answer was not scored or saved.");

    feedback = validateEvaluationResult(responseBody, criteria);
  } catch (error) {
    console.error("Answer evaluation failed:", error);
    if (status) {
      status.classList.add("error");
      status.textContent = `${error.message || "AI evaluation is unavailable."} Your answer is still here and was not saved.`;
    }
    return;
  } finally {
    actionButtons.forEach(button => { button.disabled = false; });
  }

  feedback.source = "gemini";
  feedback.skill = session.skills?.length ? session.skills[index % session.skills.length] : "Core concepts";
  session.answers.push({ question:session.questions[index], answer, skipped:false, feedback });
  updateActiveAndStored(session);
  if (status) status.textContent = "";
  renderFeedback(feedback);
}

function updateActiveAndStored(session) {
  store.set("iq_activeInterview", session);
  const sessions = getSessions();
  const position = sessions.findIndex(item => item.id === session.id);
  if (position >= 0) sessions[position] = session;
  saveSessions(sessions);
}

function renderFeedback(feedback) {
  app.insertAdjacentHTML("beforeend", `<div class="feedback-modal" id="feedbackModal"><div class="feedback-card">
    <div class="score-ring">${feedback.score}/10</div>
    <h2>${esc(feedback.performanceLabel)} answer</h2>
    <div class="evaluation-grid">${Object.entries(feedback.criterionScores).map(([name,score])=>`<div><span>${esc(name)}</span><strong>${score.toFixed(1)}/10</strong></div>`).join("")}</div>
    <div class="feedback-section"><strong>Strengths specific to your answer</strong><ul>${feedback.strengths.map(item=>`<li>${esc(item)}</li>`).join("")}</ul></div>
    <div class="feedback-section"><strong>Weaknesses and missing points</strong><ul>${feedback.weaknesses.map(item=>`<li>${esc(item)}</li>`).join("")}</ul></div>
    <div class="assessment-list">
      <p><strong>Accuracy:</strong> ${esc(feedback.accuracy)}</p>
      <p><strong>Relevance:</strong> ${esc(feedback.relevance)}</p>
      <p><strong>Completeness:</strong> ${esc(feedback.completeness)}</p>
      <p><strong>Communication:</strong> ${esc(feedback.communication)}</p>
    </div>
    <div class="feedback-section"><strong>Personalized improvement suggestion</strong><p>${esc(feedback.improvementSuggestion)}</p></div>
    <div class="feedback-section"><strong>Improved answer</strong><blockquote>${esc(feedback.improvedAnswer)}</blockquote></div>
    ${feedback.recommendedTopics.length ? `<div class="feedback-section"><strong>Topics to review</strong><p>${feedback.recommendedTopics.map(esc).join(", ")}</p></div>` : ""}
    <button class="btn btn-primary" style="width:100%;margin-top:22px" data-action="next-question">Continue</button>
  </div></div>`);
  document.querySelector('[data-action="next-question"]')?.addEventListener("click", () => {
    document.getElementById("feedbackModal")?.remove();
    const session = store.get("iq_activeInterview");
    if (session && session.answers.length >= session.questions.length) finishInterview();
    render();
  });
}

function finishInterview() {
  clearInterval(interviewTimer);
  const session = store.get("iq_activeInterview");
  if (!session) { location.hash="dashboard"; render(); return; }
  session.status = "completed";
  session.endAt = new Date().toISOString();
  const answered = session.answers.filter(answer => !answer.skipped && answer.feedback?.source === "gemini");
  const average = answered.length ? answered.reduce((sum,a)=>sum+a.feedback.score,0)/answered.length : null;
  session.score = average === null ? null : Math.round(average * 10);
  session.evaluationSource = answered.length ? "gemini" : null;
  session.answerScores = {};
  session.answers.forEach(answer => {
    if (answer.feedback?.source !== "gemini") return;
    const skill = answer.feedback.skill;
    session.answerScores[skill] = answer.feedback.score * 10;
  });
  session.durationSeconds = interviewSeconds;
  updateActiveAndStored(session);
  store.set("iq_latestResult", session);
  location.hash = "results";
}

function resultsPage() {
  const session = store.get("iq_latestResult");
  if (!session) {
    return `<div class="app-shell">${sidebar()}<main class="dashboard">
      <div class="topbar"><div><h1>Interview results</h1><p>Your completed session reports will be available here.</p></div></div>
      <div class="panel"><div class="empty-state"><h3>No results to show yet</h3><p>Complete an interview to get your score, question feedback, and next-step recommendations.</p><button class="btn btn-primary" style="margin-top:16px" data-route="setup">Start an interview</button></div></div>
    </main></div>`;
  }
  const evaluatedAnswers = session.answers.filter(answer => !answer.skipped && answer.feedback?.source === "gemini");
  const submittedCount = session.answers.filter(answer => !answer.skipped).length;
  const skipped = session.answers.filter(answer => answer.skipped).length;
  const hasLegacyFeedback = session.answers.some(answer => !answer.skipped && answer.feedback && answer.feedback.source !== "gemini");
  const strengths = [...new Set(evaluatedAnswers.flatMap(answer=>answer.feedback.strengths || []).slice(0,6))];
  const weaknesses = [...new Set(evaluatedAnswers.flatMap(answer=>answer.feedback.weaknesses || answer.feedback.missing || []).slice(0,6))];
  const recommendedTopics = [...new Set(evaluatedAnswers.flatMap(answer=>answer.feedback.recommendedTopics || []))];
  const verifiedScore = session.evaluationSource === "gemini" && Number.isFinite(session.score) ? session.score : null;
  const performanceTitle = verifiedScore === null
    ? (hasLegacyFeedback ? "Legacy report — not AI-evaluated" : "No answers evaluated")
    : verifiedScore >= 90 ? "Excellent performance" : verifiedScore >= 70 ? "Strong performance" : verifiedScore >= 40 ? "Developing performance" : "Needs more practice";
  const performanceSummary = hasLegacyFeedback && evaluatedAnswers.length === 0
    ? "This report contains evaluations from an older local scoring method, not an AI evaluation. Those scores and feedback are excluded from current analytics."
    : evaluatedAnswers.length
      ? `Gemini evaluated ${evaluatedAnswers.length} answer${evaluatedAnswers.length === 1 ? "" : "s"} for this ${esc(session.role)} ${esc(session.type)} interview. Review the answer-specific feedback below.`
      : "No AI evaluations are available for this interview. Submit answers with the evaluation service enabled to receive answer-specific feedback.";
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><div class="eyebrow">Interview complete</div><h1>${performanceTitle}</h1><p>${esc(session.role)} · ${esc(session.type)} · ${esc(session.difficulty)}</p></div><button class="btn" data-route="dashboard">Back to dashboard</button></div>
    <div class="stat-grid">
      <div class="stat-card"><span>Overall score</span><strong>${verifiedScore === null ? "—" : verifiedScore+"%"}</strong></div>
      <div class="stat-card"><span>Answered</span><strong>${submittedCount}/${session.questions.length}</strong></div>
      <div class="stat-card"><span>Skipped</span><strong>${skipped}</strong></div>
      <div class="stat-card"><span>Time</span><strong>${formatTime(session.durationSeconds || 0)}</strong></div>
    </div>
    <div class="content-grid">
      <div class="panel"><div class="panel-head"><h3>Performance summary</h3></div><p style="color:var(--muted);line-height:1.75">${performanceSummary}</p>
        <div style="margin-top:22px"><h3 style="font:700 15px 'Manrope';margin-bottom:10px">Strengths</h3>${strengths.map(s=>`<span class="pill" style="margin:4px">${esc(s)}</span>`).join("")}</div>
        <div style="margin-top:18px"><h3 style="font:700 15px 'Manrope';margin-bottom:10px">Areas to improve</h3>${weaknesses.map(s=>`<span class="pill" style="margin:4px;background:var(--amber-soft);color:var(--amber)">${esc(s)}</span>`).join("")}</div>
      </div>
      <div class="panel"><div class="panel-head"><h3>Recommended topics</h3></div>${recommendedTopics.length ? `<div class="topic-list">${recommendedTopics.map(topic=>`<span class="pill">${esc(topic)}</span>`).join("")}</div>` : `<p class="muted-copy">No priority topics identified from this interview.</p>`}<button class="btn btn-primary" style="width:100%;margin-top:18px" data-route="setup">Practice again</button><button class="btn" style="width:100%;margin-top:8px" data-route="roadmap">View learning roadmap</button><button class="btn" style="width:100%;margin-top:8px" data-route="analytics">View analytics</button></div>
    </div>
    <div class="panel" style="margin-top:14px"><div class="panel-head"><h3>Question-by-question feedback</h3><span class="pill">${session.answers.length} questions</span></div>
      ${session.answers.map((answer,index)=>`<details class="question-review"><summary><span>Question ${index + 1}</span><strong>${answer.skipped ? "Skipped" : answer.feedback?.source === "gemini" ? answer.feedback.score + "/10" : "Not AI-evaluated"}</strong></summary><p class="review-question">${esc(answer.question)}</p>${answer.skipped ? `<p>Skipped — this question was not evaluated.</p>` : answer.feedback?.source !== "gemini" ? `<p>This answer was recorded before AI evaluation was available. Its legacy score and feedback are not shown or included in analytics.</p>` : `<p><strong>Your answer:</strong> ${esc(answer.answer)}</p><p><strong>Strengths:</strong> ${(answer.feedback.strengths || []).map(esc).join("; ")}</p><p><strong>Areas to improve:</strong> ${(answer.feedback.weaknesses || []).map(esc).join("; ")}</p><p><strong>Accuracy:</strong> ${esc(answer.feedback.accuracy ?? answer.feedback.accuracyAssessment ?? "Not available")}</p><p><strong>Relevance:</strong> ${esc(answer.feedback.relevance ?? answer.feedback.relevanceAssessment ?? "Not available")}</p><p><strong>Completeness:</strong> ${esc(answer.feedback.completeness ?? answer.feedback.completenessAssessment ?? "Not available")}</p><p><strong>Communication:</strong> ${esc(answer.feedback.communication ?? answer.feedback.communicationAssessment ?? "Not available")}</p><p><strong>Suggestion:</strong> ${esc(answer.feedback.improvementSuggestion || answer.feedback.improvement || "Not available")}</p><p><strong>Improved answer:</strong> ${esc(answer.feedback.improvedAnswer ?? answer.feedback.improvedSampleAnswer ?? answer.feedback.example ?? "Not available")}</p>`}</details>`).join("")}
    </div>
  </main></div>`;
}

function historyPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const sessions = getSessions().filter(s=>s.userId===user.id).reverse();
  const completed = sessions.filter(session=>session.status==="completed").length;
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Interview history</h1><p>${sessions.length} session${sessions.length===1?"":"s"} · ${completed} completed</p></div><button class="btn btn-primary" data-route="setup">New interview</button></div>
    <div class="panel">${sessions.length ? `<div class="history-filters"><label class="sr-only" for="historySearch">Search interview history</label><input id="historySearch" type="search" placeholder="Search role or interview type"><label class="sr-only" for="historyStatus">Filter by status</label><select id="historyStatus"><option value="all">All statuses</option><option value="completed">Completed</option><option value="in_progress">In progress</option><option value="ended">Ended</option></select></div><div class="table-wrap">${interviewTable(sessions)}</div><p class="filter-empty" id="historyNoResults" hidden>No interviews match those filters.</p>` : `<div class="empty-state"><h3>No interviews yet</h3><p>Your completed interviews will appear here.</p><button class="btn btn-primary" style="margin-top:16px" data-route="setup">Start practicing</button></div>`}</div>
  </main></div>`;
}

function savedPage() {
  if (noUserRedirect()) return;
  const saved = store.get("iq_savedQuestions", []);
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Saved questions</h1><p>${saved.length} question${saved.length===1?"":"s"} in your revision bank.</p></div></div>
    <div class="panel">${saved.length ? `<div class="saved-toolbar"><label class="sr-only" for="savedSearch">Search saved questions</label><input id="savedSearch" type="search" placeholder="Search your saved questions"></div><div class="saved-list">${saved.map((question,index)=>`<article class="saved-question" data-saved-item><p>${esc(question)}</p><button class="btn btn-ghost" data-action="remove-saved" data-index="${index}" aria-label="Remove saved question ${index+1}">Unsave</button></article>`).join("")}</div><p class="filter-empty" id="savedNoResults" hidden>No saved questions match your search.</p>` : `<div class="empty-state"><h3>No saved questions</h3><p>Save useful prompts during an interview to build a personal revision bank.</p><button class="btn btn-primary" style="margin-top:16px" data-route="setup">Start practicing</button></div>`}</div>
  </main></div>`;
}

function roadmapPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const sessions = getSessions().filter(s=>s.userId===user.id && s.status==="completed");
  const weak = sessions.length ? skillSummary(sessions).weak || "core concepts" : "interview foundations";
  const roadmap = [
    { level:"Beginner", title:`Refresh ${weak} fundamentals`, detail:"Review key terms, core concepts, and one practical example." },
    { level:"Beginner", title:"Build a clear answer structure", detail:"Practice opening with the main point, then explain your reasoning." },
    { level:"Beginner", title:"Review recent feedback", detail:"Choose one strength to repeat and one improvement area to address." },
    { level:"Intermediate", title:"Practice a STAR-method response", detail:"Use a specific situation, your actions, and a measurable result." },
    { level:"Intermediate", title:"Explain trade-offs", detail:"Describe alternatives and why your chosen approach fits the situation." },
    { level:"Intermediate", title:"Practice a focused scenario", detail:"Answer a role-relevant question aloud and keep it concise." },
    { level:"Advanced", title:"Handle follow-up questions", detail:"Support your answer with evidence, edge cases, and lessons learned." },
    { level:"Advanced", title:"Complete a full mock interview", detail:"Apply your improvements across a complete practice session." },
    { level:"Advanced", title:"Review progress and set a new goal", detail:"Use your evaluated results to choose the next skill to strengthen." }
  ];
  const progress = store.get("iq_roadmapProgress", {});
  const completed = Array.isArray(progress[user.id]) ? progress[user.id] : [];
  const stages = ["Beginner","Intermediate","Advanced"];
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Learning roadmap</h1><p>Small, practical steps to build interview confidence.</p></div><span class="pill">${completed.length}/${roadmap.length} complete</span></div>
    <div class="roadmap-progress" role="progressbar" aria-label="Roadmap completion" aria-valuemin="0" aria-valuemax="${roadmap.length}" aria-valuenow="${completed.length}"><span style="width:${Math.min(100,Math.round(completed.length/roadmap.length*100))}%"></span></div>
    <p class="roadmap-note">${sessions.length ? `Your first focus area is based on your recorded practice: ${esc(weak)}.` : "Starter recommendations are general practice guidance, not AI-generated from interview results."}</p>
    ${stages.map(stage=>`<section class="roadmap-stage"><div class="panel-head"><div><span class="eyebrow">${stage}</span><h2>${stage==="Beginner"?"Build the foundations":stage==="Intermediate"?"Practice with intention":"Polish and reflect"}</h2></div><span class="pill">${roadmap.filter(item=>item.level===stage && completed.includes(roadmap.indexOf(item))).length}/${roadmap.filter(item=>item.level===stage).length} done</span></div><div class="roadmap-grid">${roadmap.map((item,index)=>item.level===stage?`<article class="roadmap-card ${completed.includes(index)?"is-complete":""}"><span class="roadmap-day">STEP ${index+1}</span><h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p><button class="btn ${completed.includes(index)?"btn-primary":""}" data-action="toggle-roadmap" data-index="${index}" aria-pressed="${completed.includes(index)}">${completed.includes(index)?"Completed":"Mark complete"}</button></article>`:"").join("")}</div></section>`).join("")}
  </main></div>`;
}

function analyticsPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const sessions = getSessions().filter(s=>s.userId===user.id && s.status==="completed");
  const scored = sessions.filter(session => session.evaluationSource === "gemini" && Number.isFinite(session.score));
  const avg = scored.length ? Math.round(scored.reduce((sum,s)=>sum+s.score,0)/scored.length) : null;
  const skills = skillPerformance(sessions);
  const evaluatedAnswers = sessions.reduce((total,session)=>total+session.answers.filter(answer=>!answer.skipped && answer.feedback?.source==="gemini").length,0);
  const scoreChange = scored.length > 1 ? scored[scored.length-1].score - scored[scored.length-2].score : null;
  return `<div class="app-shell">${sidebar()}<main class="dashboard"><div class="topbar"><div><h1>Performance analytics</h1><p>Turn completed interview data into a clearer improvement plan.</p></div></div>
    <div class="stat-grid"><div class="stat-card"><span>Completed interviews</span><strong>${sessions.length}</strong></div><div class="stat-card"><span>AI-evaluated answers</span><strong>${evaluatedAnswers}</strong></div><div class="stat-card"><span>Average score</span><strong>${avg === null ? "—" : avg+"%"}</strong></div><div class="stat-card"><span>Latest score change</span><strong>${scoreChange === null ? "—" : `${scoreChange>0?"+":""}${scoreChange}%`}</strong><small>${scoreChange === null ? "Need two evaluated sessions" : "vs. previous interview"}</small></div></div>
    <div class="content-grid"><div class="panel"><div class="panel-head"><h3>Score trend</h3><span class="pill">Evaluated interviews only</span></div>${scored.length ? `<div class="chart" role="img" aria-label="Scores from your last ${Math.min(scored.length,8)} evaluated interviews">${scored.slice(-8).map((session,index)=>`<div class="chart-bar" style="height:${Math.max(session.score,8)}%" title="${esc(session.role)} · ${session.score}%" aria-label="Interview ${index+1}: ${session.score}%"><strong>${session.score}%</strong><span>${index+1}</span></div>`).join("")}</div>` : `<div class="empty-state"><h3>Not enough data</h3><p>Complete an AI-evaluated interview to generate your score trend.</p><button class="btn btn-primary" style="margin-top:14px" data-route="setup">Start an interview</button></div>`}</div>
    <div class="panel"><div class="panel-head"><h3>Strongest and weakest areas</h3></div>${skills.length ? `<div class="skill-highlight"><span>Strongest</span><strong>${esc(skills[0].name)}</strong><small>${skills[0].score}% average</small></div><div class="skill-highlight weak"><span>Focus next</span><strong>${esc(skills.at(-1).name)}</strong><small>${skills.at(-1).score}% average</small></div>${skills.map(({name,score})=>`<div class="skill-row"><div><span>${esc(name)}</span><strong>${score}%</strong></div><div class="skill-bar"><span style="width:${score}%"></span></div></div>`).join("")}` : `<div class="empty-state"><p>Skill scores appear after completed AI evaluations.</p></div>`}</div></div>
  </main></div>`;
}

function skillGapPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const sessions = getSessions().filter(session => session.userId === user.id && session.status === "completed");
  const skills = skillPerformance(sessions);
  const weakest = skills.slice(-3).reverse();
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Skill gap analysis</h1><p>Skill scores are calculated from your completed, answered questions.</p></div><button class="btn btn-primary" data-route="setup">Practice now</button></div>
    ${skills.length ? `<div class="stat-grid">
      <div class="stat-card"><span>Skills assessed</span><strong>${skills.length}</strong></div>
      <div class="stat-card"><span>Strongest skill</span><strong style="font-size:18px">${esc(skills[0].name)}</strong><small>${skills[0].score}% average</small></div>
      <div class="stat-card"><span>Priority focus</span><strong style="font-size:18px">${esc(skills.at(-1).name)}</strong><small>${skills.at(-1).score}% average</small></div>
      <div class="stat-card"><span>Completed interviews</span><strong>${sessions.length}</strong></div>
    </div>
    <div class="content-grid">
      <section class="panel"><div class="panel-head"><h3>Your skill scores</h3><span class="pill">From answer feedback</span></div>
        ${skills.map(({name,score})=>`<div class="skill-row"><div><span>${esc(name)}</span><strong>${score}%</strong></div><div class="skill-bar"><span style="width:${score}%"></span></div></div>`).join("")}
      </section>
      <section class="panel"><div class="panel-head"><h3>Suggested focus</h3></div>
        <p class="muted-copy">Prioritize these skills in your next practice sessions, based on your lowest recorded scores.</p>
        ${weakest.map(({name,score},index)=>`<div class="focus-row"><span class="focus-rank">${index+1}</span><div><strong>${esc(name)}</strong><span>${score}% average across answered questions</span></div></div>`).join("")}
        <button class="btn btn-primary" style="width:100%;margin-top:16px" data-route="setup">Configure a practice session</button>
      </section>
    </div>` : `<div class="panel"><div class="empty-state"><h3>Your skill analysis will appear here</h3><p>Complete an interview and answer questions to build a skill profile. No sample scores are shown.</p><button class="btn btn-primary" style="margin-top:16px" data-route="setup">Start your first interview</button></div></div>`}
  </main></div>`;
}

function profilePage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Your profile</h1><p>Update the details used in your local InterviewIQ workspace.</p></div></div>
    <section class="panel profile-panel"><div class="profile-large"><div class="avatar">${initials(user.name)}</div><div><h2>${esc(user.name)}</h2><p>Member since ${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</p></div></div>
      <form id="profileForm" class="profile-form"><div class="field"><label for="profileName">Full name</label><input id="profileName" name="name" required minlength="2" value="${esc(user.name)}"></div><div class="field"><label for="profileEmail">Email address</label><input id="profileEmail" name="email" type="email" required value="${esc(user.email)}"></div><p class="form-message" id="profileError" role="alert"></p><button class="btn btn-primary" type="submit">Save profile</button></form>
      <p class="profile-note">Profile details are stored in this browser for this demo.</p>
    </section>
  </main></div>`;
}

function settingsPage() {
  if (noUserRedirect()) return;
  const user = currentUser();
  const prefs = store.get("iq_preferences_" + user.id, {});
  const defaultRole = prefs.role || INTERVIEW_ROLES[0];
  const defaultCount = [5,10].includes(Number(prefs.questionCount)) ? Number(prefs.questionCount) : 5;
  const defaultDuration = [15,30,45].includes(Number(prefs.duration)) ? Number(prefs.duration) : 15;
  return `<div class="app-shell">${sidebar()}<main class="dashboard">
    <div class="topbar"><div><h1>Settings</h1><p>Choose defaults that will be applied to new practice sessions.</p></div></div>
    <form class="form-panel preferences-form" id="preferencesForm"><div class="field-grid">
      <div class="field"><label for="preferredRole">Default job role</label><select id="preferredRole">${INTERVIEW_ROLES.map(role=>`<option ${defaultRole===role?"selected":""}>${role}</option>`).join("")}</select></div>
      <div class="field"><label for="preferredType">Default interview type</label><select id="preferredType">${INTERVIEW_TYPES.map(type=>`<option ${prefs.type===type?"selected":""}>${type}</option>`).join("")}</select></div>
      <div class="field"><label for="preferredDifficulty">Default difficulty</label><select id="preferredDifficulty">${INTERVIEW_DIFFICULTIES.map(level=>`<option ${prefs.difficulty===level?"selected":""}>${level}</option>`).join("")}</select></div>
      <div class="field"><label for="preferredQuestionCount">Default question count</label><select id="preferredQuestionCount"><option value="5" ${defaultCount===5?"selected":""}>5 questions</option><option value="10" ${defaultCount===10?"selected":""}>10 questions</option></select></div>
      <div class="field"><label for="preferredDuration">Default duration</label><select id="preferredDuration"><option value="15" ${defaultDuration===15?"selected":""}>15 minutes</option><option value="30" ${defaultDuration===30?"selected":""}>30 minutes</option><option value="45" ${defaultDuration===45?"selected":""}>45 minutes</option></select></div>
      <label class="setting-check"><input id="showAnswerTips" type="checkbox" ${prefs.showAnswerTips===false?"":"checked"}><span><strong>Show answer-writing tips</strong><small>Display a short reminder in the interview room.</small></span></label>
    </div><button class="btn btn-primary" type="submit" style="margin-top:18px">Save preferences</button></form>
    <div class="panel settings-note"><h2>Privacy for this demo</h2><p>Your profile, preferences, saved questions, and interview history are stored in this browser. Interview answers are sent to Gemini only when you submit them for evaluation.</p></div>
  </main></div>`;
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2,"0")).join("");
}

async function handleAuthSubmit(form) {
  const mode = form.querySelector("#authConfirm") ? "signup" : "login";
  const error = document.getElementById("authError");
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const users = store.get("iq_users", []);
  if (mode === "signup") {
    const name = document.getElementById("authName").value.trim();
    const confirm = document.getElementById("authConfirm").value;
    if (name.length < 2) { error.textContent = "Enter your name."; return; }
    if (password.length < 6) { error.textContent = "Password must be at least 6 characters."; return; }
    if (password !== confirm) { error.textContent = "Passwords do not match."; return; }
    if (users.some(user => user.email === email)) { error.textContent = "An account already exists for this email."; return; }
    const user = { id: crypto.randomUUID(), name, email, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() };
    users.push(user);
    store.set("iq_users", users);
    store.set("iq_currentUser", user);
  } else {
    const user = users.find(candidate => candidate.email === email);
    if (!user || user.passwordHash !== await hashPassword(password)) { error.textContent = "Invalid email or password."; return; }
    store.set("iq_currentUser", user);
  }
  toast(mode === "signup" ? "Account created successfully." : "Welcome back.");
  location.hash = "dashboard";
  render();
}

function render() {
  const route = currentRoute();
  if (["features","how","modes"].includes(route)) {
    document.getElementById(route)?.scrollIntoView({ behavior:"smooth" });
    return;
  }
  clearInterval(interviewTimer);
  const protectedRoutes = ["dashboard","setup","interview","results","history","saved","roadmap","analytics","skill-gap","profile","settings"];
  if (protectedRoutes.includes(route) && !currentUser()) {
    location.hash = "signup";
    app.innerHTML = authPage("signup");
    window.scrollTo({ top:0, behavior:"instant" });
    bindDynamicEvents();
    return;
  }
  if (route === "home") app.innerHTML = landing();
  else if (route === "dashboard") app.innerHTML = dashboardPage();
  else if (route === "setup") app.innerHTML = setupPage();
  else if (route === "interview") app.innerHTML = interviewPage();
  else if (route === "results") app.innerHTML = resultsPage();
  else if (route === "history") app.innerHTML = historyPage();
  else if (route === "saved") app.innerHTML = savedPage();
  else if (route === "roadmap") app.innerHTML = roadmapPage();
  else if (route === "analytics") app.innerHTML = analyticsPage();
  else if (route === "skill-gap") app.innerHTML = skillGapPage();
  else if (route === "profile") app.innerHTML = profilePage();
  else if (route === "settings") app.innerHTML = settingsPage();
  else if (route === "login" || route === "signup") app.innerHTML = authPage(route);
  else app.innerHTML = notFoundPage();
  window.scrollTo({ top:0, behavior:"instant" });
  if (route === "interview" && store.get("iq_activeInterview")?.status === "in_progress") startInterviewTimer();
  bindDynamicEvents();
}

function bindDynamicEvents() {
  document.getElementById("menuBtn")?.addEventListener("click", () => document.getElementById("navLinks")?.classList.toggle("open"));
  document.querySelectorAll("[data-route]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    location.hash = link.dataset.route;
  }));
  const authForm = document.getElementById("authForm");
  authForm?.addEventListener("submit", event => {
    event.preventDefault();
    handleAuthSubmit(authForm);
  });
  document.querySelectorAll('[data-action="logout"]').forEach(button => button.addEventListener("click", () => {
    store.set("iq_currentUser", null);
    toast("Logged out.");
    location.hash = "home";
  }));
  document.querySelector('[data-action="dashboard"]')?.addEventListener("click", () => { location.hash = "dashboard"; });

  document.getElementById("preferencesForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const user = currentUser();
    if (!user) return;
    store.set("iq_preferences_" + user.id, {
      role: document.getElementById("preferredRole").value,
      type: document.getElementById("preferredType").value,
      difficulty: document.getElementById("preferredDifficulty").value,
      questionCount: Number(document.getElementById("preferredQuestionCount").value),
      duration: Number(document.getElementById("preferredDuration").value),
      showAnswerTips: document.getElementById("showAnswerTips").checked
    });
    toast("Preferences saved.");
  });

  const setupForm = document.getElementById("setupForm");
  if (setupForm) {
    const count = document.getElementById("questionCount");
    const customField = document.getElementById("customCountField");
    const updateSummary = () => {
      document.getElementById("summaryType").textContent = document.getElementById("type").value;
      document.getElementById("summaryDifficulty").textContent = document.getElementById("difficulty").value;
      document.getElementById("summaryDuration").textContent = document.getElementById("duration").value + " min";
      document.getElementById("summaryCount").textContent = count.value === "custom" ? document.getElementById("customCount").value : count.value;
    };
    customField.style.display = count.value === "custom" ? "flex" : "none";
    updateSummary();
    count?.addEventListener("change", () => {
      customField.style.display = count.value === "custom" ? "flex" : "none";
      updateSummary();
    });
    ["role","type","difficulty","experience","duration","customCount","skills"].forEach(id => document.getElementById(id)?.addEventListener("change", updateSummary));
    setupForm.addEventListener("submit", event => {
      event.preventDefault();
      const selectedCount = count.value === "custom" ? Number(document.getElementById("customCount").value) : Number(count.value);
      if (selectedCount < 1 || selectedCount > 20) { toast("Choose between 1 and 20 questions."); return; }
      const config = {
        role: document.getElementById("role").value,
        type: document.getElementById("type").value,
        difficulty: document.getElementById("difficulty").value,
        experience: document.getElementById("experience").value,
        count: selectedCount,
        duration: Number(document.getElementById("duration").value),
        skills: document.getElementById("skills").value.split(",").map(skill=>skill.trim()).filter(Boolean)
      };
      interviewSeconds = 0;
      createInterview(config);
      location.hash = "interview";
    });
  }

  document.querySelector('[data-action="submit-answer"]')?.addEventListener("click", () => submitAnswer(false));
  document.querySelector('[data-action="skip-answer"]')?.addEventListener("click", () => submitAnswer(true));
  document.querySelector('[data-action="save-question"]')?.addEventListener("click", () => {
    const session = store.get("iq_activeInterview");
    if (!session) return;
    const question = session.questions[session.answers.length];
    const saved = store.get("iq_savedQuestions", []);
    if (saved.includes(question)) { toast("This question is already saved."); return; }
    saved.push(question);
    store.set("iq_savedQuestions", saved);
    const button = document.querySelector('[data-action="save-question"]');
    if (button) {
      button.textContent = "Saved";
      button.classList.add("btn-primary");
      button.setAttribute("aria-pressed", "true");
    }
    toast("Question saved for later.");
  });
  document.querySelectorAll('[data-action="view-interview"]').forEach(button => button.addEventListener("click", () => {
    const user = currentUser();
    const session = getSessions().find(item => item.id === button.dataset.id && item.userId === user?.id && item.status === "completed");
    if (!session) { toast("That interview report is no longer available."); return; }
    store.set("iq_latestResult", session);
    location.hash = "results";
  }));
  document.querySelector('[data-action="end-interview"]')?.addEventListener("click", () => {
    const session = store.get("iq_activeInterview");
    if (!session) return;
    session.status = "ended";
    updateActiveAndStored(session);
    store.set("iq_activeInterview", null);
    toast("Interview ended.");
    location.hash = "dashboard";
  });
  document.querySelectorAll('[data-action="remove-saved"]').forEach(button => button.addEventListener("click", event => {
    const saved = store.get("iq_savedQuestions", []);
    saved.splice(Number(event.currentTarget.dataset.index),1);
    store.set("iq_savedQuestions",saved);
    toast("Question removed from saved questions.");
    render();
  }));
  const savedSearch = document.getElementById("savedSearch");
  savedSearch?.addEventListener("input", () => {
    const query = savedSearch.value.trim().toLowerCase();
    const items = [...document.querySelectorAll("[data-saved-item]")];
    let visible = 0;
    items.forEach(item => {
      item.hidden = !item.textContent.toLowerCase().includes(query);
      if (!item.hidden) visible++;
    });
    const noResults = document.getElementById("savedNoResults");
    if (noResults) noResults.hidden = visible > 0;
  });
  const historySearch = document.getElementById("historySearch");
  const historyStatus = document.getElementById("historyStatus");
  const filterHistory = () => {
    const query = historySearch?.value.trim().toLowerCase() || "";
    const selectedStatus = historyStatus?.value || "all";
    const rows = [...document.querySelectorAll("[data-history-row]")];
    let visible = 0;
    rows.forEach(row => {
      const matches = row.textContent.toLowerCase().includes(query)
        && (selectedStatus === "all" || row.dataset.status === selectedStatus);
      row.hidden = !matches;
      if (matches) visible++;
    });
    const noResults = document.getElementById("historyNoResults");
    if (noResults) noResults.hidden = visible > 0;
  };
  historySearch?.addEventListener("input", filterHistory);
  historyStatus?.addEventListener("change", filterHistory);
  document.getElementById("profileForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const user = currentUser();
    const name = document.getElementById("profileName").value.trim();
    const email = document.getElementById("profileEmail").value.trim().toLowerCase();
    const error = document.getElementById("profileError");
    const users = store.get("iq_users", []);
    if (users.some(candidate => candidate.id !== user.id && candidate.email.toLowerCase() === email)) {
      error.textContent = "Another local account already uses this email.";
      return;
    }
    const updatedUser = { ...user, name, email };
    store.set("iq_currentUser", updatedUser);
    store.set("iq_users", users.map(candidate => candidate.id === user.id ? updatedUser : candidate));
    toast("Profile updated.");
    render();
  });

  document.querySelectorAll('[data-action="toggle-roadmap"]').forEach(button => button.addEventListener("click", event => {
    const user = currentUser();
    if (!user) return;
    const progress = store.get("iq_roadmapProgress", {});
    const completed = progress[user.id] || [];
    const index = Number(event.currentTarget.dataset.index);
    progress[user.id] = completed.includes(index) ? completed.filter(item=>item!==index) : [...completed,index];
    store.set("iq_roadmapProgress",progress);
    toast(progress[user.id].includes(index) ? "Roadmap step completed." : "Roadmap step reopened.");
    render();
  }));
}

window.addEventListener("hashchange", render);
render();
