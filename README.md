# InterviewIQ

InterviewIQ is a responsive interview practice app built with vanilla HTML, CSS, and JavaScript. Navigation uses the existing hash-based router; the project does not use React or React Router.

## Run locally

Use Node.js 20.12 or later. The backend loads the root `.env` file using Node's built-in `process.loadEnvFile`, with the file path resolved relative to `backend/server.js`. For local development, create the root `.env` file from the safe template, add your key there, and start the backend from the project root:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
node backend/server.js
```

In `.env`, set the value on the `GEMINI_API_KEY=` line. Never paste the key into source files or commit `.env`. The default model is the stable `gemini-3.5-flash-lite`; `gemini-2.5-flash` is deprecated and API access is limited to existing users. The Node server serves both the frontend and `/api/evaluate`; open the URL it prints (default `http://127.0.0.1:3001`). Do not open `index.html` directly or use a static-only preview server such as Live Server. There is no separate Vite/React dev server or frontend proxy in this project. The key stays on the server and is never included in browser code. `GEMINI_MODEL`, `PORT`, and `HOST` can also be set in `.env`.

To confirm the key was loaded without displaying it, open `http://127.0.0.1:3001/api/health`. A configured server returns `{"status":"ok","aiConfigured":true}`. If it returns `false`, check that `.env` is in the project root and restart with `node backend/server.js`.

Without `GEMINI_API_KEY`, the app still loads, but answer submission returns a visible configuration error and does not save a score.

## Pages

| Page | Route |
| --- | --- |
| Landing | `#/home` |
| Login | `#/login` |
| Signup | `#/signup` |
| Dashboard | `#/dashboard` |
| Interview setup | `#/setup` |
| Interview room | `#/interview` |
| Interview results | `#/results` |
| Interview history | `#/history` |
| Analytics | `#/analytics` |
| Skill gap analysis | `#/skill-gap` |
| Learning roadmap | `#/roadmap` |
| Saved questions | `#/saved` |
| User profile | `#/profile` |
| Settings | `#/settings` |

Protected routes send signed-out users to signup. To test the full journey, create an account, start a session, submit or skip questions, then inspect the results and analytics. You can also load each route directly by appending its hash above.

## Project structure

```text
modern-website-template/
├── .env.example
├── .gitignore
├── index.html
├── backend/
│   ├── server.js
│   └── server.test.js
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── main.test.js
└── README.md
```

## Evaluation tests

Run `node --test backend/server.test.js js/main.test.js`. The tests use mocked Gemini responses to verify that three different answers are forwarded with their complete interview context and retain distinct scores and feedback. They also verify that failed evaluations are not saved and that provider/configuration/invalid-response failures never produce a success-shaped score. They do not make live Gemini requests.

Account details, practice sessions, preferences, saved questions, and roadmap progress remain in browser local storage. AI evaluations are requested from the server and saved with the local interview session. There is no database integration yet.

Scores created by the previous local heuristic are retained in browser storage but marked as legacy in reports and excluded from current score and skill analytics.

The evaluation response uses `score`, `performanceLabel`, `strengths`, `weaknesses`, `accuracy`, `relevance`, `completeness`, `communication`, `improvementSuggestion`, and `improvedAnswer`. It also includes criterion scores and recommended topics for the existing UI.
