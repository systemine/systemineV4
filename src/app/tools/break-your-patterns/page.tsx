
"use client";

import { useEffect, useMemo, useState } from "react";

type FunctionId =
  | "relief"
  | "stimulation"
  | "routine"
  | "connection"
  | "nicotine"
  | "sensory"
  | "transition";

type PatternSelection = {
  id: string;
  categoryId: string;
  categoryTitle: string;
  statement: string;
};

type PatternStatement = {
  text: string;
  weights: Partial<Record<FunctionId, number>>;
};

type Category = {
  id: string;
  title: string;
  description: string;
  statements: PatternStatement[];
};

type ExperimentIdea = {
  id: string;
  title: string;
  description: string;
  functions: FunctionId[];
  categories: string[];
  approach: string;
};

type Experiment = {
  id: string;
  createdAt: string;
  updatedAt: string;
  selectedPatterns: PatternSelection[];
  activePatterns: string[];
  context: string;
  feelings: string;
  before: string;
  after: string;
  functions: string[];
  noticed: string;
  maintaining: string;
  experiment: string;
  experimentTitle: string;
  experimentReason: string;
  when: string;
  observe: string;
  reflection: string;
};

const WORKBOOK_URL =
  "https://tundra-pedestrian-2e3.notion.site/CBT-Based-Smoking-Regulation-Buddy-431e2b0af927805dae15ce297cce1e09";

const STORAGE_KEY = "systemine-break-your-patterns";

const CATEGORIES: Category[] = [
  {
    id: "cues",
    title: "Cues & routines",
    description: "Places, times, activities and familiar sequences.",
    statements: [
      {
        text: "I often smoke at particular times of day.",
        weights: { routine: 3, transition: 1 },
      },
      {
        text: "I associate smoking with routines, such as coffee or chai, meals, work breaks, or travelling.",
        weights: { routine: 3, transition: 2 },
      },
      {
        text: "Being in a particular place or situation makes me think about smoking.",
        weights: { routine: 3 },
      },
      {
        text: "When my usual routine happens, I may reach for a smoke before deciding whether I want one.",
        weights: { routine: 3, transition: 1 },
      },
    ],
  },
  {
    id: "automatic",
    title: "Automatic smoking",
    description: "When the behaviour happens before you have really decided.",
    statements: [
      {
        text: "I sometimes smoke without consciously deciding to.",
        weights: { routine: 3 },
      },
      {
        text: "I have found myself smoking while doing something else, then barely remembering the experience.",
        weights: { routine: 3, sensory: 1 },
      },
      {
        text: "I sometimes light another cigarette or take another puff out of habit, even when I am not sure I want it.",
        weights: { routine: 3, sensory: 1 },
      },
    ],
  },
  {
    id: "feelings",
    title: "Feelings & coping",
    description: "Emotions and moments when things feel difficult.",
    statements: [
      {
        text: "I am more likely to smoke when I feel stressed, upset, anxious, lonely, or overwhelmed.",
        weights: { relief: 3, connection: 1 },
      },
      {
        text: "Smoking feels like a way to take a break from difficult thoughts or feelings.",
        weights: { relief: 3, transition: 1 },
      },
      {
        text: "I smoke when I want to change how I feel, even briefly.",
        weights: { relief: 3 },
      },
      {
        text: "I sometimes smoke when I feel good, to maintain or extend that feeling.",
        weights: { stimulation: 2, sensory: 1 },
      },
    ],
  },
  {
    id: "social",
    title: "Social patterns",
    description: "People, belonging and shared situations.",
    statements: [
      {
        text: "I am more likely to smoke when other people around me are smoking.",
        weights: { connection: 3, routine: 1 },
      },
      {
        text: "Smoking is part of how I spend breaks or connect with others.",
        weights: { connection: 3, transition: 1 },
      },
      {
        text: "I find it difficult to imagine certain social situations without smoking.",
        weights: { connection: 3, routine: 1 },
      },
      {
        text: "I sometimes smoke because I do not want to feel left out or explain why I am not smoking.",
        weights: { connection: 3 },
      },
    ],
  },
  {
    id: "withdrawal",
    title: "Nicotine urges & withdrawal",
    description: "Cravings, discomfort and the timing of nicotine.",
    statements: [
      {
        text: "I experience strong urges to smoke after going some time without nicotine.",
        weights: { nicotine: 3 },
      },
      {
        text: "When I have not smoked for a while, I may feel restless, irritable, distracted, or uncomfortable.",
        weights: { nicotine: 3, relief: 1 },
      },
      {
        text: "Smoking soon after waking feels especially important to me.",
        weights: { nicotine: 3, routine: 1 },
      },
      {
        text: "I sometimes smoke to make an urge or uncomfortable feeling settle.",
        weights: { nicotine: 3, relief: 1 },
      },
    ],
  },
  {
    id: "sensory",
    title: "Sensory & ritual patterns",
    description: "The physical experience and familiar rituals.",
    statements: [
      {
        text: "I enjoy the hand-to-mouth movement or having something to do with my hands.",
        weights: { sensory: 3 },
      },
      {
        text: "I am drawn to the taste, inhale, or other sensory parts of smoking.",
        weights: { sensory: 3 },
      },
      {
        text: "The pause or ritual around smoking feels important to me.",
        weights: { sensory: 2, routine: 2, transition: 1 },
      },
      {
        text: "I miss the routine itself, even when I am not sure I want the nicotine.",
        weights: { routine: 2, sensory: 2 },
      },
    ],
  },
  {
    id: "stimulation",
    title: "Stimulation, focus & boredom",
    description: "Energy, attention, transitions and having something to do.",
    statements: [
      {
        text: "I smoke when I am bored or under-stimulated.",
        weights: { stimulation: 3 },
      },
      {
        text: "Smoking feels like a way to get a lift, feel more alert, or shift gears.",
        weights: { stimulation: 3, transition: 1 },
      },
      {
        text: "I reach for a smoke when I am trying to concentrate or get through a task.",
        weights: { stimulation: 3, routine: 1 },
      },
      {
        text: "Smoking gives me something to do while I wait or have nothing else going on.",
        weights: { stimulation: 2, sensory: 1, transition: 1 },
      },
    ],
  },
  {
    id: "thoughts",
    title: "Smoking-related thoughts",
    description: "Beliefs, expectations and the stories that show up.",
    statements: [
      {
        text: "I tell myself smoking will help me relax, focus, or cope.",
        weights: { relief: 2, stimulation: 1 },
      },
      {
        text: "I think a situation will not feel complete without smoking.",
        weights: { routine: 2, sensory: 1 },
      },
      {
        text: "When an urge appears, I feel as though I need to act on it right away.",
        weights: { nicotine: 2, relief: 1 },
      },
      {
        text: "I sometimes smoke because I have already decided, I might as well.",
        weights: { routine: 2, relief: 1 },
      },
    ],
  },
];

const FUNCTION_LABELS: Record<FunctionId, string> = {
  relief: "Emotional relief",
  stimulation: "Stimulation",
  routine: "Routine",
  connection: "Social connection",
  nicotine: "Nicotine relief",
  sensory: "Sensory experience",
  transition: "A pause or transition",
};

