import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/guide", async (req, res) => {
  const { profile, goal, skills = [], interests = [], hours = 6, weeks = 8 } = req.body || {};
  if (!goal || typeof goal !== "string") {
    return res.status(400).json({ error: "Please provide a career goal." });
  }

  // Safe, useful fallback so the MVP still works without an API key.
  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      mode: "demo",
      answer: buildFallback(goal, skills, interests, hours, weeks)
    });
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = `You are CareerPilot AI, a careful career-learning assistant for students.
Create a realistic, beginner-friendly career development plan.
Student profile: ${JSON.stringify(profile || {})}
Career goal: ${goal}
Current skills: ${skills.join(", ") || "Not specified"}
Interests: ${interests.join(", ") || "Not specified"}
Available study time: ${hours} hours per week
Timeline: ${weeks} weeks
Return concise, actionable guidance with these headings:
1. Career fit (explain this is guidance, not a guarantee)
2. Skill gaps (separate existing skills from skills to learn)
3. Week-by-week roadmap (each week: focus, 2 practical tasks, one outcome)
4. Two portfolio projects (include beginner scope)
5. Next action for today
Do not invent certifications, job guarantees, or exact salary claims.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 1800 }
        })
      }
    );
    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API error:", data);
      return res.status(502).json({
        error: data?.error?.message || "The AI service could not complete the request. Check your API key and model."
      });
    }
    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "").join("\n").trim();
    if (!answer) throw new Error("The AI response was empty.");
    return res.json({ mode: "gemini", answer });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not generate guidance right now. Please try again." });
  }
});

function buildFallback(goal, skills, interests, hours, weeks) {
  const targetSkills = {
    "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "Git"],
    "Full Stack Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Databases", "Git"],
    "AI/ML Engineer": ["Python", "Mathematics", "Statistics", "Data analysis", "Machine learning"],
    "UI/UX Designer": ["Design principles", "Figma", "Wireframing", "Prototyping", "Usability testing"],
    "Data Analyst": ["Spreadsheets", "SQL", "Python", "Statistics", "Data visualization"],
    "Cybersecurity Analyst": ["Networking", "Linux", "Security fundamentals", "Python", "Risk analysis"]
  };
  const required = targetSkills[goal] || ["Programming fundamentals", "Git", "Problem solving", "Projects"];
  const gaps = required.filter(skill => !skills.some(s => s.toLowerCase() === skill.toLowerCase()));
  const weekCount = Math.max(4, Math.min(Number(weeks) || 8, 12));
  const perWeek = Math.max(1, Math.round((Number(hours) || 6) / 2));
  const phases = [
    "Learn the foundations and terminology",
    "Practise core concepts with small exercises",
    "Build a guided mini-project",
    "Build an independent portfolio project"
  ];
  const roadmap = Array.from({ length: weekCount }, (_, i) =>
    `Week ${i + 1}: ${phases[Math.min(3, Math.floor(i * 4 / weekCount))]}. Complete ${perWeek} focused study sessions and write down what you learned.`
  ).join("\n");
  return `Career fit\n${goal} can be explored based on your stated interests (${interests.join(", ") || "not specified"}). This is an educational starting point, not a prediction or job guarantee.\n\nSkill gaps\nSkills you already listed: ${skills.join(", ") || "None yet"}.\nSkills to develop: ${gaps.join(", ") || "Keep practising and deepen your existing skills"}.\n\n${weekCount}-week learning roadmap\n${roadmap}\n\nPortfolio projects\n1. Beginner project: Create a small, well-documented project that demonstrates ${gaps[0] || required[0]}.\n2. Portfolio project: Build a slightly larger project related to ${goal}; include a README, screenshots, and a short demo video.\n\nNext action for today\nSpend 30 minutes learning ${gaps[0] || required[0]}, then complete one small exercise.`;
}

const port = Number(process.env.PORT) || 3001;
app.listen(port, "0.0.0.0", () => console.log(`CareerPilot API running on port ${port}`));
