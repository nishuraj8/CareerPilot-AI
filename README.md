# CareerPilot AI

**An AI-powered career development companion for students and fresh graduates.**

CareerPilot AI helps a learner move from career confusion to a structured development journey. It combines career exploration, a beginner skill check, a personalised starter roadmap, practical portfolio project ideas and progress tracking.

## Demo video

**Screen recording (Google Drive):** https://drive.google.com/file/d/1UVittbJZH2ybammcxKEolYBnKPPmXINV/view?usp=drivesdk

Before submission:
1. Record a screen demonstration of the working project.
2. Upload the recording to Google Drive.
3. Set General access to **Anyone with the link — Viewer**.
4. Replace the placeholder above with the share link.
5. Open the link in a private/incognito window to verify that judges can view it.

## Features

- **Student profile:** name, education, experience level, career goal and study availability.
- **Career discovery:** select interests and existing skills to receive explainable exploratory career matches.
- **Skill assessment:** short multiple-choice quiz with score and explanations.
- **Skill-gap direction:** see skills to explore for each career path.
- **Learning roadmap:** milestone checklist, project ideas and progress tracking.
- **AI career guide:** generates a structured plan using Gemini when an API key is configured; a clearly labelled local demo fallback is available without a key.
- **Responsive interface:** designed for mobile screens as well as desktop.
- **Local persistence:** profile, skills and completed tasks are saved in the browser using localStorage.

## Technology

- React 18
- Vite
- JavaScript
- CSS
- Lucide React icons
- Node.js + Express API
- Google Gemini API (optional, for live AI guidance)

## Run locally / in GitHub Codespaces

You need Node.js 18 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite forwarded port **5173** in Codespaces. The Express API runs on port **3001**.

### Enable Gemini AI (optional)

1. Create an API key in Google AI Studio.
2. Put it in your local `.env` file:

```env
GEMINI_API_KEY=your_real_api_key
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```

3. Stop and restart `npm run dev`.

**Never commit `.env` or expose your API key in frontend code.** The `.env` file is ignored by Git.

Without a Gemini key, the AI Guide uses a local rule-based demonstration response and labels it as demo guidance. Do not describe that fallback as a live AI model.

## Production build

```bash
npm run build
```

The static frontend is generated in `dist/`. The AI endpoint is a separate Express server and must also be deployed for live Gemini functionality.

## How to demonstrate

1. Open Home and show the career goal and progress dashboard.
2. Open Career; select interests and skills; generate career matches.
3. Open Assess; answer the five questions and show the score and explanations.
4. Open Roadmap; mark a milestone complete and show progress updating.
5. Generate AI guidance. If Gemini is configured, show the Gemini label; otherwise explain that the local demo fallback is being used.
6. Open Profile and show that the learner can update their goal and weekly study time.

## Limitations and responsible use

- Career match percentages are transparent, illustrative heuristic scores, not scientifically validated assessments or employment predictions.
- The quiz is a small beginner knowledge check, not a formal certification.
- Learning suggestions are educational guidance and do not guarantee a job, internship or admission.
- Data is stored in the current browser only; this MVP does not include user accounts or cloud synchronisation.
- Gemini output should be reviewed by the learner. Do not enter sensitive personal information.

## Hackathon alignment

This MVP addresses the challenge through student onboarding, career exploration, skill assessment, skill-gap direction, personalised learning plans, practical projects, progress tracking and an optional Gemini-powered guidance endpoint.

## Author

Built as a solo hackathon MVP.
