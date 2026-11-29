import { useEffect, useMemo, useState } from "react";
import {
  Home, Compass, ClipboardCheck, Map, User, Brain, Code, Palette,
  TrendingUp, ChevronRight, Sparkles, ArrowLeft, CheckCircle2,
  Search, Target, Flame, BookOpen, BriefcaseBusiness, LoaderCircle,
  CircleCheck, Rocket, Lightbulb, Menu
} from "lucide-react";

const CAREERS = [
  { name: "Frontend Developer", field: "Development", icon: Code, color: "#a995ff", interests: ["Building apps", "Design", "Problem solving"], skills: ["HTML", "CSS", "JavaScript"], next: ["React", "Git", "Accessibility"], projects: ["Responsive personal portfolio", "Task tracker with local storage"] },
  { name: "Full Stack Developer", field: "Development", icon: Code, color: "#78c7ff", interests: ["Building apps", "Technology", "Problem solving"], skills: ["HTML", "CSS", "JavaScript"], next: ["React", "Node.js", "APIs", "Databases", "Git"], projects: ["Student task manager", "Notes app with login and database"] },
  { name: "AI/ML Engineer", field: "AI & Data", icon: Brain, color: "#70d8c8", interests: ["AI", "Problem solving", "Technology"], skills: ["Python", "Mathematics"], next: ["Statistics", "Pandas", "Machine learning", "Model evaluation"], projects: ["Student marks analysis", "Simple image or text classifier"] },
  { name: "UI/UX Designer", field: "Design", icon: Palette, color: "#f5a4c7", interests: ["Design", "Creativity", "Technology"], skills: ["Design"], next: ["Figma", "Wireframing", "Prototyping", "Usability testing"], projects: ["Redesign a campus app", "Create a mobile onboarding prototype"] },
  { name: "Data Analyst", field: "AI & Data", icon: TrendingUp, color: "#f4c56b", interests: ["Problem solving", "Technology"], skills: ["Python", "Mathematics"], next: ["Spreadsheets", "SQL", "Statistics", "Data visualization"], projects: ["Explore a public dataset", "Build a simple dashboard"] },
  { name: "Cybersecurity Analyst", field: "Security", icon: Brain, color: "#ff9c83", interests: ["Technology", "Problem solving"], skills: ["Networking"], next: ["Linux", "Security fundamentals", "Python", "Risk analysis"], projects: ["Personal security checklist", "Local network concepts lab"] }
];

const INTERESTS = ["Building apps", "Design", "AI", "Creativity", "Technology", "Problem solving"];
const SKILLS = ["HTML", "CSS", "JavaScript", "Python", "Mathematics", "Networking", "Design", "Git"];
const QUESTIONS = [
  { q: "What does HTML mainly define on a web page?", options: ["The page structure", "The database", "The internet connection"], answer: 0, topic: "Web fundamentals", explain: "HTML describes the structure and meaning of page content." },
  { q: "Which language is commonly used to add interactivity in the browser?", options: ["SQL", "JavaScript", "Bash"], answer: 1, topic: "JavaScript", explain: "JavaScript adds behaviour and interactivity to web pages." },
  { q: "What is a variable used for in programming?", options: ["Store a value", "Style a heading", "Connect a monitor"], answer: 0, topic: "Programming basics", explain: "A variable gives a name to a value that a program can use." },
  { q: "Which tool is commonly used to track code changes?", options: ["Figma", "Git", "Excel"], answer: 1, topic: "Developer tools", explain: "Git tracks changes to files and helps manage code versions." },
  { q: "What does an API help two software systems do?", options: ["Communicate", "Charge a battery", "Increase screen brightness"], answer: 0, topic: "Backend basics", explain: "An API defines how software systems can exchange information." }
];

const initialProfile = { name: "Future Leader", education: "Student", level: "Beginner", goal: "Frontend Developer", hours: 6, weeks: 8 };
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

