"use client";

import { useEffect, useState } from "react";

type Product = "Cigarette" | "Vape" | "Pipe" | "Hookah";
type Help = "settle" | "distract" | "sensory" | "understand";

const products: Product[] = ["Cigarette", "Vape", "Pipe", "Hookah"];

const contexts: Record<Product, string[]> = {
  Cigarette: ["I have one / it’s within reach", "I need to get one", "I’m thinking of buying one", "Someone offered me one", "Something else"],
  Vape: ["It’s with me / within reach", "I need to find it", "I need to get or buy one", "Someone offered it to me", "Something else"],
  Pipe: ["I have my pipe and tobacco", "I need to get or prepare them", "Someone offered me a smoke", "Something else"],
  Hookah: ["It’s ready or available", "I need to set it up", "I need to get supplies", "Someone is arranging / inviting me", "Something else"],
};

const helps: { id: Help; title: string; description: string }[] = [
  { id: "settle", title: "Help me settle", description: "A calming focus for this moment." },
  { id: "distract", title: "Distract me", description: "Give my attention something else to do." },
  { id: "sensory", title: "Sensory reset", description: "Use movement or your senses." },
  { id: "understand", title: "Understand the urge", description: "Explore what may be feeding it." },
];

const activities: Record<Help, { title: string; description: string }[]> = {
  settle: [
    { title: "Breathing wave", description: "Follow the visual rhythm. Keep breathing comfortable; skip the counting if it doesn’t suit you." },
    { title: "Ride the wave", description: "Notice where the urge is felt. Observe it changing without needing to push it away." },
    { title: "Orient to the room", description: "Slowly notice what is around you, one thing at a time." },
  ],
  distract: [
    { title: "Quick maths", description: "Solve a few simple sums. This is a diversion, not a test." },
    { title: "Word shuffle", description: "Unscramble the word using the clue." },
    { title: "Pattern spotter", description: "Find what comes next in the sequence." },
  ],
  sensory: [
    { title: "Animated hand movements", description: "Follow a comfortable movement. Watching is fine too." },
    { title: "Texture detective", description: "Explore the texture of an ordinary object nearby." },
    { title: "Sound map", description: "Listen for different layers of sound around you." },
  ],
  understand: [
    { title: "What came before it?", description: "Explore the situation or cue just before the urge." },
    { title: "Thought, feeling, urge", description: "Notice what you’re thinking, feeling, and wanting to do." },
    { title: "What might help next?", description: "Choose a small next step that fits this moment." },
  ],
};

const sums = [
  ["7 + 5", "12"], ["14 − 6", "8"], ["9 + 8", "17"], ["20 − 7", "13"],
  ["6 + 6", "12"], ["18 − 9", "9"], ["4 + 13", "17"], ["16 − 8", "8"],
];

const words = [
  ["A place to rest your head", "LOWPIL", "PILLOW"],
  ["Something you read", "KOOB", "BOOK"],
  ["A bright object in the night sky", "NOOM", "MOON"],
  ["A drink made from leaves", "AET", "TEA"],
];

const patterns = [
  ["2, 4, 6, 8, ?", "10"],
  ["1, 3, 5, 7, ?", "9"],
  ["A, C, E, G, ?", "I"],
  ["3, 6, 9, 12, ?", "15"],
];

const triggers = [
  "Stress or something upsetting", "A familiar routine or cue", "Boredom or wanting stimulation",
  "Being around someone smoking", "A nicotine urge or withdrawal", "A thought about smoking",
  "Not sure", "Something else",
];

const feelings = [
  "Stressed", "Restless", "Lonely", "Bored", "Tired", "Wanting a break",
  "Numb", "Not sure", "Something else",
];

const nextSteps = [
  "Pause for another minute", "Change where I am", "Use a response with someone",
  "Do a small different activity", "Get support from someone",
  "Make a deliberate choice", "Not sure yet",
];