const EXPERIMENT_LIBRARY: ExperimentIdea[] = [
  {
    id: "routine-change",
    title: "Change one small part of the routine that usually leads to smoking.",
    description:
      "Keep the rest of the routine familiar, but change one small step. Notice whether the usual cue still leads automatically to smoking.",
    functions: ["routine", "transition"],
    categories: ["cues", "automatic", "thoughts"],
    approach: "Change the cue",
  },
  {
    id: "pause-and-notice",
    title: "Pause when the familiar cue appears and consciously decide what I want to do next.",
    description:
      "Create a small gap between the cue and the response. The aim is to notice the moment before acting, not to force a particular outcome.",
    functions: ["routine", "nicotine", "relief"],
    categories: ["cues", "automatic", "withdrawal", "thoughts"],
    approach: "Interrupt the automatic response",
  },
  {
    id: "different-break",
    title: "Keep the break, but experiment with doing something different during it.",
    description:
      "You may still need the pause. Try keeping the pause while changing what happens during it.",
    functions: ["transition", "routine", "stimulation"],
    categories: ["cues", "stimulation", "sensory"],
    approach: "Keep the break, change the activity",
  },
  {
    id: "social-without-smoking",
    title: "Keep the social break, but experiment with taking part without automatically joining the smoking routine.",
    description:
      "Notice whether the connection and company can remain even when smoking is not the centre of the break.",
    functions: ["connection", "routine"],
    categories: ["social", "cues"],
    approach: "Keep the connection",
  },
  {
    id: "shared-activity",
    title: "Suggest a different shared activity during a break.",
    description:
      "Try changing the shared activity rather than giving up the social moment altogether.",
    functions: ["connection", "transition", "stimulation"],
    categories: ["social", "stimulation"],
    approach: "Try another shared activity",
  },
  {
    id: "name-the-need",
    title: "Before deciding what to do, name what is bothering me and give myself a short moment to settle.",
    description:
      "Identify what you might be responding to. Then see whether a small regulation activity changes what you need in that moment.",
    functions: ["relief"],
    categories: ["feelings", "thoughts"],
    approach: "Understand the feeling",
  },
  {
    id: "step-away",
    title: "Step away from the situation for a few minutes without making smoking the automatic next step.",
    description:
      "Try changing your surroundings briefly. Notice whether the urge, emotion or situation shifts.",
    functions: ["relief", "transition", "routine"],
    categories: ["feelings", "cues", "automatic"],
    approach: "Change the immediate environment",
  },
  {
    id: "hands-busy",
    title: "Experiment with another hands-on activity during the usual smoking moment.",
    description:
      "If the hand movement or physical ritual is part of the pull, try giving your hands something else to do.",
    functions: ["sensory", "routine"],
    categories: ["sensory", "automatic"],
    approach: "Try a different sensory response",
  },
  {
    id: "sensory-pause",
    title: "Give myself a deliberate pause with a different sensory experience.",
    description:
      "Try a different taste, texture, movement or sensation. Notice which part of the ritual you were looking for.",
    functions: ["sensory", "transition"],
    categories: ["sensory", "cues"],
    approach: "Change the sensory experience",
  },
  {
    id: "short-engaging-task",
    title: "Switch to a short, engaging task during the time I usually reach for a smoke.",
    description:
      "Try a small task that gives your attention something to work with. Notice whether the urge or boredom changes.",
    functions: ["stimulation", "transition"],
    categories: ["stimulation", "automatic"],
    approach: "Give attention somewhere else to go",
  },
  {
    id: "movement-break",
    title: "Try a brief movement break when I notice myself looking for stimulation.",
    description:
      "Experiment with a short walk, stretch or change of posture. Notice whether your energy or attention shifts.",
    functions: ["stimulation", "transition", "relief"],
    categories: ["stimulation", "feelings"],
    approach: "Change your energy",
  },
  {
    id: "urge-observation",
    title: "Notice when the urge appears, how intense it feels, and how it changes over time.",
    description:
      "Observe the urge without treating it as an instruction. If nicotine withdrawal is difficult, consider evidence-based cessation support.",
    functions: ["nicotine", "relief"],
    categories: ["withdrawal", "thoughts"],
    approach: "Observe the urge",
  },
  {
    id: "morning-observation",
    title: "Notice what happens between waking up and the first cigarette.",
    description:
      "Pay attention to the timing, sensations, thoughts and routine around the first cigarette. Start by understanding the sequence.",
    functions: ["nicotine", "routine"],
    categories: ["withdrawal", "cues"],
    approach: "Understand the morning pattern",
  },
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function dateLabel(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function emptyExperiment(): Experiment {
  const now = new Date().toISOString();

  return {
    id: makeId(),
    createdAt: now,
    updatedAt: now,
    selectedPatterns: [],
    activePatterns: [],
    context: "",
    feelings: "",
    before: "",
    after: "",
    functions: [],
    noticed: "",
    maintaining: "",
    experiment: "",
    experimentTitle: "",
    experimentReason: "",
    when: "",
    observe: "",
    reflection: "",
  };
}

function findStatement(categoryId: string, statement: string) {
  const category = CATEGORIES.find((item) => item.id === categoryId);
  return category?.statements.find((item) => item.text === statement);
}

function getPatternWeights(pattern: PatternSelection) {
  return (
    findStatement(pattern.categoryId, pattern.statement)?.weights || {}
  );
}

function getActivePatterns(experiment: Experiment) {
  return experiment.selectedPatterns.filter((item) =>
    experiment.activePatterns.includes(item.id)
  );
}

function getFunctionScores(patterns: PatternSelection[]) {
  const scores: Record<FunctionId, number> = {
    relief: 0,
    stimulation: 0,
    routine: 0,
    connection: 0,
    nicotine: 0,
    sensory: 0,
    transition: 0,
  };

  patterns.forEach((pattern) => {
    const weights = getPatternWeights(pattern);

    (Object.keys(scores) as FunctionId[]).forEach((key) => {
      scores[key] += weights[key] || 0;
    });
  });

  return scores;
}

function getRankedFunctions(patterns: PatternSelection[]) {
  const scores = getFunctionScores(patterns);

  return (Object.keys(scores) as FunctionId[])
    .filter((key) => scores[key] > 0)
    .sort((a, b) => scores[b] - scores[a])
    .map((id) => ({
      id,
      label: FUNCTION_LABELS[id],
      score: scores[id],
    }));
}

function getRecommendations(patterns: PatternSelection[]) {
  if (!patterns.length) return [];

  const scores = getFunctionScores(patterns);
  const selectedCategories = new Set(
    patterns.map((item) => item.categoryId)
  );

  const ranked = EXPERIMENT_LIBRARY.map((idea) => {
    const functionScore = idea.functions.reduce(
      (total, id) => total + scores[id],
      0
    );

    const categoryScore = idea.categories.reduce(
      (total, id) => total + (selectedCategories.has(id) ? 2 : 0),
      0
    );

    return {
      ...idea,
      score: functionScore + categoryScore,
    };
  })
    .filter((idea) => idea.score > 0)
    .sort((a, b) => b.score - a.score);

  const selected: typeof ranked = [];
  const usedApproaches = new Set<string>();

  for (const idea of ranked) {
    if (selected.length >= 3) break;

    if (usedApproaches.has(idea.approach)) continue;

    selected.push(idea);
    usedApproaches.add(idea.approach);
  }

  return selected;
}

function makePatternSummary(patterns?: PatternSelection[] | null) {
  const safePatterns = Array.isArray(patterns) ? patterns : [];
  return safePatterns.map((item) => item.statement).join("\n\n");
}

function makeCategorySummary(patterns?: PatternSelection[] | null) {
  const safePatterns = Array.isArray(patterns) ? patterns : [];

  return Array.from(
    new Set(safePatterns.map((item) => item.categoryTitle))
  ).join(", ");
}

function normalizeExperiment(value: unknown): Experiment | null {
  if (!value || typeof value !== "object") return null;

  const saved = value as Partial<Experiment>;
  const defaults = emptyExperiment();

  const selectedPatterns = Array.isArray(saved.selectedPatterns)
    ? saved.selectedPatterns.filter(
        (item): item is PatternSelection =>
          !!item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.categoryId === "string" &&
          typeof item.categoryTitle === "string" &&
          typeof item.statement === "string"
      )
    : [];

  const activePatterns = Array.isArray(saved.activePatterns)
    ? saved.activePatterns.filter(
        (item): item is string => typeof item === "string"
      )
    : selectedPatterns.map((item) => item.id);

  const functions = Array.isArray(saved.functions)
    ? saved.functions.filter(
        (item): item is string => typeof item === "string"
      )
    : [];

  return {
    ...defaults,
    ...saved,
    id: typeof saved.id === "string" ? saved.id : defaults.id,
    createdAt:
      typeof saved.createdAt === "string"
        ? saved.createdAt
        : defaults.createdAt,
    updatedAt:
      typeof saved.updatedAt === "string"
        ? saved.updatedAt
        : defaults.updatedAt,
    selectedPatterns,
    activePatterns,
    functions,
    context: typeof saved.context === "string" ? saved.context : "",
    feelings: typeof saved.feelings === "string" ? saved.feelings : "",
    before: typeof saved.before === "string" ? saved.before : "",
    after: typeof saved.after === "string" ? saved.after : "",
    noticed: typeof saved.noticed === "string" ? saved.noticed : "",
    maintaining:
      typeof saved.maintaining === "string" ? saved.maintaining : "",
    experiment:
      typeof saved.experiment === "string" ? saved.experiment : "",
    experimentTitle:
      typeof saved.experimentTitle === "string"
        ? saved.experimentTitle
        : "",
    experimentReason:
      typeof saved.experimentReason === "string"
        ? saved.experimentReason
        : "",
    when: typeof saved.when === "string" ? saved.when : "",
    observe: typeof saved.observe === "string" ? saved.observe : "",
    reflection:
      typeof saved.reflection === "string" ? saved.reflection : "",
  };
}

export default function BreakYourPatterns() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [screen, setScreen] = useState<"home" | "create" | "view">("home");
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Experiment>(emptyExperiment());
  const [activeId, setActiveId] = useState<string | null>(null);

  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    "cues",
  ]);
  const [customPattern, setCustomPattern] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
          const compatible = parsed
            .map((item) => normalizeExperiment(item))
            .filter((item): item is Experiment => item !== null);

          setExperiments(compatible);
        }
      }
    } catch {
      console.error("Could not load saved experiments.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(experiments));
    } catch {
      console.error("Could not save experiments.");
    }
  }, [experiments, loaded]);

  const rankedFunctions = useMemo(
    () => getRankedFunctions(getActivePatterns(draft)),
    [draft.selectedPatterns, draft.activePatterns]
  );

  const recommendations = useMemo(
    () => getRecommendations(getActivePatterns(draft)),
    [draft.selectedPatterns, draft.activePatterns]
  );

  const activeExperiment = useMemo(
    () => experiments.find((item) => item.id === activeId) || null,
    [experiments, activeId]
  );

  function updateDraft(
    field: keyof Experiment,
    value: string | string[] | PatternSelection[]
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaveMessage("");
  }

  function startNew() {
    setDraft(emptyExperiment());
    setStep(1);
    setActiveId(null);
    setExpandedCategories(["cues"]);
    setCustomPattern("");
    setSaveMessage("");
    setScreen("create");
  }

  function openExperiment(experiment: Experiment) {
    setActiveId(experiment.id);
    setDraft({ ...experiment });
    setSaveMessage("");
    setScreen("view");
  }

  function toggleCategory(id: string) {
    setExpandedCategories((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function togglePattern(category: Category, statement: string) {
    const existing = draft.selectedPatterns.find(
      (item) =>
        item.categoryId === category.id && item.statement === statement
    );

    const updated = existing
      ? draft.selectedPatterns.filter((item) => item.id !== existing.id)
      : [
          ...draft.selectedPatterns,
          {
            id: makeId(),
            categoryId: category.id,
            categoryTitle: category.title,
            statement,
          },
        ];

    updateDraft("selectedPatterns", updated);
  }

  function addCustomPattern() {
    const value = customPattern.trim();
    if (!value) return;

    const exists = draft.selectedPatterns.some(
      (item) =>
        item.categoryId === "custom" &&
        item.statement.toLowerCase() === value.toLowerCase()
    );

    if (exists) return;

    updateDraft("selectedPatterns", [
      ...draft.selectedPatterns,
      {
        id: makeId(),
        categoryId: "custom",
        categoryTitle: "My own observation",
        statement: value,
      },
    ]);

    setCustomPattern("");
  }

  function removePattern(id: string) {
    updateDraft(
      "selectedPatterns",
      draft.selectedPatterns.filter((item) => item.id !== id)
    );

    updateDraft(
      "activePatterns",
      draft.activePatterns.filter((item) => item !== id)
    );
  }

  function toggleActivePattern(id: string) {
    const current = draft.activePatterns;

    updateDraft(
      "activePatterns",
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function nextStep() {
    if (step === 1 && draft.selectedPatterns.length === 0) return;
    if (step === 2 && !draft.context.trim()) return;
    if (step === 3 && draft.activePatterns.length === 0) return;

    if (step === 1) {
      updateDraft("noticed", makePatternSummary(draft.selectedPatterns));
    }

    if (step === 3) {
      const active = getActivePatterns(draft);
      const functions = getRankedFunctions(active).map((item) => item.id);

      updateDraft("functions", functions);
      updateDraft(
        "maintaining",
        getRankedFunctions(active)
          .map((item) => item.label)
          .join(", ")
      );
    }

    setStep((current) => Math.min(5, current + 1));
  }

  function previousStep() {
    setStep((current) => Math.max(1, current - 1));
  }

  function chooseRecommendation(idea: ExperimentIdea) {
    const active = getActivePatterns(draft);
    const labels = getRankedFunctions(active)
      .slice(0, 3)
      .map((item) => item.label);

    updateDraft("experiment", idea.description);
    updateDraft("experimentTitle", idea.title);
    updateDraft(
      "experimentReason",
      `This suggestion connects with the patterns you selected: ${labels.join(", ")}.`
    );
  }

  function saveExperiment() {
    const updated: Experiment = {
      ...draft,
      noticed: draft.noticed || makePatternSummary(draft.selectedPatterns),
      updatedAt: new Date().toISOString(),
    };

    setExperiments((current) => {
      const exists = current.some((item) => item.id === updated.id);

      if (exists) {
        return current.map((item) =>
          item.id === updated.id ? updated : item
        );
      }

      return [updated, ...current];
    });

    setDraft(updated);
    setActiveId(updated.id);
    setSaveMessage("Saved just now");
    setScreen("view");
  }

  function saveChanges() {
    const updated = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };

    setExperiments((current) => {
      const exists = current.some((item) => item.id === updated.id);

      if (exists) {
        return current.map((item) =>
          item.id === updated.id ? updated : item
        );
      }

      return [updated, ...current];
    });

    setDraft(updated);
    setSaveMessage("Saved just now");
  }

  function deleteExperiment() {
    if (!activeId) return;

    setExperiments((current) =>
      current.filter((item) => item.id !== activeId)
    );

    setActiveId(null);
    setShowDeleteConfirm(false);
    setSaveMessage("");
    setScreen("home");
  }

  function goBackToSaved() {
    setActiveId(null);
    setSaveMessage("");
    setScreen("home");
  }

  if (!loaded) {
    return (
      <main className="byp-loading">
        <div className="byp-spinner" />
        <p>Gathering your notes...</p>
        <style>{styles}</style>
      </main>
    );
  }

  return (
    <main className="byp-page">
      <style>{styles}</style>

      <div className="byp-shell">
        <header className="byp-header">
          <a className="byp-brand" href={WORKBOOK_URL}>
            <span className="byp-brand-mark">s.</span>
            <span>SYSTEMINE</span>
          </a>
          <span className="byp-eyebrow">SMOKING REGULATION BUDDY</span>
        </header>

        <section className="byp-hero">
          <div className="byp-hero-copy">
            <span className="byp-kicker">
              NOTICE THE LOOP. TRY SOMETHING NEW.
            </span>
            <h1>
              Break your
              <br />
              <em>patterns.</em>
            </h1>
            <p>
              Some smoking habits happen so often that they start feeling
              automatic. Slow one down, understand what is happening, and
              experiment with a different response.
            </p>
          </div>

          <div className="byp-hero-art">
            <svg viewBox="0 0 300 235" role="img" aria-label="An illustrated winding path opening into a new direction">
              <path
                className="byp-art-path"
                d="M28 190 C65 190 60 150 98 150 S130 190 165 155 S190 100 220 104 S250 72 270 42"
              />
              <path
                className="byp-art-path-secondary"
                d="M28 190 C65 190 60 150 98 150"
              />
              <path className="byp-art-arrow" d="M251 42 L270 42 L270 61" />
              <path
                className="byp-art-spark"
                d="M74 55 L80 69 L94 75 L80 81 L74 95 L68 81 L54 75 L68 69 Z"
              />
              <path
                className="byp-art-spark"
                d="M214 169 L219 180 L230 185 L219 190 L214 201 L209 190 L198 185 L209 180 Z"
              />
              <circle className="byp-art-dot" cx="28" cy="190" r="8" />
              <circle className="byp-art-dot byp-art-dot-two" cx="98" cy="150" r="7" />
              <circle className="byp-art-dot byp-art-dot-three" cx="220" cy="104" r="7" />
              <path
                className="byp-art-leaf"
                d="M130 77 Q143 51 164 59 Q160 82 130 77 Z"
              />
              <path className="byp-art-leaf-line" d="M130 77 Q147 68 164 59" />
              <path
                className="byp-art-leaf"
                d="M133 93 Q109 77 94 91 Q110 107 133 93 Z"
              />
              <path className="byp-art-leaf-line" d="M133 93 Q113 92 94 91" />
              <path
                className="byp-art-ground"
                d="M18 211 Q90 205 151 211 T282 211"
              />
            </svg>
            <span>A pattern is something you can learn from.</span>
          </div>
        </section>

        {screen === "home" && (
          <>
            <section className="byp-intro-card">
              <div className="byp-intro-icon">↗</div>
              <div>
                <h2>One pattern at a time.</h2>
                <p>
                  Discover what feels familiar, then look at one real episode.
                  Your experiments can be saved here, revisited and changed
                  as you learn.
                </p>
              </div>
            </section>

            <section className="byp-start-card">
              <div>
                <span className="byp-kicker">START SOMEWHERE SMALL</span>
                <h2>What keeps showing up?</h2>
                <p>
                  Select the recurring moments you would like to understand.
                  More than one can apply.
                </p>
              </div>
              <button className="byp-primary-button" onClick={startNew}>
                Start a new experiment <span>→</span>
              </button>
            </section>

            <section className="byp-saved-section">
              <div className="byp-section-heading">
                <div>
                  <span className="byp-kicker">YOUR NOTES</span>
                  <h2>My pattern experiments</h2>
                  <p>Saved experiments stay in this browser.</p>
                </div>
                <span className="byp-count">{experiments.length}</span>
              </div>

              {experiments.length > 0 ? (
                <div className="byp-saved-grid">
                  {experiments.map((item) => (
                    <button
                      className="byp-saved-card"
                      key={item.id}
                      onClick={() => openExperiment(item)}
                    >
                      <div className="byp-saved-card-top">
                        <span>
                          {makeCategorySummary(item.selectedPatterns) ||
                            "My pattern"}
                        </span>
                        <span className="byp-card-arrow">↗</span>
                      </div>
                      <h3>
                        {item.experimentTitle ||
                          makePatternSummary(item.selectedPatterns) ||
                          "My experiment"}
                      </h3>
                      <p>
                        {item.experiment || "Experiment not added yet."}
                      </p>
                      <div className="byp-saved-card-bottom">
                        <span>Started {dateLabel(item.createdAt)}</span>
                        <span>Open note →</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="byp-empty-state">
                  <div className="byp-empty-art">✳</div>
                  <h3>No experiments saved yet.</h3>
                  <p>
                    Your first note does not need to be profound. It just
                    needs to be honest.
                  </p>
                </div>
              )}
            </section>
          </>
        )}

        {screen === "create" && (
          <section className="byp-workspace">
            <div className="byp-workspace-heading">
              <button className="byp-back-button" onClick={goBackToSaved}>
                ← My experiments
              </button>
              <span className="byp-kicker">
                A LITTLE SPACE TO FIGURE THINGS OUT
              </span>
              <h2>Let&apos;s look at one pattern.</h2>
              <p>
                There is no perfect answer here. Choose what feels closest,
                and leave room for uncertainty.
              </p>
            </div>

            <div className="byp-progress">
              <div className="byp-progress-label">
                <span>YOUR EXPERIMENT</span>
                <span>STEP {step} OF 5</span>
              </div>
              <div className="byp-progress-track">
                <div style={{ width: `${step * 20}%` }} />
              </div>
              <div className="byp-progress-dots">
                {[1, 2, 3, 4, 5].map((number) => (
                  <span
                    key={number}
                    className={number <= step ? "active" : ""}
                  />
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="byp-step-card">
                <StepHeading
                  number="01"
                  title="Which patterns feel familiar?"
                  description="Select as many statements as you recognise. They can come from one category or several."
                />

                {draft.selectedPatterns.length > 0 && (
                  <div className="byp-selection-summary">
                    <div>
                      <strong>
                        {draft.selectedPatterns.length}{" "}
                        {draft.selectedPatterns.length === 1
                          ? "pattern selected"
                          : "patterns selected"}
                      </strong>
                      <span>
                        We will narrow these down to one particular episode
                        next.
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        updateDraft("selectedPatterns", []);
                        updateDraft("activePatterns", []);
                      }}
                    >
                      Clear all
                    </button>
                  </div>
                )}

                <div className="byp-category-list">
                  {CATEGORIES.map((category) => {
                    const expanded = expandedCategories.includes(category.id);
                    const selectedCount = draft.selectedPatterns.filter(
                      (pattern) => pattern.categoryId === category.id
                    ).length;

                    return (
                      <div
                        className={`byp-category ${selectedCount ? "has-selection" : ""}`}
                        key={category.id}
                      >
                        <button
                          className="byp-category-heading"
                          onClick={() => toggleCategory(category.id)}
                          aria-expanded={expanded}
                        >
                          <span className="byp-category-indicator">
                            {selectedCount ? "●" : "○"}
                          </span>
                          <span className="byp-category-title">
                            <strong>{category.title}</strong>
                            <small>{category.description}</small>
                          </span>
                          {selectedCount > 0 && (
                            <span className="byp-category-count">
                              {selectedCount} selected
                            </span>
                          )}
                          <span className="byp-category-chevron">
                            {expanded ? "−" : "+"}
                          </span>
                        </button>

                        {expanded && (
                          <div className="byp-statement-list">
                            {category.statements.map((statement) => {
                              const checked = draft.selectedPatterns.some(
                                (pattern) =>
                                  pattern.categoryId === category.id &&
                                  pattern.statement === statement.text
                              );

                              return (
                                <button
                                  className={`byp-statement ${checked ? "selected" : ""}`}
                                  key={statement.text}
                                  onClick={() =>
                                    togglePattern(category, statement.text)
                                  }
                                  aria-pressed={checked}
                                >
                                  <span className="byp-statement-check">
                                    {checked ? "✓" : ""}
                                  </span>
                                  {statement.text}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="byp-custom-pattern">
                  <label className="byp-field">
                    Something else I notice
                    <textarea
                      rows={3}
                      value={customPattern}
                      onChange={(event) =>
                        setCustomPattern(event.target.value)
                      }
                      placeholder="I notice that I tend to smoke when..."
                    />
                  </label>
                  <button
                    className="byp-add-button"
                    onClick={addCustomPattern}
                    disabled={!customPattern.trim()}
                  >
                    + Add my observation
                  </button>
                </div>

                {draft.selectedPatterns.some(
                  (item) => item.categoryId === "custom"
                ) && (
                  <div className="byp-custom-selected">
                    <span>YOUR OWN OBSERVATIONS</span>
                    {draft.selectedPatterns
                      .filter((item) => item.categoryId === "custom")
                      .map((item) => (
                        <div key={item.id}>
                          <p>{item.statement}</p>
                          <button onClick={() => removePattern(item.id)}>
                            Remove
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                <p className="byp-soft-note">
                  These are possible patterns, not labels or a diagnosis.
                  Your smoking may serve different purposes at different times.
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="byp-step-card">
                <StepHeading
                  number="02"
                  title="Let's rewind a little."
                  description="Think about one recent time you smoked. An ordinary moment is often more useful than a dramatic one."
                />

                <div className="byp-prompt">
                  <span className="byp-prompt-number">01</span>
                  <label className="byp-field">
                    Where were you, and what was happening?
                    <textarea
                      rows={3}
                      value={draft.context}
                      onChange={(event) =>
                        updateDraft("context", event.target.value)
                      }
                      placeholder="I was at my desk, finishing work..."
                    />
                  </label>
                </div>

                <div className="byp-prompt">
                  <span className="byp-prompt-number">02</span>
                  <label className="byp-field">
                    What were you feeling or thinking?
                    <textarea
                      rows={3}
                      value={draft.feelings}
                      onChange={(event) =>
                        updateDraft("feelings", event.target.value)
                      }
                      placeholder="Restless, tired, stressed, bored, nothing in particular..."
                    />
                  </label>
                </div>

                <div className="byp-prompt">
                  <span className="byp-prompt-number">03</span>
                  <label className="byp-field">
                    What happened just before you reached for a smoke?
                    <textarea
                      rows={3}
                      value={draft.before}
                      onChange={(event) =>
                        updateDraft("before", event.target.value)
                      }
                      placeholder="I finished a task, saw someone else smoking, had my chai..."
                    />
                  </label>
                </div>

                <div className="byp-prompt">
                  <span className="byp-prompt-number">04</span>
                  <label className="byp-field">
                    What did smoking seem to give you in that moment?
                    <textarea
                      rows={3}
                      value={draft.after}
                      onChange={(event) =>
                        updateDraft("after", event.target.value)
                      }
                      placeholder="A break, relief, something to do, a sense of comfort..."
                    />
                  </label>
                </div>

                <p className="byp-soft-note">
                  You do not need to have a clear answer. We will use your
                  selections in the next step to narrow things down.
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="byp-step-card">
                <StepHeading
                  number="03"
                  title="Which of these were present in that moment?"
                  description="You identified these patterns earlier. Now select only the ones that were actually part of this particular smoking episode."
                />

                <div className="byp-episode-context">
                  <span className="byp-kicker">THE EPISODE YOU DESCRIBED</span>
                  <p>{draft.context}</p>
                  {draft.feelings && <small>{draft.feelings}</small>}
                </div>

                <div className="byp-active-pattern-list">
                  {draft.selectedPatterns.map((pattern) => {
                    const active = draft.activePatterns.includes(pattern.id);

                    return (
                      <button
                        className={`byp-active-pattern ${active ? "selected" : ""}`}
                        key={pattern.id}
                        onClick={() => toggleActivePattern(pattern.id)}
                        aria-pressed={active}
                      >
                        <span className="byp-statement-check">
                          {active ? "✓" : ""}
                        </span>
                        <span>
                          <small>{pattern.categoryTitle}</small>
                          <strong>{pattern.statement}</strong>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="byp-soft-note">
                  You are not rejecting the other patterns. They may show up
                  in different situations. We are simply looking at this one
                  episode right now.
                </p>
              </div>
            )}

            {step === 4 && (
              <div className="byp-step-card">
                <StepHeading
                  number="04"
                  title="Here are three ways we could approach it."
                  description="The suggestions below are selected using the patterns you marked as present in this episode. Choose the one that feels most useful to try."
                />

                <div className="byp-reasoning-card">
                  <span className="byp-kicker">WHAT THE PATTERNS MAY BE DOING</span>
                  <div className="byp-function-chips">
                    {rankedFunctions.slice(0, 3).map((item) => (
                      <span key={item.id}>{item.label}</span>
                    ))}
                  </div>
                  <p>
                    These are possible functions suggested by your selections,
                    not conclusions about why you smoke.
                  </p>
                </div>

                <div className="byp-recommendation-heading">
                  <h3>A few ideas to consider</h3>
                  <span>UP TO 3 SUGGESTIONS</span>
                </div>

                {recommendations.length > 0 ? (
                  <div className="byp-idea-list">
                    {recommendations.map((idea, index) => {
                      const selected =
                        draft.experimentTitle === idea.title;

                      return (
                        <button
                          className={`byp-idea ${selected ? "selected" : ""}`}
                          key={idea.id}
                          onClick={() => chooseRecommendation(idea)}
                          aria-pressed={selected}
                        >
                          <span className="byp-idea-number">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="byp-idea-copy">
                            <strong>{idea.title}</strong>
                            <small>{idea.approach}</small>
                          </span>
                          <span className="byp-idea-check">
                            {selected ? "✓" : "+"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="byp-no-recommendations">
                    <h3>Let&apos;s start with noticing.</h3>
                    <p>
                      There is not enough structured information to suggest a
                      specific experiment yet. You can write a small
                      observation-based experiment instead.
                    </p>
                  </div>
                )}

                <label className="byp-field byp-custom-idea">
                  Or write your own experiment
                  <textarea
                    rows={4}
                    value={draft.experimentTitle}
                    onChange={(event) => {
                      updateDraft("experimentTitle", event.target.value);
                      updateDraft("experiment", "");
                      updateDraft("experimentReason", "");
                    }}
                    placeholder="Next time this happens, I want to try..."
                  />
                </label>

                {draft.experimentTitle &&
                  !recommendations.some(
                    (idea) => idea.title === draft.experimentTitle
                  ) && (
                    <label className="byp-field">
                      A little more about what I want to try
                      <textarea
                        rows={3}
                        value={draft.experiment}
                        onChange={(event) =>
                          updateDraft("experiment", event.target.value)
                        }
                        placeholder="How will I try it?"
                      />
                    </label>
                  )}

                <label className="byp-field">
                  When would I like to try it?
                  <input
                    type="text"
                    value={draft.when}
                    onChange={(event) =>
                      updateDraft("when", event.target.value)
                    }
                    placeholder="During my afternoon break, tomorrow morning..."
                  />
                </label>

                <label className="byp-field">
                  What would I like to notice?
                  <textarea
                    rows={3}
                    value={draft.observe}
                    onChange={(event) =>
                      updateDraft("observe", event.target.value)
                    }
                    placeholder="Whether the urge changes, what I feel, what works or does not work..."
                  />
                </label>
              </div>
            )}

            {step === 5 && (
              <div className="byp-step-card">
                <StepHeading
                  number="05"
                  title="Your little experiment."
                  description="Read it over, make it sound like you, and save it for later."
                />

                <div className="byp-note-preview">
                  <div className="byp-note-top">
                    <span className="byp-note-pin">✳</span>
                    <span>MY NOTES · {dateLabel(draft.createdAt)}</span>
                  </div>

                  <h2>My pattern experiment</h2>

                  <NoteField
                    label="The pattern I noticed"
                    value={draft.noticed || makePatternSummary(draft.selectedPatterns)}
                    onChange={(value) => updateDraft("noticed", value)}
                  />

                  <NoteField
                    label="What was happening"
                    value={draft.context}
                    onChange={(value) => updateDraft("context", value)}
                  />

                  <NoteField
                    label="What I was feeling or thinking"
                    value={draft.feelings}
                    onChange={(value) => updateDraft("feelings", value)}
                  />

                  <NoteField
                    label="What happened just before"
                    value={draft.before}
                    onChange={(value) => updateDraft("before", value)}
                  />

                  <NoteField
                    label="What I think I was looking for"
                    value={draft.after}
                    onChange={(value) => updateDraft("after", value)}
                  />

                  <div className="byp-note-section">
                    <span>What might be involved</span>
                    <div className="byp-note-tags">
                      {rankedFunctions.slice(0, 3).map((item) => (
                        <span key={item.id}>{item.label}</span>
                      ))}
                    </div>
                  </div>

                  <NoteField
                    label="What I'll experiment with"
                    value={
                      draft.experimentTitle
                        ? `${draft.experimentTitle}\n\n${draft.experiment}`
                        : draft.experiment
                    }
                    onChange={(value) => {
                      updateDraft("experimentTitle", "");
                      updateDraft("experiment", value);
                    }}
                  />

                  <NoteField
                    label="When I'll try it"
                    value={draft.when}
                    onChange={(value) => updateDraft("when", value)}
                  />

                  <NoteField
                    label="What I'll notice"
                    value={draft.observe}
                    onChange={(value) => updateDraft("observe", value)}
                  />

                  <div className="byp-note-footer">
                    This is an experiment, not a pass-or-fail challenge. You
                    can change your mind, revise your plan, and try again.
                  </div>
                </div>
              </div>
            )}

            <div className="byp-step-navigation">
              {step > 1 ? (
                <button className="byp-secondary-button" onClick={previousStep}>
                  ← Back
                </button>
              ) : (
                <button className="byp-secondary-button" onClick={goBackToSaved}>
                  Cancel
                </button>
              )}

              {step < 5 ? (
                <button
                  className="byp-primary-button"
                  onClick={nextStep}
                  disabled={
                    (step === 1 && draft.selectedPatterns.length === 0) ||
                    (step === 2 && !draft.context.trim()) ||
                    (step === 3 && draft.activePatterns.length === 0) ||
                    (step === 4 &&
                      !draft.experimentTitle.trim() &&
                      !draft.experiment.trim())
                  }
                >
                  Continue <span>→</span>
                </button>
              ) : (
                <button
                  className="byp-primary-button"
                  onClick={saveExperiment}
                  disabled={
                    !draft.experimentTitle.trim() &&
                    !draft.experiment.trim()
                  }
                >
                  Save my experiment
                </button>
              )}
            </div>
          </section>
        )}

        {screen === "view" && activeExperiment && (
          <section className="byp-workspace">
            <div className="byp-workspace-heading">
              <button className="byp-back-button" onClick={goBackToSaved}>
                ← My experiments
              </button>
              <span className="byp-kicker">YOUR SAVED NOTE</span>
              <h2>Come back to this whenever you need.</h2>
              <p>
                Patterns can take time to understand. You can update this note
                as you notice more.
              </p>
            </div>

            <div className="byp-note-preview byp-saved-note">
              <div className="byp-note-top">
                <span className="byp-note-pin">✳</span>
                <span>
                  MY NOTES · UPDATED {dateLabel(draft.updatedAt)}
                </span>
              </div>

              <h2>My pattern experiment</h2>

              <NoteField
                label="The patterns I noticed"
                value={draft.noticed}
                onChange={(value) => updateDraft("noticed", value)}
              />

              <NoteField
                label="What was happening"
                value={draft.context}
                onChange={(value) => updateDraft("context", value)}
              />

              <NoteField
                label="What I was feeling or thinking"
                value={draft.feelings}
                onChange={(value) => updateDraft("feelings", value)}
              />

              <NoteField
                label="What happened just before"
                value={draft.before}
                onChange={(value) => updateDraft("before", value)}
              />

              <NoteField
                label="What I think I was looking for"
                value={draft.after}
                onChange={(value) => updateDraft("after", value)}
              />

              <div className="byp-note-section">
                <span>What might be involved</span>
                <div className="byp-note-tags">
                  {draft.functions.map((id) => (
                    <span key={id}>
                      {FUNCTION_LABELS[id as FunctionId] || id}
                    </span>
                  ))}
                </div>
              </div>

              <NoteField
                label="What I'll experiment with"
                value={
                  draft.experimentTitle
                    ? `${draft.experimentTitle}\n\n${draft.experiment}`
                    : draft.experiment
                }
                onChange={(value) => {
                  updateDraft("experimentTitle", "");
                  updateDraft("experiment", value);
                }}
              />

              <NoteField
                label="When I'll try it"
                value={draft.when}
                onChange={(value) => updateDraft("when", value)}
              />

              <NoteField
                label="What I'll notice"
                value={draft.observe}
                onChange={(value) => updateDraft("observe", value)}
              />

              <div className="byp-reflection">
                <span className="byp-kicker">WHEN YOU HAVE TRIED IT</span>
                <h3>So, how did it go?</h3>
                <p>
                  No grades here. The point is to notice what happened, even
                  if it did not go the way you expected.
                </p>
                <textarea
                  rows={5}
                  value={draft.reflection}
                  onChange={(event) =>
                    updateDraft("reflection", event.target.value)
                  }
                  placeholder="I tried it and noticed..."
                />
              </div>

              <div className="byp-note-footer">
                A cigarette still being smoked does not make this experiment
                a failure. What you noticed is useful information.
              </div>
            </div>

            <div className="byp-saved-actions">
              <div className="byp-save-status" aria-live="polite">
                {saveMessage}
              </div>
              <div className="byp-saved-action-buttons">
                <button className="byp-primary-button" onClick={saveChanges}>
                  Save my notes
                </button>
                <button
                  className="byp-delete-button"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  Delete this experiment
                </button>
              </div>
            </div>

            {showDeleteConfirm && (
              <div className="byp-confirm-overlay">
                <div className="byp-confirm-card">
                  <h3>Delete this note?</h3>
                  <p>
                    This will permanently remove this experiment from this
                    browser.
                  </p>
                  <div>
                    <button
                      className="byp-secondary-button"
                      onClick={() => setShowDeleteConfirm(false)}
                    >
                      Keep it
                    </button>
                    <button
                      className="byp-delete-confirm"
                      onClick={deleteExperiment}
                    >
                      Delete note
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="byp-footer">
          <div className="byp-footer-art">
            <svg viewBox="0 0 120 45" role="img" aria-label="Small decorative growing line illustration">
              <path d="M60 39 Q59 22 60 8" />
              <path d="M60 24 Q43 7 30 16 Q39 32 60 24" />
              <path d="M60 18 Q76 0 92 9 Q82 26 60 18" />
              <path d="M60 24 Q43 18 30 16" />
              <path d="M60 18 Q76 13 92 9" />
              <path d="M20 40 Q60 35 100 40" />
            </svg>
          </div>
          <p>
            You do not have to change everything at once. Sometimes the first
            change is simply noticing.
          </p>
          <a href={WORKBOOK_URL} target="_blank" rel="noopener noreferrer">
            ← Go Back to the workbook
          </a>
          <small>Systemine · Smoking Regulation Buddy</small>
        </footer>
      </div>
    </main>
  );
}

function StepHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="byp-step-heading">
      <span className="byp-step-number">{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function NoteField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="byp-note-field">
      <span>{label}</span>
      <textarea
        rows={2}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder || "Add your thoughts..."}
      />
    </label>
  );
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap');

.byp-page{min-height:100vh;background:#f5f2f3;color:#514752;padding:28px 18px 60px;font-family:'DM Sans',sans-serif}
.byp-shell{max-width:920px;margin:0 auto}
.byp-header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e5dfe3;padding:0 0 18px}
.byp-brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:#514752;font-size:12px;font-weight:700;letter-spacing:2px}
.byp-brand-mark{display:grid;place-items:center;width:29px;height:29px;border-radius:10px;background:#d8b3c8;color:white;font-family:Georgia,serif;font-size:19px}
.byp-eyebrow,.byp-kicker{font-size:10px;letter-spacing:1.7px;font-weight:700;color:#a27d94}
.byp-hero{display:grid;grid-template-columns:1.05fr .95fr;align-items:center;gap:25px;padding:47px 8px 37px}
.byp-hero h1{font-family:'Playfair Display',Georgia,serif;font-size:clamp(43px,7vw,65px);line-height:1.04;font-weight:500;letter-spacing:-1.5px;margin:13px 0 15px;color:#4e4650}
.byp-hero h1 em{color:#b47e9c;font-weight:500}
.byp-hero-copy p{color:#817983;font-size:14px;line-height:1.8;max-width:450px;margin:0}
.byp-hero-art{text-align:center}
.byp-hero-art svg{width:min(100%,330px);overflow:visible}
.byp-hero-art>span{display:block;margin-top:2px;font-family:'Playfair Display',Georgia,serif;font-style:italic;color:#a27d94;font-size:14px}
.byp-art-path,.byp-art-path-secondary,.byp-art-arrow,.byp-art-ground{fill:none;stroke:#b58da5;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.byp-art-path{stroke-dasharray:480;stroke-dashoffset:480;animation:byp-draw 3.2s ease forwards}
.byp-art-path-secondary{stroke:#d5b5c8;stroke-width:5;stroke-dasharray:3 9}
.byp-art-arrow{stroke:#b47e9c;stroke-width:3;animation:byp-pulse 2s ease-in-out infinite}
.byp-art-spark{fill:#f0dce8;stroke:#bd91aa;stroke-width:1.5;transform-origin:center;animation:byp-twinkle 3s ease-in-out infinite}
.byp-art-dot{fill:#d8b3c8;stroke:#a87995;stroke-width:2;animation:byp-pulse 2.2s ease-in-out infinite}
.byp-art-dot-two{animation-delay:.4s}.byp-art-dot-three{animation-delay:.8s}
.byp-art-leaf{fill:#eadde5;stroke:#b58da5;stroke-width:1.8;transform-origin:center;animation:byp-sway 4s ease-in-out infinite}
.byp-art-leaf-line{fill:none;stroke:#b58da5;stroke-width:1.4}
.byp-art-ground{stroke:#d7cbd2;stroke-width:1.5}
.byp-loading{min-height:70vh;display:grid;place-content:center;justify-items:center;background:#f5f2f3;color:#817983;font-family:'DM Sans',sans-serif}
.byp-spinner{width:28px;height:28px;border:3px solid #e5d5df;border-top-color:#b47e9c;border-radius:50%;animation:byp-spin .8s linear infinite}
.byp-intro-card,.byp-start-card,.byp-step-card,.byp-workspace,.byp-saved-section{background:white;border:1px solid #ece5e9;border-radius:22px;box-shadow:0 5px 20px rgba(83,61,75,.035)}
.byp-intro-card{display:flex;gap:15px;align-items:flex-start;padding:21px 23px;margin-bottom:16px}
.byp-intro-icon{flex:none;width:38px;height:38px;border-radius:13px;background:#f3e8ef;color:#a87995;display:grid;place-items:center;font-size:20px}
.byp-intro-card h2,.byp-start-card h2{font-family:'Playfair Display',Georgia,serif;font-size:21px;font-weight:500;margin:0 0 5px}
.byp-intro-card p,.byp-start-card p{color:#8d848e;font-size:12px;line-height:1.7;margin:0}
.byp-start-card{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:24px;margin-bottom:30px;background:#f8f1f5;border-color:#eddee7}
.byp-start-card h2{font-size:25px;margin:7px 0}
.byp-start-card p{max-width:470px}
.byp-primary-button,.byp-secondary-button,.byp-delete-button,.byp-delete-confirm,.byp-add-button{border:0;border-radius:12px;padding:12px 17px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:transform .15s,background .15s}
.byp-primary-button{background:#b783a1;color:white;white-space:nowrap}
.byp-primary-button:hover{background:#a87391;transform:translateY(-1px)}
.byp-primary-button:disabled,.byp-add-button:disabled{opacity:.4;cursor:not-allowed;transform:none}
.byp-primary-button span{margin-left:8px}
.byp-secondary-button{background:#f4eaf0;color:#956b85}
.byp-secondary-button:hover{background:#eedee8}
.byp-delete-button{background:transparent;color:#a77b91}
.byp-add-button{background:#f4eaf0;color:#956b85;margin-top:10px}
.byp-add-button:hover{background:#eedee8}
.byp-saved-section{padding:24px;margin-bottom:18px}
.byp-section-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:17px}
.byp-section-heading h2{font-family:'Playfair Display',Georgia,serif;font-size:25px;font-weight:500;margin:5px 0}
.byp-section-heading p{color:#958b95;font-size:11px;margin:0}
.byp-count{width:33px;height:33px;border-radius:50%;display:grid;place-items:center;background:#f5eaf1;color:#a87995;font-weight:700;font-size:12px}
.byp-saved-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.byp-saved-card{display:block;text-align:left;border:1px solid #ece5e9;background:#fcfafb;border-radius:16px;padding:16px;color:#514752;cursor:pointer;transition:transform .15s,border .15s}
.byp-saved-card:hover{transform:translateY(-2px);border-color:#d7b7ca}
.byp-saved-card-top,.byp-saved-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:8px}
.byp-saved-card-top{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#a27d94;font-weight:700}
.byp-card-arrow{font-size:17px}
.byp-saved-card h3{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:18px;line-height:1.35;margin:13px 0 7px;white-space:pre-line}
.byp-saved-card p{font-size:11px;line-height:1.6;color:#8f858f;min-height:35px;margin:0 0 15px}
.byp-saved-card-bottom{border-top:1px solid #eee7ec;padding-top:11px;font-size:9px;color:#a49aa4}
.byp-saved-card-bottom span:last-child{color:#a16f8e;font-weight:700}
.byp-empty-state{text-align:center;padding:35px 12px 28px;border:1px dashed #e7dce3;border-radius:16px;background:#fcfafb}
.byp-empty-art{font-family:Georgia,serif;color:#c396af;font-size:32px}
.byp-empty-state h3{font-family:'Playfair Display',Georgia,serif;font-size:19px;font-weight:500;margin:8px 0}
.byp-empty-state p{max-width:340px;margin:0 auto;color:#988e98;font-size:11px;line-height:1.7}
.byp-workspace{padding:25px;margin-bottom:18px}
.byp-workspace-heading{margin-bottom:22px}
.byp-back-button{display:block;border:0;background:transparent;color:#a16f8e;font:inherit;font-size:11px;font-weight:700;padding:0;margin-bottom:22px;cursor:pointer}
.byp-workspace-heading h2{font-family:'Playfair Display',Georgia,serif;font-size:29px;font-weight:500;margin:7px 0}
.byp-workspace-heading p{font-size:12px;line-height:1.7;color:#8e858e;margin:0;max-width:600px}
.byp-progress{background:#faf7f9;border:1px solid #f0e8ed;border-radius:15px;padding:14px 16px;margin-bottom:19px}
.byp-progress-label{display:flex;justify-content:space-between;color:#a17d94;font-size:9px;letter-spacing:1px;font-weight:700}
.byp-progress-track{height:6px;border-radius:20px;background:#eae1e7;margin-top:10px;overflow:hidden}
.byp-progress-track>div{height:100%;border-radius:20px;background:#b783a1;transition:width .3s}
.byp-progress-dots{display:flex;justify-content:space-between;margin-top:9px}
.byp-progress-dots span{width:6px;height:6px;border-radius:50%;background:#dfd3dc}
.byp-progress-dots span.active{background:#b783a1}
.byp-step-card{border:0;box-shadow:none;padding:5px 0 0}
.byp-step-heading{display:flex;gap:13px;align-items:flex-start;margin-bottom:22px}
.byp-step-number{flex:none;width:35px;height:35px;border-radius:12px;background:#f3e8ef;color:#a87995;display:grid;place-items:center;font-size:11px;font-weight:700}
.byp-step-heading h2{font-family:'Playfair Display',Georgia,serif;font-size:24px;font-weight:500;margin:0 0 6px}
.byp-step-heading p{font-size:12px;line-height:1.7;color:#8e858e;margin:0;max-width:610px}
.byp-selection-summary{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#f8f1f5;border:1px solid #eddee7;border-radius:13px;padding:12px 14px;margin-bottom:12px}
.byp-selection-summary strong,.byp-selection-summary span{display:block}
.byp-selection-summary strong{font-size:11px;color:#85647a}
.byp-selection-summary span{font-size:10px;color:#a0929f;margin-top:3px}
.byp-selection-summary button,.byp-custom-selected button{border:0;background:transparent;color:#a16f8e;font:inherit;font-size:10px;font-weight:700;cursor:pointer}
.byp-category-list{display:grid;gap:8px;margin-bottom:17px}
.byp-category{border:1px solid #ece5e9;border-radius:14px;background:#fcfafb;overflow:hidden}
.byp-category.has-selection{border-color:#d6b6c9;background:#fbf6f9}
.byp-category-heading{width:100%;display:flex;align-items:center;gap:11px;text-align:left;border:0;background:transparent;padding:13px;cursor:pointer;color:#635965}
.byp-category-indicator{font-size:17px;color:#b783a1}
.byp-category-title{flex:1;min-width:0}
.byp-category-heading strong,.byp-category-heading small{display:block}
.byp-category-heading strong{font-size:12px}
.byp-category-heading small{font-size:10px;color:#a097a1;margin-top:3px}
.byp-category-count{font-size:9px;color:#a16f8e;background:#f3e5ed;border-radius:20px;padding:5px 8px;white-space:nowrap}
.byp-category-chevron{margin-left:auto;color:#a87995;font-size:19px}
.byp-statement-list{padding:0 13px 13px 39px;display:grid;gap:7px}
.byp-statement{display:flex;gap:9px;align-items:flex-start;text-align:left;border:1px solid transparent;border-radius:10px;background:white;color:#746b75;padding:10px;font:inherit;font-size:11px;line-height:1.6;cursor:pointer}
.byp-statement-check{flex:none;width:17px;height:17px;border:1px solid #d9c8d3;border-radius:5px;display:grid;place-items:center;color:white;font-size:11px;margin-top:1px}
.byp-statement.selected{border-color:#d8b8cb;background:#f7edf3;color:#745b6c}
.byp-statement.selected .byp-statement-check{background:#b783a1;border-color:#b783a1}
.byp-custom-pattern{border:1px solid #ece5e9;background:#fcfafb;border-radius:14px;padding:14px;margin-top:16px}
.byp-custom-selected{border:1px solid #eddee7;background:#faf5f8;border-radius:13px;padding:13px;margin-top:12px}
.byp-custom-selected>span{font-size:9px;letter-spacing:1px;color:#a17d94;font-weight:700}
.byp-custom-selected>div{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding-top:9px}
.byp-custom-selected p{font-size:11px;line-height:1.6;color:#716575;margin:0}
.byp-field{display:grid;gap:7px;color:#665d67;font-size:11px;font-weight:700}
.byp-field textarea,.byp-field input,.byp-reflection textarea{width:100%;box-sizing:border-box;border:1px solid #e8e0e5;border-radius:12px;background:#fcfafb;color:#514752;padding:12px 13px;font:inherit;font-size:12px;line-height:1.65;outline:none;resize:vertical}
.byp-field textarea:focus,.byp-field input:focus,.byp-reflection textarea:focus{border-color:#c69ab3;box-shadow:0 0 0 3px #f6edf2}
.byp-field textarea::placeholder,.byp-field input::placeholder,.byp-reflection textarea::placeholder{color:#b3a9b2}
.byp-prompt{display:grid;grid-template-columns:27px 1fr;gap:10px;margin:17px 0}
.byp-prompt-number{display:grid;place-items:center;width:25px;height:25px;border-radius:9px;background:#f5eaf1;color:#a87995;font-size:10px;font-weight:700}
.byp-soft-note{border-radius:12px;background:#faf5f8;color:#9a8292;padding:13px;font-size:10px;line-height:1.7;margin-top:16px}
.byp-episode-context{border:1px solid #eddee7;background:#faf5f8;border-radius:14px;padding:15px;margin-bottom:15px}
.byp-episode-context>span{display:block}
.byp-episode-context p{font-family:'Playfair Display',Georgia,serif;font-size:16px;line-height:1.55;color:#685968;margin:9px 0 0}
.byp-episode-context small{display:block;font-size:10px;line-height:1.6;color:#978795;margin-top:8px}
.byp-active-pattern-list{display:grid;gap:8px}
.byp-active-pattern{display:flex;align-items:flex-start;gap:11px;width:100%;text-align:left;border:1px solid #ece5e9;background:#fcfafb;border-radius:13px;padding:13px;color:#635965;cursor:pointer}
.byp-active-pattern.selected{border-color:#d3b1c5;background:#f8eff4}
.byp-active-pattern .byp-statement-check{margin-top:2px}
.byp-active-pattern.selected .byp-statement-check{background:#b783a1;border-color:#b783a1}
.byp-active-pattern small,.byp-active-pattern strong{display:block}
.byp-active-pattern small{font-size:9px;color:#a17d94;text-transform:uppercase;letter-spacing:.7px;margin-bottom:4px}
.byp-active-pattern strong{font-size:11px;line-height:1.6;font-weight:500}
.byp-reasoning-card{border:1px solid #eddee7;background:#f8f1f5;border-radius:15px;padding:17px;margin-bottom:23px}
.byp-function-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.byp-function-chips span{background:white;border-radius:20px;padding:7px 10px;color:#946e86;font-size:10px}
.byp-reasoning-card p{font-size:10px;line-height:1.65;color:#9a8795;margin:12px 0 0}
.byp-recommendation-heading{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px}
.byp-recommendation-heading h3{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:20px;margin:0}
.byp-recommendation-heading span{font-size:8px;letter-spacing:1px;color:#a17d94;font-weight:700}
.byp-idea-list{display:grid;gap:8px;margin-bottom:18px}
.byp-idea{display:grid;grid-template-columns:27px 1fr 18px;align-items:start;gap:10px;text-align:left;border:1px solid #ece5e9;background:#fcfafb;border-radius:13px;padding:14px;color:#756a75;font:inherit;cursor:pointer}
.byp-idea.selected{border-color:#d2afc3;background:#f8eff4;color:#765a6d}
.byp-idea-number{font-size:10px;color:#b783a1;font-weight:700;padding-top:2px}
.byp-idea-copy strong,.byp-idea-copy small{display:block}
.byp-idea-copy strong{font-size:11px;line-height:1.65;font-weight:600}
.byp-idea-copy small{font-size:9px;color:#a18b9b;margin-top:5px}
.byp-idea-check{color:#a87995;font-size:16px;text-align:right}
.byp-no-recommendations{border:1px dashed #dfccd8;border-radius:13px;padding:17px;background:#fcf9fb}
.byp-no-recommendations h3{font-family:'Playfair Display',Georgia,serif;font-size:18px;font-weight:500;margin:0 0 7px}
.byp-no-recommendations p{font-size:11px;line-height:1.7;color:#918591;margin:0}
.byp-custom-idea{margin:20px 0 15px}
.byp-note-preview{background:#fffafd;border:1px solid #eadde5;border-radius:17px;padding:21px;box-shadow:0 5px 18px rgba(83,61,75,.035)}
.byp-note-top{display:flex;align-items:center;gap:8px;font-size:9px;letter-spacing:1.2px;color:#a78b9c;font-weight:700}
.byp-note-pin{display:grid;place-items:center;width:25px;height:25px;border-radius:9px;background:#f2e4ec;color:#b17e9b;font-size:16px}
.byp-note-preview>h2{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:25px;margin:14px 0 20px;color:#554b56}
.byp-note-field{display:grid;gap:6px;margin:15px 0}
.byp-note-field>span,.byp-note-section>span{font-family:'Playfair Display',Georgia,serif;font-size:15px;font-weight:600;color:#8e6681}
.byp-note-field textarea{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #f0e7ed;border-radius:0;background:transparent;color:#655b66;padding:6px 0 10px;font:inherit;font-family:'DM Sans',sans-serif;font-size:12px;line-height:1.7;resize:vertical;outline:none;white-space:pre-wrap}
.byp-note-field textarea:focus{border-bottom-color:#c69ab3}
.byp-note-field textarea::placeholder{color:#b5aab4}
.byp-note-section{margin:17px 0}
.byp-note-tags{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
.byp-note-tags span{background:#f4eaf0;border-radius:20px;padding:7px 11px;color:#946e86;font-size:10px}
.byp-note-footer{border-top:1px solid #eee5eb;margin-top:20px;padding-top:14px;color:#a08c9b;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:12px;line-height:1.7}
.byp-step-navigation{display:flex;justify-content:space-between;gap:12px;margin-top:20px;padding-top:17px;border-top:1px solid #f0e9ee}
.byp-reflection{background:#faf5f8;border:1px solid #eee1e9;border-radius:15px;padding:17px;margin-top:24px}
.byp-reflection h3{font-family:'Playfair Display',Georgia,serif;font-size:20px;font-weight:500;margin:6px 0}
.byp-reflection p{font-size:11px;line-height:1.7;color:#938793;margin:0 0 12px}
.byp-reflection textarea{background:white;margin-top:12px}
.byp-saved-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;min-height:43px}
.byp-saved-action-buttons{display:flex;align-items:center;gap:12px}
.byp-save-status{font-size:11px;color:#8d9b87}
.byp-confirm-overlay{position:fixed;inset:0;background:rgba(49,39,47,.35);display:grid;place-items:center;padding:20px;z-index:20}
.byp-confirm-card{width:min(100%,380px);background:white;border-radius:20px;padding:23px;box-shadow:0 15px 50px rgba(0,0,0,.12)}
.byp-confirm-card h3{font-family:'Playfair Display',Georgia,serif;font-size:22px;font-weight:500;margin:0 0 7px}
.byp-confirm-card p{font-size:12px;line-height:1.7;color:#8e858e}
.byp-confirm-card>div{display:flex;justify-content:flex-end;gap:9px;margin-top:17px}
.byp-delete-confirm{background:#a66e89;color:white}
.byp-footer{text-align:center;padding:35px 15px 0}
.byp-footer-art svg{width:100px;height:38px;fill:none;stroke:#bd91aa;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.byp-footer-art svg path:first-child{stroke-dasharray:40;stroke-dashoffset:40;animation:byp-draw 2.5s ease forwards}
.byp-footer p{max-width:460px;margin:8px auto 13px;color:#9a909a;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:15px;line-height:1.6}
.byp-footer a{display:inline-block;color:#a16f8e;font-size:12px;font-weight:700;text-decoration:none;padding:8px 0}
.byp-footer a:hover{text-decoration:underline}
.byp-footer small{display:block;color:#b4aab4;font-size:9px;letter-spacing:1px;margin-top:17px}
@keyframes byp-draw{to{stroke-dashoffset:0}}
@keyframes byp-pulse{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
@keyframes byp-twinkle{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.12)}}
@keyframes byp-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
@keyframes byp-spin{to{transform:rotate(360deg)}}
@media(max-width:650px){
.byp-page{padding:18px 12px 42px}
.byp-eyebrow{font-size:8px;letter-spacing:.8px}
.byp-hero{grid-template-columns:1fr;padding:35px 5px 25px;gap:8px}
.byp-hero h1{font-size:49px}
.byp-hero-art svg{max-width:250px}
.byp-start-card{align-items:flex-start;flex-direction:column;padding:19px}
.byp-start-card .byp-primary-button{width:100%}
.byp-intro-card,.byp-saved-section,.byp-workspace{padding:18px;border-radius:18px}
.byp-saved-grid{grid-template-columns:1fr}
.byp-step-heading h2{font-size:21px}
.byp-note-preview{padding:16px}
.byp-workspace-heading h2{font-size:25px}
.byp-saved-actions{align-items:flex-start;flex-direction:column}
.byp-saved-action-buttons{width:100%;align-items:stretch;flex-direction:column}
.byp-saved-action-buttons button{width:100%}
.byp-category-heading{gap:8px}
.byp-category-count{font-size:8px;padding:4px 6px}
.byp-recommendation-heading{align-items:flex-start;flex-direction:column}
}
@media(prefers-reduced-motion:reduce){
.byp-page *,.byp-page *:before,.byp-page *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
}
`;