export default function App() {
  const [page, setPage] = useState("Home");
  const [profile, setProfile] = useState(() => readStore("cp-profile", initialProfile));
  const [interests, setInterests] = useState(() => readStore("cp-interests", ["Building apps", "Technology"]));
  const [skills, setSkills] = useState(() => readStore("cp-skills", ["HTML", "CSS", "JavaScript"]));
  const [completed, setCompleted] = useState(() => readStore("cp-completed", []));
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState([]);
  const [assessmentIndex, setAssessmentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [assessmentDone, setAssessmentDone] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiMode, setAiMode] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => localStorage.setItem("cp-profile", JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem("cp-interests", JSON.stringify(interests)), [interests]);
  useEffect(() => localStorage.setItem("cp-skills", JSON.stringify(skills)), [skills]);
  useEffect(() => localStorage.setItem("cp-completed", JSON.stringify(completed)), [completed]);

  const tasks = useMemo(() => {
    const career = CAREERS.find(c => c.name === profile.goal) || CAREERS[0];
    return [
      { title: `Learn ${career.next[0]}`, detail: "Study the basics and write short notes." },
      { title: `Practise ${career.next[1] || "core concepts"}`, detail: "Complete three small exercises." },
      { title: career.projects[0], detail: "Build a small working version and document it." },
      { title: `Publish your ${career.projects[0].toLowerCase()}`, detail: "Add a README, screenshots and a demo." },
      { title: "Review and improve", detail: "Ask for feedback and make one improvement." }
    ];
  }, [profile.goal]);
  const progress = Math.round(completed.length / tasks.length * 100);
  const filteredCareers = CAREERS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.field.toLowerCase().includes(search.toLowerCase()));

  function toggle(list, setter, item) {
    setter(list.includes(item) ? list.filter(x => x !== item) : [...list, item]);
  }
  function discover() {
    const ranked = CAREERS.map(c => {
      const i = c.interests.filter(x => interests.includes(x)).length;
      const s = c.skills.filter(x => skills.includes(x)).length;
      const score = Math.min(99, Math.round(30 + (i / c.interests.length) * 45 + (s / Math.max(1, c.skills.length)) * 24));
      return { ...c, score };
    }).sort((a, b) => b.score - a.score);
    setMatches(ranked);
  }
  async function generateGuide() {
    setAiLoading(true); setAiError(""); setAiText("");
    try {
      const response = await fetch("/api/guide", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, goal: profile.goal, skills, interests, hours: profile.hours, weeks: profile.weeks })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate guidance.");
      setAiText(data.answer); setAiMode(data.mode);
    } catch (error) {
      setAiError("AI service could not be reached. Start the app with `npm run dev` and try again. " + error.message);
    } finally { setAiLoading(false); }
  }
  function answerQuestion(option) {
    setAnswers(prev => ({ ...prev, [assessmentIndex]: option }));
  }
  function finishAssessment() {
    setAssessmentDone(true);
    const correct = QUESTIONS.filter((q, i) => answers[i] === q.answer).length;
    if (correct >= 3 && !skills.includes("JavaScript")) setSkills(prev => [...prev, "JavaScript"]);
  }
  const score = QUESTIONS.filter((q, i) => answers[i] === q.answer).length;

  const nav = [
    { name: "Home", icon: Home }, { name: "Career", icon: Compass },
    { name: "Assess", icon: ClipboardCheck }, { name: "Roadmap", icon: Map },
    { name: "Profile", icon: User }
  ];

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setPage("Home")}><span className="brand-mark"><Brain size={19}/></span><span>CareerPilot <b>AI</b></span></button>
      <span className="top-caption">YOUR PERSONAL CAREER COMPANION</span>
      <button className="avatar" onClick={() => setPage("Profile")}>{(profile.name || "S").slice(0,1).toUpperCase()}</button>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={20}/></button>
    </header>

    <div className="layout">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="side-label">WORKSPACE</div>
        {nav.map(item => { const Icon = item.icon; return <button key={item.name} className={`side-link ${page === item.name ? "active" : ""}`} onClick={() => { setPage(item.name); setMenuOpen(false); }}><Icon size={18}/>{item.name}</button>; })}
        <div className="side-tip"><Lightbulb size={17}/><b>Small steps count</b><p>Build a little every day. Your progress adds up.</p></div>
      </aside>

      <main className="main-content">
        {page === "Home" && <div className="page">
          <section className="hero"><div><p className="eyebrow">WELCOME BACK</p><h1>Hey {profile.name || "Future Leader"},<br/><span>your future starts here.</span> ✨</h1><p className="muted">Turn career confusion into a clear, achievable learning journey.</p><button className="primary" onClick={() => setPage("Career")}><Compass size={17}/> Explore careers</button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-brain"><Brain size={70}/></div><span className="float-tag">Learn · Build · Grow</span></div></section>
          <section className="stats-grid">
            <div className="stat-card"><span className="stat-icon purple"><Target/></span><span className="stat-label">Career goal</span><b>{profile.goal}</b><small>Your current direction</small></div>
            <div className="stat-card"><span className="stat-icon teal"><Flame/></span><span className="stat-label">Roadmap progress</span><b>{progress}%</b><div className="progress"><i style={{width:`${progress}%`}}/></div></div>
            <div className="stat-card"><span className="stat-icon pink"><BookOpen/></span><span className="stat-label">Skills selected</span><b>{skills.length}</b><small>Keep building your toolkit</small></div>
          </section>
          <section className="section-head"><div><p className="eyebrow">YOUR NEXT MOVE</p><h2>Continue your journey</h2></div><button className="subtle-button" onClick={() => setPage("Roadmap")}>View roadmap <ChevronRight size={16}/></button></section>
          <div className="next-card"><div className="next-icon"><Rocket/></div><div className="grow"><b>{tasks.find((_, i) => !completed.includes(i))?.title || "You completed your starter roadmap!"}</b><p>{tasks.find((_, i) => !completed.includes(i))?.detail || "Choose a new goal or extend your learning plan."}</p></div><button className="primary small" onClick={() => setPage("Roadmap")}>Open task</button></div>
          <section className="section-head"><div><p className="eyebrow">EXPLORE</p><h2>Popular technology paths</h2></div><button className="subtle-button" onClick={() => setPage("Career")}>See all <ChevronRight size={16}/></button></section>
          <div className="career-grid">{CAREERS.slice(0,3).map(c => {const Icon=c.icon; return <button className="career-tile" key={c.name} onClick={() => {setProfile(p=>({...p,goal:c.name}));setPage("Roadmap");}}><span className="career-icon" style={{color:c.color,background:`${c.color}18`}}><Icon size={21}/></span><b>{c.name}</b><small>{c.field}</small><ChevronRight className="tile-arrow" size={17}/></button>;})}</div>
        </div>}

        {page === "Career" && <div className="page">
          <PageTitle eyebrow="CAREER DISCOVERY" title="Find a path that fits." subtitle="Explore technology roles using your interests, skills and aspirations."/>
          <div className="panel"><h3><Sparkles size={18}/> Your interests</h3><p className="muted">Choose the topics you enjoy.</p><div className="chips">{INTERESTS.map(x=><button key={x} className={`chip ${interests.includes(x)?"selected":""}`} onClick={()=>toggle(interests,setInterests,x)}>{interests.includes(x)&&<CheckCircle2 size={14}/>} {x}</button>)}</div>
            <h3 className="spaced"><Code size={18}/> Skills you already have</h3><p className="muted">Select skills you have practised, even at a beginner level.</p><div className="chips">{SKILLS.map(x=><button key={x} className={`chip ${skills.includes(x)?"selected":""}`} onClick={()=>toggle(skills,setSkills,x)}>{skills.includes(x)&&<CheckCircle2 size={14}/>} {x}</button>)}</div>
            <button className="primary full" onClick={discover}><Sparkles size={17}/> Find my career matches</button>
          </div>
          {matches.length>0&&<><SectionHeading title="Your suggested career paths" note="Exploratory matches based on your selections, not a hiring prediction."/><div className="match-list">{matches.map(c=>{const Icon=c.icon;return <article className="match-card" key={c.name}><div className="match-top"><span className="career-icon" style={{color:c.color,background:`${c.color}18`}}><Icon/></span><div className="grow"><b>{c.name}</b><small>{c.field}</small></div><strong className="match-score">{c.score}%</strong></div><div className="progress"><i style={{width:`${c.score}%`}}/></div><p className="muted">Skills to explore: {c.next.join(" · ")}</p><button className="text-action" onClick={()=>{setProfile(p=>({...p,goal:c.name}));setPage("Roadmap");}}>Build this roadmap <ChevronRight size={15}/></button></article>;})}</div></>}
          <SectionHeading title="Explore all careers"/><div className="search-field"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search roles or fields..."/></div><div className="career-grid">{filteredCareers.map(c=>{const Icon=c.icon;return <button className="career-tile" key={c.name} onClick={()=>{setProfile(p=>({...p,goal:c.name}));setPage("Roadmap");}}><span className="career-icon" style={{color:c.color,background:`${c.color}18`}}><Icon/></span><b>{c.name}</b><small>{c.field}</small><ChevronRight className="tile-arrow" size={17}/></button>;})}</div>
        </div>}

        {page === "Assess" && <div className="page">
          <PageTitle eyebrow="SKILL CHECK" title="Check your foundations." subtitle="A short beginner quiz to help you reflect on your current knowledge."/>
          {!assessmentDone ? <div className="panel quiz-panel"><div className="quiz-meta"><span>QUESTION {assessmentIndex+1} OF {QUESTIONS.length}</span><span>{Math.round((assessmentIndex+1)/QUESTIONS.length*100)}%</span></div><div className="progress"><i style={{width:`${(assessmentIndex+1)/QUESTIONS.length*100}%`}}/></div><h2>{QUESTIONS[assessmentIndex].q}</h2><div className="option-list">{QUESTIONS[assessmentIndex].options.map((option,i)=><button key={option} className={`option ${answers[assessmentIndex]===i?"chosen":""}`} onClick={()=>answerQuestion(i)}><span>{String.fromCharCode(65+i)}</span>{option}{answers[assessmentIndex]===i&&<CheckCircle2 size={17}/>}</button>)}</div><div className="quiz-actions"><button className="secondary" disabled={assessmentIndex===0} onClick={()=>setAssessmentIndex(i=>i-1)}>Previous</button>{assessmentIndex<QUESTIONS.length-1?<button className="primary" disabled={answers[assessmentIndex]===undefined} onClick={()=>setAssessmentIndex(i=>i+1)}>Next question <ChevronRight size={16}/></button>:<button className="primary" disabled={answers[assessmentIndex]===undefined} onClick={finishAssessment}>Finish assessment</button>}</div></div>:<div className="panel result-panel"><span className="result-badge"><CheckCircle2/></span><p className="eyebrow">ASSESSMENT COMPLETE</p><h2>{score} / {QUESTIONS.length} correct</h2><p className="muted">{score>=4?"Great foundation. Keep practising and try a small project.":score>=2?"Good start. Review the explanations and practise the basics.":"Every expert starts somewhere. Revisit the fundamentals and try again."}</p><div className="review-list">{QUESTIONS.map((q,i)=><div className="review-row" key={q.topic}><b>{q.topic}</b><span className={answers[i]===q.answer?"correct":"incorrect"}>{answers[i]===q.answer?"Correct":"Review"}</span><small>{q.explain}</small></div>)}</div><button className="primary full" onClick={()=>{setAssessmentIndex(0);setAnswers({});setAssessmentDone(false);}}>Retake assessment</button></div>}
        </div>}

        {page === "Roadmap" && <div className="page">
          <PageTitle eyebrow="PERSONALISED LEARNING" title="Your next steps, made clear." subtitle="A starter plan you can adapt as your skills grow."/>
          <div className="goal-banner"><div><p className="eyebrow">CURRENT CAREER GOAL</p><b>{profile.goal}</b><small>{profile.weeks}-week starter roadmap · {profile.hours} study hours/week</small></div><button className="secondary" onClick={()=>setPage("Profile")}>Edit goal</button></div>
          <div className="roadmap-list">{tasks.map((task,i)=><div className={`roadmap-task ${completed.includes(i)?"done":""}`} key={task.title}><button className="task-check" onClick={()=>setCompleted(prev=>prev.includes(i)?prev.filter(x=>x!==i):[...prev,i])}>{completed.includes(i)?<CircleCheck/>:<span>{i+1}</span>}</button><div className="grow"><b>{task.title}</b><p>{task.detail}</p><small>Milestone {i+1}</small></div><span className="task-status">{completed.includes(i)?"Completed":"To do"}</span></div>)}</div>
          <div className="panel project-panel"><h3><BriefcaseBusiness size={18}/> Project ideas for your goal</h3>{(CAREERS.find(c=>c.name===profile.goal)||CAREERS[0]).projects.map((p,i)=><div className="project-row" key={p}><span>{i+1}</span><div><b>{p}</b><small>Portfolio practice · {i===0?"Beginner":"Beginner to intermediate"}</small></div></div>)}</div>
          <div className="panel ai-panel"><div className="ai-heading"><span className="brand-mark"><Sparkles size={18}/></span><div><h3>CareerPilot AI guide</h3><p className="muted">Generate a plan using your profile and selected skills.</p></div></div><button className="primary full" disabled={aiLoading} onClick={generateGuide}>{aiLoading?<><LoaderCircle className="spin"/> Generating guidance...</>:<><Sparkles size={17}/> Generate personalised AI guidance</>}</button>{aiError&&<p className="error-text">{aiError}</p>}{aiText&&<div className="ai-output"><div className="ai-mode">{aiMode==="gemini"?"Generated with Gemini AI":"Demo guidance · Add a Gemini API key for live AI"}</div><pre>{aiText}</pre></div>}</div>
        </div>}

        {page === "Profile" && <div className="page">
          <PageTitle eyebrow="YOUR PROFILE" title="Make this journey yours." subtitle="Your details help tailor career suggestions and learning plans."/>
          <div className="panel profile-form"><label>Your name<input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))}/></label><label>Education / current status<input value={profile.education} onChange={e=>setProfile(p=>({...p,education:e.target.value}))}/></label><label>Current experience<select value={profile.level} onChange={e=>setProfile(p=>({...p,level:e.target.value}))}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label>Career goal<select value={profile.goal} onChange={e=>setProfile(p=>({...p,goal:e.target.value}))}>{CAREERS.map(c=><option key={c.name}>{c.name}</option>)}</select></label><div className="two-fields"><label>Study hours per week<input type="number" min="1" max="40" value={profile.hours} onChange={e=>setProfile(p=>({...p,hours:Math.max(1,Math.min(40,Number(e.target.value)||1))}))}/></label><label>Plan duration (weeks)<input type="number" min="4" max="12" value={profile.weeks} onChange={e=>setProfile(p=>({...p,weeks:Math.max(4,Math.min(12,Number(e.target.value)||4))}))}/></label></div><p className="save-note"><CheckCircle2 size={16}/> Your changes are saved automatically on this device.</p></div>
        </div>}
      </main>
    </div>

    <nav className="bottom-nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.name} className={page===item.name?"active":""} onClick={()=>setPage(item.name)}><Icon size={19}/><span>{item.name}</span></button>;})}</nav>
    <footer className="footer">CareerPilot AI · A student career-development MVP · Guidance is educational, not a job guarantee.</footer>
  </div>;
}

function PageTitle({eyebrow,title,subtitle}) {
  return <div className="page-title"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{subtitle}</p></div>;
}
function SectionHeading({title,note}) {
  return <div className="section-head"><div><h2>{title}</h2>{note&&<p className="muted">{note}</p>}</div></div>;
}