function HandArt({ movement }: { movement: number }) {
  return (
    <svg viewBox="0 0 220 190" className="itu-hand" role="img" aria-label="Animated hand movement">
      <circle cx="110" cy="94" r="78" className="hand-ring" />
      <path className={`hand-line hand-${movement}`} d="M57 126 44 110Q38 103 45 97T58 99L74 114V65Q74 57 82 57T90 65V43Q90 35 98 35T106 43V51Q106 43 114 43T122 51V67Q122 59 130 59T138 67V119Q138 151 109 155H89Q66 151 57 126Z" />
      {movement === 0 && <><path className="motion-trace" d="M80 145Q76 110 82 67" /><circle className="motion-dot" cx="82" cy="67" r="5" /></>}
      {movement === 1 && <g className="motion-taps"><circle cx="82" cy="64" r="5" /><circle cx="98" cy="42" r="5" /><circle cx="114" cy="50" r="5" /><circle cx="130" cy="66" r="5" /></g>}
      {movement === 2 && <><path className="motion-open" d="M54 52Q37 68 42 88M166 52Q183 68 178 88" /><path className="hand-line" d="M72 163Q110 177 148 163" /></>}
    </svg>
  );
}

function Hint({ context }: { context: string }) {
  let text = "Let’s create a little space between the urge and what happens next.";
  if (context.includes("within reach") || context.includes("with me")) text = "If it feels okay, put a little distance between you and the item, or turn your attention away from it.";
  else if (context.includes("get") || context.includes("find") || context.includes("buy")) text = "You could stay where you are for this short pause before deciding whether to get or buy anything.";
  else if (context.includes("offered") || context.includes("inviting") || context.includes("arranging")) text = "You could say, “Not right now, I’m taking a minute,” or step away if that feels easier.";
  return <div className="itu-note">{text}</div>;
}

export default function InterruptTheUrge() {
  const [step, setStep] = useState(0);
  const [product, setProduct] = useState<Product | "">("");
  const [context, setContext] = useState("");
  const [company, setCompany] = useState("");
  const [help, setHelp] = useState<Help | "">("");
  const [activity, setActivity] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [count, setCount] = useState(4);
  const [movement, setMovement] = useState(0);
  const [checks, setChecks] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [urge, setUrge] = useState("");

  useEffect(() => {
    if (!breathing) return;
    const timer = window.setInterval(() => {
      setCount((n) => {
        if (n > 1) return n - 1;
        if (phase === "in") {
          setPhase("out");
          return 8;
        }
        setPhase("in");
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathing, phase]);

  const current = help ? activities[help][activity] : null;

  function startPause() {
    setActivity(0);
    setRound(0);
    setAnswer("");
    setFeedback("");
    setScore(0);
    setChecks([]);
    setNotes("");
    setBreathing(help === "settle");
    setPhase("in");
    setCount(4);
    setStep(4);
  }

  function toggle(value: string) {
    setChecks((old) => old.includes(value) ? old.filter((x) => x !== value) : [...old, value]);
  }

  function nextActivity() {
    setActivity((n) => n + 1);
    setRound(0);
    setAnswer("");
    setFeedback("");
    setChecks([]);
    setNotes("");
    setBreathing(false);
  }

  function check(expected: string) {
    if (!answer.trim()) return;
    const correct = answer.trim().toUpperCase() === expected.toUpperCase();
    if (correct) setScore((n) => n + 1);
    setFeedback(correct ? "That’s it!" : `The answer was ${expected}.`);
  }

  function reset() {
    setStep(0);
    setProduct("");
    setContext("");
    setCompany("");
    setHelp("");
    setBreathing(false);
  }

  return (
    <main className="itu-page">
      <style jsx global>{`
        .itu-page{min-height:100vh;padding:48px 16px 64px;color:#554b51;background:radial-gradient(circle at 12% 10%,#f8e8ef,transparent 34%),radial-gradient(circle at 90% 82%,#e8e5e9,transparent 34%),#f3f0f2}
        .itu-shell{width:min(900px,100%);margin:auto}
        .itu-kicker,.itu-eyebrow{color:#b65f83;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
        .itu-title{margin:14px 0 0;font-size:clamp(44px,8vw,76px);line-height:.98;letter-spacing:-.05em;font-weight:750}
        .itu-copy{color:#82767e;font-size:14px;line-height:1.75;max-width:650px;margin:16px 0 0}
        .itu-steps{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 18px;font-size:10px;font-weight:750;color:#a59aa1}
        .itu-step{background:#e7e2e6;border-radius:999px;padding:8px 11px}.itu-step.active{background:#f0d5e0;color:#a94e75}
        .itu-card{background:#ffffffd9;border:1px solid #e9e0e5;border-radius:28px;padding:clamp(22px,5vw,46px);box-shadow:0 18px 55px #57434e14}
        .itu-heading{margin:10px 0 0;font-size:clamp(27px,4.5vw,43px);line-height:1.12;letter-spacing:-.035em;font-weight:600}
        .itu-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:11px;margin-top:24px}
        .itu-option{appearance:none;text-align:left;border:1px solid #e6dce2;border-radius:17px;background:#fbf9fa;color:#665b63;padding:16px;font:inherit;font-size:13px;cursor:pointer;transition:.16s}
        .itu-option:hover{border-color:#d49ab4;background:#fff7fa}.itu-option.selected{border-color:#c27698;background:#f7e6ee;color:#994d70}
        .itu-option strong{display:block;font-size:14px;margin-bottom:5px}.itu-option span{display:block;font-size:12px;line-height:1.55;opacity:.8}
        .itu-buttons{display:flex;flex-wrap:wrap;gap:9px;margin-top:26px}
        .itu-button{border:0;border-radius:999px;background:#bd6f93;color:white;padding:12px 20px;font:inherit;font-size:13px;font-weight:750;cursor:pointer}
        .itu-button:hover{background:#a9587e}.itu-button:disabled{opacity:.38;cursor:not-allowed}
        .itu-button.secondary{background:#f1edf0;border:1px solid #e4dbe1;color:#766a72}
        .itu-note{margin-top:20px;padding:15px 18px;border-radius:15px;background:#f8edf2;color:#806674;font-size:13px;line-height:1.7}
        .itu-visual{margin-top:23px;min-height:245px;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid #eee3e9;border-radius:22px;background:radial-gradient(ellipse at center,#f9edf2,#f7f5f7 72%);padding:18px}
        .itu-orb{position:absolute;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8a9c5,#c7b7d5 58%,transparent 75%);animation:itu-orb 5s ease-in-out infinite alternate}
        .itu-wave{position:absolute;width:120%;height:150px;left:-10%;top:50%;transform:translateY(-50%)}
        .itu-wave path{fill:none;stroke:#c47b9d;stroke-width:1.5;opacity:.5;animation:itu-wave 7s ease-in-out infinite}
        .itu-center{position:relative;z-index:2;text-align:center;color:#75616d}.itu-center strong{display:block;font-size:16px}.itu-center span{display:block;color:#b65f83;font-size:48px;line-height:1.1;font-weight:700}
        .itu-small{color:#9a8d95;font-size:12px;line-height:1.7;margin-top:12px}
        .itu-game{margin-top:23px;padding:23px;text-align:center;border-radius:21px;background:#f8f4f6;border:1px solid #eee4e9}
        .itu-game-label{color:#b65f83;font-size:10px;letter-spacing:.12em;text-transform:uppercase;font-weight:800}
        .itu-question{font-size:clamp(34px,7vw,56px);margin:14px 0 18px;color:#5e535a}
        .itu-input{width:150px;max-width:100%;padding:12px;border-radius:12px;border:1px solid #dfd2da;background:white;color:#51484d;font:inherit;font-size:16px}
        .itu-answer-row{display:flex;justify-content:center;flex-wrap:wrap;gap:9px}
        .itu-hand{width:190px;height:165px;color:#bd6f93;margin:8px auto}
        .hand-line{fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
        .hand-ring{fill:none;stroke:currentColor;stroke-opacity:.16}
        .motion-trace,.motion-open{fill:none;stroke:#d7a2ba;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:5 6}
        .motion-trace{animation:trace 3s ease-in-out infinite}.motion-dot{fill:#d7a2ba;animation:dot 3s ease-in-out infinite}
        .motion-taps circle{fill:#d7a2ba;animation:tap 2.4s ease-in-out infinite}.motion-taps circle:nth-child(2){animation-delay:.4s}.motion-taps circle:nth-child(3){animation-delay:.8s}.motion-taps circle:nth-child(4){animation-delay:1.2s}
        .motion-open{animation:open 3s ease-in-out infinite}
        .itu-reflection{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px;margin-top:20px}
        .itu-check{display:flex;gap:10px;align-items:flex-start;padding:12px;border:1px solid #e8dfe4;background:#fbf9fa;border-radius:13px;color:#756971;font-size:12px;line-height:1.5;cursor:pointer}
        .itu-check input{accent-color:#bd6f93;margin-top:2px}
        .itu-textarea{width:100%;min-height:100px;margin-top:14px;padding:14px;resize:vertical;border-radius:14px;border:1px solid #e4d9e0;background:#fbf9fa;color:#51484d;font:inherit;font-size:13px}
        @keyframes itu-wave{0%,100%{transform:translateX(-15px) scaleY(.8)}50%{transform:translateX(15px) scaleY(1.15)}}
        @keyframes itu-orb{from{transform:scale(.8);opacity:.55}to{transform:scale(1.25);opacity:1}}
        @keyframes trace{0%,100%{stroke-dashoffset:60}50%{stroke-dashoffset:0}}
        @keyframes dot{0%,100%{transform:translateY(50px)}50%{transform:translateY(-5px)}}
        @keyframes tap{0%,15%,100%{opacity:.15;transform:scale(.7)}25%,40%{opacity:1;transform:scale(1.2)}}
        @keyframes open{0%,100%{opacity:.3;transform:scale(.9)}50%{opacity:1;transform:scale(1.08)}}
        @media(max-width:600px){.itu-page{padding:35px 12px}.itu-card{border-radius:22px}.itu-options{grid-template-columns:1fr}}
        @media(prefers-reduced-motion:reduce){.itu-wave path,.itu-orb,.motion-trace,.motion-dot,.motion-taps circle,.motion-open{animation:none}}
      `}</style>

      <div className="itu-shell">
        <div className="itu-kicker">Systemine / Smoking Regulation Buddy</div>
        <h1 className="itu-title">Interrupt<br />the urge.</h1>
        <p className="itu-copy">You don’t have to decide anything about quitting right now. Let’s make a little space between the urge and what happens next.</p>

        <div className="itu-steps">
          {["Choose", "Context", "Support", "Pause", "Check"].map((label, i) => (
            <span key={label} className={`itu-step ${i === Math.min(step, 4) ? "active" : ""}`}>{i + 1} {label}</span>
          ))}
        </div>

        <section className="itu-card">
          {step === 0 && <>
            <div className="itu-eyebrow">First, a quick check-in</div>
            <h2 className="itu-heading">What are you craving right now?</h2>
            <div className="itu-options">{products.map((p) => <button key={p} className={`itu-option ${product === p ? "selected" : ""}`} onClick={() => { setProduct(p); setContext(""); }}><strong>{p}</strong></button>)}</div>
            <div className="itu-buttons"><button className="itu-button" disabled={!product} onClick={() => setStep(1)}>Continue →</button></div>
          </>}

          {step === 1 && product && <>
            <div className="itu-eyebrow">Your situation</div>
            <h2 className="itu-heading">What would it take to smoke right now?</h2>
            <div className="itu-options">{contexts[product].map((c) => <button key={c} className={`itu-option ${context === c ? "selected" : ""}`} onClick={() => setContext(c)}>{c}</button>)}</div>
            <div className="itu-buttons"><button className="itu-button" disabled={!context} onClick={() => setStep(2)}>Continue →</button><button className="itu-button secondary" onClick={() => setStep(0)}>Back</button></div>
          </>}

          {step === 2 && <>
            <div className="itu-eyebrow">Your surroundings</div>
            <h2 className="itu-heading">Are you alone or with others?</h2>
            <div className="itu-options">{["I’m alone", "I’m with people who are smoking", "Someone is offering / inviting me", "Other / not sure"].map((c) => <button key={c} className={`itu-option ${company === c ? "selected" : ""}`} onClick={() => setCompany(c)}>{c}</button>)}</div>
            <Hint context={context} />
            <div className="itu-buttons"><button className="itu-button" disabled={!company} onClick={() => setStep(3)}>Continue →</button><button className="itu-button secondary" onClick={() => setStep(1)}>Back</button></div>
          </>}

          {step === 3 && <>
            <div className="itu-eyebrow">Choose your kind of pause</div>
            <h2 className="itu-heading">What would help most right now?</h2>
            <div className="itu-options">{helps.map((h) => <button key={h.id} className={`itu-option ${help === h.id ? "selected" : ""}`} onClick={() => setHelp(h.id)}><strong>{h.title}</strong><span>{h.description}</span></button>)}</div>
            <div className="itu-buttons"><button className="itu-button" disabled={!help} onClick={startPause}>Start my pause →</button><button className="itu-button secondary" onClick={() => setStep(2)}>Back</button></div>
          </>}

          {step === 4 && help && current && <>
            <div className="itu-eyebrow">{helps.find((h) => h.id === help)?.title} / Exercise {activity + 1} of 3</div>
            <h2 className="itu-heading">{current.title}</h2>
            <p className="itu-copy">{current.description}</p>

            {help === "settle" && activity === 0 && <div className="itu-visual">
              <div className="itu-orb" />
              <svg className="itu-wave" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 75C100 10 150 140 250 75S400 140 500 75 650 140 750 75 900 140 1000 75" /><path d="M0 75C100 30 150 120 250 75S400 120 500 75 650 120 750 75 900 120 1000 75" /></svg>
              <div className="itu-center"><strong>{breathing ? (phase === "in" ? "Breathe in" : "Breathe out") : "Breathing pause"}</strong><span>{breathing ? count : "♡"}</span><div className="itu-small">Follow gently. Breathe normally if counting feels uncomfortable.</div></div>
            </div>}

            {help === "settle" && activity === 1 && <div className="itu-note"><strong>Notice the wave:</strong><br />Where do you notice the urge in your body? Is it steady, rising, or shifting? You don’t need to change it. Stay curious for a few breaths, then continue whenever you’re ready.</div>}

            {help === "settle" && activity === 2 && <div className="itu-note"><strong>Orient to your surroundings:</strong><br />Look around slowly. Name five things you see, four things you feel, and three things you hear. Skip any part that doesn’t feel useful.</div>}

            {help === "distract" && activity === 0 && <div className="itu-game"><div className="itu-game-label">Quick maths · Score {score}</div><div className="itu-question">{sums[round % sums.length][0]}</div><div className="itu-answer-row"><input className="itu-input" value={answer} onChange={(e) => setAnswer(e.target.value)} inputMode="numeric" aria-label="Answer" /><button className="itu-button" onClick={() => check(sums[round % sums.length][1])}>Check</button></div><p className="itu-small">{feedback}</p><button className="itu-button secondary" onClick={() => { setRound((n) => n + 1); setAnswer(""); setFeedback(""); }}>Next sum</button></div>}

            {help === "distract" && activity === 1 && <div className="itu-game"><div className="itu-game-label">Word shuffle</div><p>{words[round % words.length][0]}</p><div className="itu-question">{words[round % words.length][1]}</div><div className="itu-answer-row"><input className="itu-input" value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Unscrambled word" /><button className="itu-button" onClick={() => check(words[round % words.length][2])}>Check</button></div><p className="itu-small">{feedback}</p><button className="itu-button secondary" onClick={() => { setRound((n) => n + 1); setAnswer(""); setFeedback(""); }}>Next word</button></div>}

            {help === "distract" && activity === 2 && <div className="itu-game"><div className="itu-game-label">Pattern spotter</div><div className="itu-question">{patterns[round % patterns.length][0]}</div><div className="itu-answer-row"><input className="itu-input" value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Next item" /><button className="itu-button" onClick={() => check(patterns[round % patterns.length][1])}>Check</button></div><p className="itu-small">{feedback}</p><button className="itu-button secondary" onClick={() => { setRound((n) => n + 1); setAnswer(""); setFeedback(""); }}>Next pattern</button></div>}

            {help === "sensory" && activity === 0 && <div className="itu-game"><HandArt movement={movement} /><p>{["Trace one finger slowly with your opposite thumb.", "Touch your thumb to each fingertip in sequence.", "Gently open your hand, then relax it."][movement]}</p><button className="itu-button secondary" onClick={() => setMovement((n) => (n + 1) % 3)}>Show another movement</button></div>}

            {help === "sensory" && activity === 1 && <div className="itu-game"><div className="itu-game-label">Texture detective</div><p>Choose an ordinary object nearby. Notice its texture, temperature, weight, edges, or surface. You can explore it with your hands or simply look at it.</p><div className="itu-options">{["Smooth", "Rough", "Soft", "Cool", "Warm", "Not sure"].map((x) => <button key={x} className={`itu-option ${checks.includes(x) ? "selected" : ""}`} onClick={() => toggle(x)}>{x}</button>)}</div></div>}

            {help === "sensory" && activity === 2 && <div className="itu-game"><div className="itu-game-label">Sound map</div><p>Listen without searching too hard. Which sounds are close? Which are far away? Is there a steady sound, an occasional sound, or a pause?</p><div className="itu-options">{["A nearby sound", "A distant sound", "A steady sound", "A sound that comes and goes", "A moment of quiet"].map((x) => <button key={x} className={`itu-option ${checks.includes(x) ? "selected" : ""}`} onClick={() => toggle(x)}>{x}</button>)}</div></div>}

            {help === "understand" && activity === 0 && <><p className="itu-copy">What was happening just before the urge appeared?</p><div className="itu-reflection">{triggers.map((x) => <label className="itu-check" key={x}><input type="checkbox" checked={checks.includes(x)} onChange={() => toggle(x)} />{x}</label>)}</div><textarea className="itu-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything else you noticed? (optional)" /></>}

            {help === "understand" && activity === 1 && <><p className="itu-copy">What feels closest to your experience right now?</p><div className="itu-reflection">{feelings.map((x) => <label className="itu-check" key={x}><input type="checkbox" checked={checks.includes(x)} onChange={() => toggle(x)} />{x}</label>)}</div><textarea className="itu-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What thought or feeling is present? (optional)" /></>}

            {help === "understand" && activity === 2 && <><p className="itu-copy">What might support you for the next few minutes?</p><div className="itu-reflection">{nextSteps.map((x) => <label className="itu-check" key={x}><input type="checkbox" checked={checks.includes(x)} onChange={() => toggle(x)} />{x}</label>)}</div><textarea className="itu-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What feels doable? (optional)" /></>}

            <div className="itu-buttons">
              {activity < 2 ? <button className="itu-button" onClick={nextActivity}>Try a different exercise →</button> : <button className="itu-button" onClick={() => { setBreathing(false); setStep(5); }}>Check in →</button>}
              <button className="itu-button secondary" onClick={() => { setBreathing(false); setStep(3); }}>Choose another kind of pause</button>
            </div>
            <div className="itu-buttons"><button className="itu-button secondary" onClick={() => setBreathing((v) => !v)}>{breathing ? "Pause animation" : "Resume breathing animation"}</button></div>
          </>}

          {step === 5 && <>
            <div className="itu-eyebrow">No right or wrong answer</div>
            <h2 className="itu-heading">How’s the urge now?</h2>
            <p className="itu-copy">You can answer, or skip the rating. The goal was to make a little space, not to pass a test.</p>
            <div className="itu-options">{["Lower", "About the same", "Stronger", "Prefer not to rate"].map((x) => <button key={x} className={`itu-option ${urge === x ? "selected" : ""}`} onClick={() => setUrge(x)}>{x}</button>)}</div>
            <div className="itu-buttons"><button className="itu-button" disabled={!urge} onClick={() => setStep(6)}>Continue →</button></div>
          </>}

          {step === 6 && <>
            <div className="itu-eyebrow">You’re still in charge</div>
            <h2 className="itu-heading">What would you like to do next?</h2>
            <p className="itu-copy">You can repeat an exercise, try another, step away, smoke, or make another choice. No outcome makes this pause a failure.</p>
            <div className="itu-options">{["Try another pause", "Take another minute", "Step away or change what I’m doing", "Make my own choice"].map((x) => <button key={x} className="itu-option" onClick={() => { if (x === "Try another pause") setStep(3); else if (x === "Take another minute") setStep(4); else reset(); }}>{x}</button>)}</div>
            <div className="itu-buttons"><button className="itu-button secondary" onClick={reset}>Finish</button></div>
          </>}
        </section>
        <p className="itu-copy">This is a self-guided pause, not a test or a substitute for professional support. Use only the activities that feel comfortable for you.</p>
        <a href="https://tundra-pedestrian-2e3.notion.site/CBT-Based-Smoking-Regulation-Buddy-431e2b0af927805dae15ce297cce1e09" target="_blank" rel="noopener noreferrer">Back to workbook</a>
      </div>
    </main>
  );
}