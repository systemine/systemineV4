"use client";

import React, { useEffect, useMemo, useState } from "react";

type Practice = {
  id: string;
  title: string;
  subtitle: string;
  purpose: string;
  duration: string;
  steps: string[];
  reflection: string;
};

type Need = {
  id: string;
  label: string;
  description: string;
  practiceIds: string[];
};

type Category = {
  id: string;
  title: string;
  description: string;
  needs: Need[];
};

type SavedPractice = {
  id: string;
  category: string;
  need: string;
  practice: string;
  outcome: string;
  note: string;
  date: string;
};

const WORKBOOK_URL =
  "https://tundra-pedestrian-2e3.notion.site/CBT-Based-Smoking-Regulation-Buddy-431e2b0af927805dae15ce297cce1e09";

const STORAGE_KEY = "systemine-practice-alternatives-v2";

/* -------------------------------------------------------
   PRACTICE LIBRARY

   Each practice is an actual activity with clear steps.
   The recommendations are matched to individual needs.
------------------------------------------------------- */

const practices: Record<string, Practice> = {
  chai: {
    id: "chai",
    title: "Make a proper chai break",
    subtitle: "Keep the ritual. Change what happens during it.",
    purpose: "For moments when you want the familiar pause that usually comes with smoking.",
    duration: "5 minutes",
    steps: [
      "Put your phone down and head to the kitchen.",
      "Make yourself a cup of chai. Use your usual cup, or choose a different one for this experiment.",
      "Take your drink somewhere you can sit comfortably, away from your usual smoking spot.",
      "Spend five minutes enjoying your chai without rushing back to your task.",
    ],
    reflection: "Did keeping the break but changing the activity meet some of what you were looking for?",
  },

  spotify: {
    id: "spotify",
    title: "Give yourself one-song reset",
    subtitle: "Let one familiar track mark the pause.",
    purpose: "For moments when you want a quick shift in mood or energy.",
    duration: "4 minutes",
    steps: [
      "Open Spotify, YouTube Music or your usual music app.",
      "Choose one song that matches the mood you want, not necessarily the mood you are in.",
      "Move away from your usual smoking spot and play the whole track.",
      "Notice whether your mood, energy or attention changes by the end.",
    ],
    reflection: "Did the song give you the change of pace you were looking for?",
  },

  wordle: {
    id: "wordle",
    title: "Play one round of Wordle",
    subtitle: "Give your attention a small puzzle to solve.",
    purpose: "For moments of boredom or under-stimulation.",
    duration: "3 minutes",
    steps: [
      "Open Wordle in your browser or the New York Times Games app.",
      "Play one round. You have six attempts, so there is no need to rush.",
      "When you finish, close the game rather than scrolling through other pages.",
      "Notice whether the little challenge gave your brain enough stimulation.",
    ],
    reflection: "Did solving a small puzzle help shift your attention?",
  },

  connections: {
    id: "connections",
    title: "Try a round of Connections",
    subtitle: "Give your brain something specific to untangle.",
    purpose: "For moments when you want stimulation or a mental change of scene.",
    duration: "5 minutes",
    steps: [
      "Open Connections in the New York Times Games app or website.",
      "Look at the sixteen words and try grouping four that belong together.",
      "Make your guesses without worrying about getting everything right.",
      "Stop after one puzzle and notice how your attention feels.",
    ],
    reflection: "Did the puzzle offer the kind of mental engagement you were looking for?",
  },

  googleKeep: {
    id: "googleKeep",
    title: "Do a three-minute Google Keep brain dump",
    subtitle: "Get the thoughts out of your head and onto a page.",
    purpose: "For moments when your mind feels crowded or unsettled.",
    duration: "3 minutes",
    steps: [
      "Open Google Keep and create a new note.",
      "Write down everything currently taking up mental space. Do not organise it.",
      "Add one final sentence: What I need most right now is...",
      "Save the note and read it once without trying to solve everything.",
    ],
    reflection: "Did getting the thoughts out make the moment feel more manageable?",
  },

  notes: {
    id: "notes",
    title: "Write a tiny check-in",
    subtitle: "Give the feeling somewhere to land.",
    purpose: "For moments when you want to express something but do not know where to start.",
    duration: "3 minutes",
    steps: [
      "Open Apple Notes, Google Keep or a notebook.",
      "Complete this sentence: Right now, I feel...",
      "Complete another: I think I need...",
      "Finish with: One thing I can do for myself is...",
    ],
    reflection: "Did putting the feeling into words help you understand it?",
  },

  walk: {
    id: "walk",
    title: "Take a five-minute change-of-scene walk",
    subtitle: "Move your body and leave the usual smoking spot.",
    purpose: "For moments when you feel restless, stuck or in need of a break.",
    duration: "5 minutes",
    steps: [
      "Put on your footwear and leave the room or building if it is safe to do so.",
      "Walk for five minutes. Choose a different route from your usual smoking break.",
      "Notice three things around you: something you can see, hear and feel.",
      "Return when you are ready and notice how you feel.",
    ],
    reflection: "Did changing your surroundings make any difference?",
  },

  stretch: {
    id: "stretch",
    title: "Do the desk-to-door stretch",
    subtitle: "Give your body a small physical reset.",
    purpose: "For moments when tension or physical restlessness is part of the urge.",
    duration: "2 minutes",
    steps: [
      "Stand up and move away from your desk.",
      "Roll your shoulders slowly five times.",
      "Stretch your arms overhead, then gently stretch each side of your body.",
      "Unclench your jaw, relax your hands and return when comfortable.",
    ],
    reflection: "Did moving your body change how tense or restless you felt?",
  },

  water: {
    id: "water",
    title: "Have a cold-water reset",
    subtitle: "Give yourself a simple sensory change.",
    purpose: "For moments when you want a physical sensation or a brief pause.",
    duration: "2 minutes",
    steps: [
      "Pour yourself a glass of cold water.",
      "Take a few comfortable sips rather than drinking it all at once.",
      "Notice the temperature and sensation as you drink.",
      "Put the glass down and check whether the moment feels any different.",
    ],
    reflection: "Did the cold-water sensation meet any part of what you were seeking?",
  },

  gum: {
    id: "gum",
    title: "Try an Orbit gum experiment",
    subtitle: "Explore a different mouth sensation.",
    purpose: "For moments when you miss having something in your mouth.",
    duration: "3 minutes",
    steps: [
      "Pick a flavour of sugar-free gum you actually enjoy, such as Orbit peppermint.",
      "Take one piece and notice the initial flavour.",
      "Chew slowly and notice the changing texture and taste.",
      "Check whether the sensation addresses any part of the smoking ritual.",
    ],
    reflection: "Did the gum offer a useful alternative sensation?",
  },

  mint: {
    id: "mint",
    title: "Try a strong mint",
    subtitle: "Give your mouth a different sensory experience.",
    purpose: "For moments when you want a distinct taste or cooling sensation.",
    duration: "2 minutes",
    steps: [
      "Choose a mint you enjoy, such as a sugar-free peppermint sweet.",
      "Place it in your mouth and allow it to dissolve or enjoy it slowly.",
      "Notice the cooling sensation and how the flavour changes.",
      "Give yourself a moment before moving on to your next activity.",
    ],
    reflection: "Did the mint provide the sensory change you were looking for?",
  },

  fidget: {
    id: "fidget",
    title: "Give your hands a fidget task",
    subtitle: "Replace the reaching movement with something tangible.",
    purpose: "For moments when your hands seem to reach for a cigarette automatically.",
    duration: "2 minutes",
    steps: [
      "Find a pen, coin, keyring or small fidget object.",
      "Hold it in the hand you usually use to hold your cigarette or vape.",
      "Turn it, roll it or move it between your fingers for two minutes.",
      "Notice whether giving your hands another job interrupts the automatic movement.",
    ],
    reflection: "Did having something else in your hands change the automatic reaching?",
  },

  tidy: {
    id: "tidy",
    title: "Reset one tiny surface",
    subtitle: "Turn the urge into a short, finishable task.",
    purpose: "For moments when you want something to do with your hands.",
    duration: "3 minutes",
    steps: [
      "Choose one small surface: your desk, bedside table or kitchen counter.",
      "Set a three-minute timer.",
      "Put away only the things that belong elsewhere and wipe the surface if needed.",
      "Stop when the timer ends, even if the rest of the room is untidy.",
    ],
    reflection: "Did completing a small task give you a sense of movement or satisfaction?",
  },

  playlist: {
    id: "playlist",
    title: "Build a three-song playlist",
    subtitle: "Create a little collection for familiar smoking moments.",
    purpose: "For moments when you want a replacement ritual or mood shift.",
    duration: "5 minutes",
    steps: [
      "Open Spotify or your preferred music app.",
      "Create a playlist called 'My five-minute reset'.",
      "Add three songs you enjoy. They can be calming, energetic or nostalgic.",
      "Play the first song and notice whether the playlist feels like something you might use again.",
    ],
    reflection: "Could this playlist become a realistic replacement for one of your usual smoking breaks?",
  },

  breathing: {
    id: "breathing",
    title: "Try a comfortable breathing pause",
    subtitle: "Give yourself a moment without forcing your breathing.",
    purpose: "For moments when you feel tense or overwhelmed.",
    duration: "1 minute",
    steps: [
      "Sit somewhere comfortable and let your shoulders drop.",
      "Breathe normally and notice the movement of your chest or abdomen.",
      "If it feels comfortable, allow your exhale to be slightly longer than your inhale.",
      "Stop if you feel uncomfortable or light-headed. Return to your usual breathing.",
    ],
    reflection: "Did taking a quiet moment change how you experienced the tension?",
  },

  balcony: {
    id: "balcony",
    title: "Change your usual smoking location",
    subtitle: "Keep the fresh-air break without repeating the same sequence.",
    purpose: "For moments when a particular place has become strongly associated with smoking.",
    duration: "5 minutes",
    steps: [
      "Choose a different comfortable place from your usual smoking spot.",
      "Take a glass of water or another non-alcoholic drink with you.",
      "Spend five minutes there without following your usual smoking sequence.",
      "Notice whether being somewhere different changes the cue.",
    ],
    reflection: "Did changing the location make the familiar urge feel different?",
  },

  friend: {
    id: "friend",
    title: "Send someone a specific message",
    subtitle: "Replace an isolated smoking break with a small moment of connection.",
    purpose: "For moments when you want company or reassurance.",
    duration: "3 minutes",
    steps: [
      "Think of one person you feel comfortable contacting.",
      "Send a simple message: 'Hey, what are you up to? Could use a little company.'",
      "If they are available, exchange a few messages or arrange a short call.",
      "If they are busy, choose another activity rather than waiting by your phone.",
    ],
    reflection: "Did reaching out offer some of the connection you were looking for?",
  },

  script: {
    id: "script",
    title: "Practise your cigarette-offer response",
    subtitle: "Have a sentence ready before the next social situation.",
    purpose: "For moments when you feel awkward refusing a cigarette or vape.",
    duration: "2 minutes",
    steps: [
      "Imagine someone at work or with friends offering you a cigarette.",
      "Choose a response that sounds like you: 'Not right now, thanks' or 'I'm trying something different today.'",
      "Say it out loud once or twice.",
      "Think of what you could do next, such as staying in the conversation or getting a drink.",
    ],
    reflection: "Did having a response ready make the imagined situation feel easier?",
  },

  call: {
    id: "call",
    title: "Make a short connection call",
    subtitle: "Use the break to reconnect with someone.",
    purpose: "For moments when smoking feels like a way to share time with another person.",
    duration: "5 minutes",
    steps: [
      "Think of someone you enjoy talking to.",
      "Send a message asking whether they have five minutes for a call.",
      "Talk about something ordinary: their day, a show or something funny you saw.",
      "Notice whether the conversation gave you a sense of connection.",
    ],
    reflection: "Did the conversation meet some of the social need behind the urge?",
  },

  puzzle: {
    id: "puzzle",
    title: "Solve a mini puzzle",
    subtitle: "Give your brain a small, clear challenge.",
    purpose: "For moments when you are bored or under-stimulated.",
    duration: "3 minutes",
    steps: [
      "Open the NYT Games app, a crossword app or a puzzle you already enjoy.",
      "Choose one small puzzle rather than browsing endlessly.",
      "Work on it for three minutes.",
      "Close the app when the timer ends and check how your attention feels.",
    ],
    reflection: "Did a small challenge provide enough stimulation for this moment?",
  },

  sort: {
    id: "sort",
    title: "Sort one small digital mess",
    subtitle: "Give your attention a concrete task.",
    purpose: "For moments when you want to focus on something manageable.",
    duration: "3 minutes",
    steps: [
      "Open your phone gallery or downloads folder.",
      "Choose one tiny task: delete five screenshots, rename one file or organise one album.",
      "Complete only that task.",
      "Close the app and notice whether the activity helped you refocus.",
    ],
    reflection: "Did having one specific task help you move through the moment?",
  },

  journal: {
    id: "journal",
    title: "Write a message you do not have to send",
    subtitle: "Let the words exist without needing to act on them.",
    purpose: "For moments when frustration, anger or sadness needs expression.",
    duration: "4 minutes",
    steps: [
      "Open a blank note or take a piece of paper.",
      "Write what you wish you could say to the person or situation on your mind.",
      "Do not edit, soften or send it.",
      "Read it once and decide whether you want to keep it, delete it or leave it for later.",
    ],
    reflection: "Did expressing the thought privately help reduce the pressure to hold it in?",
  },

  comfort: {
    id: "comfort",
    title: "Make a small comfort corner",
    subtitle: "Create a familiar moment that does not involve smoking.",
    purpose: "For moments when smoking feels comforting or reassuring.",
    duration: "5 minutes",
    steps: [
      "Choose one comforting item nearby: a blanket, cushion, favourite mug or soft fabric.",
      "Settle somewhere comfortable.",
      "Put on a familiar song or sit quietly for a few minutes.",
      "Notice whether the combination offers some of the comfort you wanted.",
    ],
    reflection: "Did creating a small comforting space help with the moment?",
  },

  timer: {
    id: "timer",
    title: "Use a two-minute decision pause",
    subtitle: "Create a little space before acting on an urge.",
    purpose: "For moments when the urge feels immediate.",
    duration: "2 minutes",
    steps: [
      "Open your phone timer and set it for two minutes.",
      "Choose one simple activity during the pause: walk around, sip water or stretch.",
      "When the timer ends, check in with yourself.",
      "Notice whether the urge, your thoughts or your sense of choice changed.",
    ],
    reflection: "Did the pause give you more room to decide what you wanted to do?",
  },

  label: {
    id: "label",
    title: "Give the urge a name",
    subtitle: "Notice what is happening without judging yourself.",
    purpose: "For moments when the urge feels confusing or automatic.",
    duration: "1 minute",
    steps: [
      "Pause and say: 'I am noticing an urge to smoke.'",
      "Add a few words describing it: restless, bored, tense, familiar or something else.",
      "Think about what happened just before the urge appeared.",
      "Remind yourself that noticing an urge does not require an immediate decision.",
    ],
    reflection: "Did naming the experience help you understand what was happening?",
  },

  reframe: {
    id: "reframe",
    title: "Challenge the 'I need a cigarette' thought",
    subtitle: "Examine the thought rather than automatically following it.",
    purpose: "For moments when smoking feels like the only possible response.",
    duration: "3 minutes",
    steps: [
      "Write down the thought: 'I need a cigarette right now.'",
      "Ask yourself: What am I expecting the cigarette to do for me?",
      "Ask: Is there another way to meet even part of that need?",
      "Choose one small experiment from the options available to you.",
    ],
    reflection: "Did examining the thought reveal another possible response?",
  },

  reward: {
    id: "reward",
    title: "Give yourself a tiny non-smoking reward",
    subtitle: "Make a small moment feel worth looking forward to.",
    purpose: "For moments when smoking is linked to reward or anticipation.",
    duration: "5 minutes",
    steps: [
      "Think of a small thing you enjoy that does not involve nicotine.",
      "Choose something accessible: a favourite snack, a funny video or a chapter of a book.",
      "Give yourself five minutes to enjoy it without multitasking.",
      "Notice whether the experience met some of the reward you were seeking.",
    ],
    reflection: "Did the small reward make the moment feel more satisfying?",
  },

  tea: {
    id: "tea",
    title: "Try a different drink ritual",
    subtitle: "Change the taste, temperature and sequence.",
    purpose: "For moments when the smoking ritual is connected to having a drink.",
    duration: "4 minutes",
    steps: [
      "Choose a drink you enjoy: lemon water, iced tea, herbal tea or a regular cup of chai.",
      "Prepare it rather than grabbing the first available drink.",
      "Sit somewhere different from your usual smoking spot.",
      "Notice whether the new drink ritual feels satisfying.",
    ],
    reflection: "Did changing the drink ritual meet part of the familiar routine?",
  },

  notebook: {
    id: "notebook",
    title: "Make a tiny urge log",
    subtitle: "Become curious about the pattern.",
    purpose: "For moments when you want to understand what triggers your smoking.",
    duration: "3 minutes",
    steps: [
      "Open a notebook or notes app.",
      "Write the time and place where the urge appeared.",
      "Add what happened just before it and what you were feeling.",
      "Finish with: What else might have helped in this moment?",
    ],
    reflection: "Did recording the moment reveal anything about your smoking pattern?",
  },

  freshAir: {
    id: "freshAir",
    title: "Step outside for fresh air",
    subtitle: "Keep the change of environment.",
    purpose: "For moments when stepping outside has become part of the smoking routine.",
    duration: "4 minutes",
    steps: [
      "Step outside or move to a comfortable place with fresh air.",
      "Leave your cigarette or vape behind.",
      "Notice the surroundings for a few minutes: the sky, sounds, temperature or movement around you.",
      "Return when you are ready.",
    ],
    reflection: "Did stepping outside without smoking preserve some of the break you wanted?",
  },

  miniTask: {
    id: "miniTask",
    title: "Complete a two-minute task",
    subtitle: "Make restarting easier than avoiding.",
    purpose: "For moments when you smoke to postpone or escape a task.",
    duration: "2 minutes",
    steps: [
      "Name the task you were avoiding.",
      "Break it down until you have one action that takes less than two minutes.",
      "Do that one action now.",
      "Stop when it is done. You do not have to finish the whole task.",
    ],
    reflection: "Did making the task smaller help you get moving again?",
  },

  mindfulSnack: {
    id: "mindfulSnack",
    title: "Have a small snack without scrolling",
    subtitle: "Give yourself a sensory break.",
    purpose: "For moments when you want a small pleasure or change in sensation.",
    duration: "4 minutes",
    steps: [
      "Choose a snack you enjoy, such as fruit, roasted makhana or a few nuts.",
      "Put it on a small plate rather than eating directly from the packet.",
      "Sit down and enjoy it without opening social media.",
      "Notice the taste, texture and whether you feel satisfied.",
    ],
    reflection: "Did the snack provide some of the pleasure or sensory change you wanted?",
  },

  grounding: {
    id: "grounding",
    title: "Try the five-things check-in",
    subtitle: "Bring your attention back to the room.",
    purpose: "For moments when thoughts or emotions feel overwhelming.",
    duration: "2 minutes",
    steps: [
      "Look around and name five things you can see.",
      "Notice four things you can physically feel.",
      "Listen for three sounds around you.",
      "Notice two smells and one taste, if comfortable.",
    ],
    reflection: "Did noticing your surroundings help you feel more present?",
  },

  plan: {
    id: "plan",
    title: "Make a plan for your next smoking cue",
    subtitle: "Prepare for a familiar moment before it arrives.",
    purpose: "For moments when you want to change a repeated smoking sequence.",
    duration: "3 minutes",
    steps: [
      "Think of one predictable smoking moment, such as after lunch or during a work break.",
      "Write down where you usually are and what you usually do.",
      "Choose one specific alternative to try at that moment.",
      "Write a simple reminder: 'When this happens, I will try...'",
    ],
    reflection: "Does having a specific plan make the next cue feel easier to approach?",
  },
};

/* -------------------------------------------------------
   CATEGORIES AND NEEDS

   Each need maps to three distinct practice IDs.
------------------------------------------------------- */

const categories: Category[] = [
  {
    id: "routine",
    title: "Routine or familiar cues",
    description: "Places, times and familiar sequences that lead to smoking.",
    needs: [
      {
        id: "routine-change",
        label: "I want to change the usual sequence",
        description: "The moment feels connected to a familiar routine.",
        practiceIds: ["chai", "playlist", "plan"],
      },
      {
        id: "break",
        label: "I need the break, not necessarily the cigarette",
        description: "I want a pause or a change of scene.",
        practiceIds: ["chai", "walk", "spotify"],
      },
      {
        id: "transition",
        label: "I need help moving between activities",
        description: "Smoking has become the bridge between activities.",
        practiceIds: ["tea", "stretch", "miniTask"],
      },
    ],
  },
  {
    id: "automatic",
    title: "Automatic smoking",
    description: "Reaching for a cigarette or vape before consciously deciding.",
    needs: [
      {
        id: "pause",
        label: "I want to interrupt the automatic movement",
        description: "My hands seem to act before I make a decision.",
        practiceIds: ["fidget", "label", "timer"],
      },
      {
        id: "awareness",
        label: "I want to notice what I am doing",
        description: "I sometimes smoke without really noticing the experience.",
        practiceIds: ["notebook", "label", "grounding"],
      },
      {
        id: "choice",
        label: "I want a little more time to choose",
        description: "I want space between the cue and my response.",
        practiceIds: ["timer", "walk", "reframe"],
      },
    ],
  },
  {
    id: "feelings",
    title: "Feelings and coping",
    description: "Smoking during moments of stress, discomfort or strong emotion.",
    needs: [
      {
        id: "calm",
        label: "I need to settle my body",
        description: "I feel tense, restless or overwhelmed.",
        practiceIds: ["stretch", "grounding", "breathing"],
      },
      {
        id: "expression",
        label: "I need to get something out of my head",
        description: "There is something I am carrying emotionally.",
        practiceIds: ["googleKeep", "journal", "notes"],
      },
      {
        id: "comfort",
        label: "I need comfort or a sense of support",
        description: "I want something familiar while things feel difficult.",
        practiceIds: ["comfort", "friend", "chai"],
      },
    ],
  },
  {
    id: "social",
    title: "Social situations",
    description: "Smoking around other people or as part of shared routines.",
    needs: [
      {
        id: "belonging",
        label: "I want to feel included",
        description: "Smoking feels connected to being part of the group.",
        practiceIds: ["friend", "call", "spotify"],
      },
      {
        id: "social-break",
        label: "I want to keep the social break",
        description: "I enjoy the conversation or time away from work.",
        practiceIds: ["chai", "walk", "freshAir"],
      },
      {
        id: "response",
        label: "I need a comfortable way to respond",
        description: "I am unsure what to do when someone offers a smoke.",
        practiceIds: ["script", "friend", "plan"],
      },
    ],
  },
  {
    id: "withdrawal",
    title: "Possible nicotine withdrawal",
    description: "Urges or discomfort after going some time without nicotine.",
    needs: [
      {
        id: "urge",
        label: "I want help getting through this urge",
        description: "The urge feels strong and difficult to sit with.",
        practiceIds: ["timer", "walk", "label"],
      },
      {
        id: "restlessness",
        label: "I feel restless or unsettled",
        description: "I need something to help me manage the moment.",
        practiceIds: ["walk", "stretch", "fidget"],
      },
      {
        id: "discomfort",
        label: "I feel irritable or uncomfortable",
        description: "The discomfort is making it difficult to focus.",
        practiceIds: ["water", "mint", "spotify"],
      },
    ],
  },
  {
    id: "sensory",
    title: "Sensory and ritual needs",
    description: "The hand-to-mouth movement, sensation or ritual around smoking.",
    needs: [
      {
        id: "hands",
        label: "I need something to do with my hands",
        description: "The physical movement is something I miss.",
        practiceIds: ["fidget", "tidy", "notebook"],
      },
      {
        id: "mouth",
        label: "I want a different mouth sensation",
        description: "I miss the taste or hand-to-mouth movement.",
        practiceIds: ["gum", "mint", "water"],
      },
      {
        id: "ritual",
        label: "I miss the ritual itself",
        description: "The familiar sequence feels important to me.",
        practiceIds: ["chai", "tea", "playlist"],
      },
    ],
  },
  {
    id: "boredom",
    title: "Boredom, focus or stimulation",
    description: "Smoking for stimulation, concentration or a change of mood.",
    needs: [
      {
        id: "stimulation",
        label: "I need something engaging to do",
        description: "I feel under-stimulated or bored.",
        practiceIds: ["wordle", "connections", "puzzle"],
      },
      {
        id: "focus",
        label: "I need help getting back into a task",
        description: "I am looking for a mental reset.",
        practiceIds: ["miniTask", "sort", "tidy"],
      },
      {
        id: "mood",
        label: "I want a small shift in how I feel",
        description: "I want a change of pace or mood.",
        practiceIds: ["spotify", "walk", "reward"],
      },
    ],
  },
  {
    id: "thoughts",
    title: "Smoking-related thoughts",
    description: "Thoughts that make smoking feel necessary or inevitable.",
    needs: [
      {
        id: "thought-distance",
        label: "I want some distance from the thought",
        description: "The thought feels persuasive or urgent.",
        practiceIds: ["label", "googleKeep", "grounding"],
      },
      {
        id: "choice-again",
        label: "I want to remember that I still have a choice",
        description: "I feel as though I have already made the decision.",
        practiceIds: ["reframe", "timer", "notebook"],
      },
      {
        id: "reframe",
        label: "I want to look at the situation differently",
        description: "I want to examine what I am telling myself.",
        practiceIds: ["reframe", "journal", "plan"],
      },
    ],
  },
];

/* -------------------------------------------------------
   LINE ART
------------------------------------------------------- */

function LineArt() {
  return (
    <div className="art-wrap" aria-hidden="true">
      <svg viewBox="0 0 360 260" className="line-art">
        <defs>
          <linearGradient id="pa-pot" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8eaf1" />
            <stop offset="100%" stopColor="#e8c9d9" />
          </linearGradient>
        </defs>

        <circle className="art-orbit" cx="184" cy="119" r="103" />

        <circle className="art-sun" cx="264" cy="57" r="24" />

        <g className="art-rays">
          <path d="M264 20V11 M264 103V94 M227 57H218 M310 57H301" />
          <path d="M238 31L231 24 M290 83L297 90 M290 31L297 24 M238 83L231 90" />
        </g>

        <path className="art-ground" d="M42 224 Q180 210 320 224" />

        <g className="art-plant">
          <path className="art-stem" d="M181 205 Q178 159 185 102 Q187 78 205 55" />

          <path className="art-leaf leaf-one" d="M182 145 Q130 140 122 105 Q155 103 182 145Z" />
          <path className="art-vein" d="M129 109 Q157 121 182 145" />

          <path className="art-leaf leaf-two" d="M183 167 Q225 163 244 130 Q209 124 183 167Z" />
          <path className="art-vein" d="M238 135 Q211 146 183 167" />

          <path className="art-leaf leaf-three" d="M190 103 Q159 85 166 57 Q194 67 190 103Z" />
          <path className="art-vein" d="M170 62 Q183 83 190 103" />

          <path className="art-leaf leaf-four" d="M202 79 Q214 43 247 40 Q242 72 202 79Z" />
          <path className="art-vein" d="M243 45 Q224 62 202 79" />
        </g>

        <path className="art-pot" d="M150 194 L214 194 L205 225 Q182 235 159 225Z" />
        <path className="art-pot-top" d="M146 190 Q182 184 218 190 L214 199 Q181 204 150 199Z" />

        <g className="art-sparkles">
          <path d="M83 79V91 M77 85H89" />
          <path d="M293 153V165 M287 159H299" />
          <path d="M104 179V187 M100 183H108" />
        </g>

        <circle className="art-dot dot-one" cx="95" cy="119" r="3" />
        <circle className="art-dot dot-two" cx="287" cy="113" r="3" />
        <circle className="art-dot dot-three" cx="123" cy="48" r="2.5" />
      </svg>

      <p className="art-caption">A different response can begin with a small experiment.</p>
    </div>
  );
}

/* -------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------- */

export default function PracticeAlternativesPage() {
  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState("");
  const [needId, setNeedId] = useState("");
  const [selectedPracticeId, setSelectedPracticeId] = useState("");
  const [practiceStep, setPracticeStep] = useState(0);
  const [outcome, setOutcome] = useState("");
  const [reflectionNote, setReflectionNote] = useState("");
  const [savedPractices, setSavedPractices] = useState<SavedPractice[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedPractices(parsed as SavedPractice[]);
        }
      }
    } catch {
      setSavedPractices([]);
    } finally {
      setStorageLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(savedPractices)
      );
    } catch {
      // Local storage may be unavailable.
    }
  }, [savedPractices, storageLoaded]);

  const selectedCategory = categories.find(
    (category) => category.id === categoryId
  );

  const selectedNeed = selectedCategory?.needs.find(
    (need) => need.id === needId
  );

  const recommendedPractices = useMemo(() => {
    if (!selectedNeed) return [];

    return selectedNeed.practiceIds
      .map((id) => practices[id])
      .filter((practice): practice is Practice => Boolean(practice));
  }, [selectedNeed]);

  const selectedPractice = selectedNeed
    ? recommendedPractices.find(
        (practice) => practice.id === selectedPracticeId
      )
    : undefined;

  const progressLabels = [
    "Recognise",
    "Match",
    "Choose",
    "Practise",
    "Reflect",
  ];

  function resetFlow() {
    setStep(0);
    setCategoryId("");
    setNeedId("");
    setSelectedPracticeId("");
    setPracticeStep(0);
    setOutcome("");
    setReflectionNote("");
  }

  function chooseCategory(id: string) {
    setCategoryId(id);
    setNeedId("");
    setSelectedPracticeId("");
  }

  function chooseNeed(id: string) {
    setNeedId(id);
    setSelectedPracticeId("");
  }

  function savePractice() {
    if (!selectedCategory || !selectedNeed || !selectedPractice || !outcome) {
      return;
    }

    const entry: SavedPractice = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      category: selectedCategory.title,
      need: selectedNeed.label,
      practice: selectedPractice.title,
      outcome,
      note: reflectionNote.trim(),
      date: new Date().toISOString(),
    };

    setSavedPractices((previous) => [entry, ...previous]);
    setStep(6);
  }

  function deleteSaved(id: string) {
    setSavedPractices((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function startAnother() {
    resetFlow();
    setShowSaved(false);
  }

  return (
    <main className="pa-page">
      <style jsx global>{`
        :root {
          --pa-bg: #f7f4f6;
          --pa-card: #ffffff;
          --pa-pink: #bd789d;
          --pa-pink-dark: #945a7a;
          --pa-pink-soft: #f6eaf1;
          --pa-pink-pale: #fcf7fa;
          --pa-grey: #77727a;
          --pa-grey-dark: #514d54;
          --pa-line: #e8e1e6;
          --pa-ink: #38343a;
        }

        * {
          box-sizing: border-box;
        }

        .pa-page {
          min-height: 100vh;
          background:
            radial-gradient(circle at 85% 8%, rgba(189,120,157,.09), transparent 28%),
            var(--pa-bg);
          color: var(--pa-ink);
          padding: 34px 18px 70px;
          font-family: Arial, Helvetica, sans-serif;
        }

        .pa-shell {
          width: 100%;
          max-width: 1040px;
          margin: 0 auto;
        }

        .pa-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 26px;
        }

        .pa-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pa-mark {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--pa-pink);
          display: grid;
          place-items: center;
          color: white;
          font-size: 22px;
          font-weight: 700;
        }

        .pa-brand-name {
          font-size: 12px;
          letter-spacing: .16em;
          text-transform: uppercase;
          color: var(--pa-grey);
          font-weight: 700;
        }

        .pa-top-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .pa-link-button,
        .pa-quiet-button {
          border: 1px solid var(--pa-line);
          background: rgba(255,255,255,.8);
          color: var(--pa-pink-dark);
          border-radius: 999px;
          padding: 10px 15px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          transition: .2s ease;
        }

        .pa-link-button:hover,
        .pa-quiet-button:hover {
          background: var(--pa-pink-soft);
          border-color: #d9b8ca;
          transform: translateY(-1px);
        }

        .pa-heading {
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 24px;
          align-items: center;
          margin-bottom: 25px;
        }

        .pa-eyebrow {
          color: var(--pa-pink-dark);
          font-size: 11px;
          letter-spacing: .17em;
          text-transform: uppercase;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .pa-title {
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(34px, 5vw, 52px);
          line-height: 1.08;
          font-weight: 500;
          margin: 0 0 14px;
          color: #403941;
        }

        .pa-intro {
          max-width: 590px;
          color: var(--pa-grey);
          font-size: 15px;
          line-height: 1.75;
          margin: 0;
        }

        /* Finished botanical line illustration */

        .art-wrap {
          min-height: 235px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .line-art {
          width: min(100%, 350px);
          height: auto;
          overflow: visible;
        }

        .art-orbit {
          fill: none;
          stroke: #ead9e3;
          stroke-width: 1.3;
          stroke-dasharray: 4 7;
          animation: orbit-drift 28s linear infinite;
          transform-origin: 184px 119px;
        }

        .art-sun {
          fill: #f7e9f0;
          stroke: #bd789d;
          stroke-width: 1.8;
          transform-origin: 264px 57px;
          animation: sun-breathe 5s ease-in-out infinite;
        }

        .art-rays {
          fill: none;
          stroke: #bd789d;
          stroke-width: 1.7;
          stroke-linecap: round;
          animation: rays-glow 5s ease-in-out infinite;
        }

        .art-ground {
          fill: none;
          stroke: #c9b6c1;
          stroke-width: 1.7;
          stroke-linecap: round;
        }

        .art-stem {
          fill: none;
          stroke: #98778c;
          stroke-width: 2.3;
          stroke-linecap: round;
        }

        .art-leaf {
          fill: #f3e4ec;
          stroke: #a96f91;
          stroke-width: 1.8;
          stroke-linejoin: round;
          transform-box: fill-box;
          transform-origin: bottom center;
        }

        .leaf-one {
          animation: leaf-one-sway 5.5s ease-in-out infinite;
        }

        .leaf-two {
          animation: leaf-two-sway 6s ease-in-out infinite;
        }

        .leaf-three {
          animation: leaf-one-sway 6.5s ease-in-out infinite reverse;
        }

        .leaf-four {
          animation: leaf-two-sway 5s ease-in-out infinite reverse;
        }

        .art-vein {
          fill: none;
          stroke: #c28eaa;
          stroke-width: 1.1;
          stroke-linecap: round;
          opacity: .8;
        }

        .art-pot {
          fill: url(#pa-pot);
          stroke: #a96f91;
          stroke-width: 1.8;
          stroke-linejoin: round;
        }

        .art-pot-top {
          fill: #f0dce7;
          stroke: #a96f91;
          stroke-width: 1.6;
        }

        .art-sparkles {
          fill: none;
          stroke: #bd789d;
          stroke-width: 1.7;
          stroke-linecap: round;
          animation: sparkle 3.5s ease-in-out infinite;
        }

        .art-dot {
          fill: #bd789d;
          animation: dot-twinkle 3s ease-in-out infinite;
        }

        .dot-two {
          animation-delay: 1s;
        }

        .dot-three {
          animation-delay: 1.7s;
        }

        .art-caption {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13px;
          font-style: italic;
          color: var(--pa-pink-dark);
          margin-top: -1px;
          text-align: center;
        }

        @keyframes orbit-drift {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes sun-breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.07); }
        }

        @keyframes rays-glow {
          0%, 100% { opacity: .65; }
          50% { opacity: 1; }
        }

        @keyframes leaf-one-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-3deg); }
        }

        @keyframes leaf-two-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(3deg); }
        }

        @keyframes sparkle {
          0%, 100% { opacity: .35; }
          50% { opacity: 1; }
        }

        @keyframes dot-twinkle {
          0%, 100% { opacity: .35; transform: scale(.8); }
          50% { opacity: 1; transform: scale(1.25); }
        }

        .pa-progress-card {
          background: rgba(255,255,255,.85);
          border: 1px solid var(--pa-line);
          border-radius: 20px;
          padding: 17px 20px;
          margin-bottom: 18px;
          box-shadow: 0 8px 25px rgba(70,45,60,.035);
        }

        .pa-progress-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 13px;
        }

        .pa-progress-label {
          font-size: 11px;
          color: var(--pa-grey);
          letter-spacing: .13em;
          text-transform: uppercase;
          font-weight: 700;
        }

        .pa-progress-count {
          font-size: 12px;
          color: var(--pa-pink-dark);
          font-weight: 700;
        }

        .pa-progress-track,
        .pa-progress-names {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 7px;
        }

        .pa-progress-segment {
          height: 5px;
          border-radius: 999px;
          background: #eee8ed;
          transition: background .25s ease;
        }

        .pa-progress-segment.active {
          background: var(--pa-pink);
        }

        .pa-progress-names {
          margin-top: 9px;
        }

        .pa-progress-names span {
          color: #aaa1a9;
          font-size: 10px;
          text-align: center;
        }

        .pa-progress-names span.active {
          color: var(--pa-pink-dark);
          font-weight: 700;
        }

        .pa-main-card {
          background: var(--pa-card);
          border: 1px solid var(--pa-line);
          border-radius: 25px;
          padding: clamp(20px, 4vw, 38px);
          box-shadow: 0 14px 40px rgba(65,42,56,.045);
        }

        .pa-step-kicker {
          color: var(--pa-pink-dark);
          font-size: 11px;
          letter-spacing: .15em;
          text-transform: uppercase;
          font-weight: 700;
          margin-bottom: 11px;
        }

        .pa-step-title {
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 500;
          font-size: clamp(26px, 3vw, 35px);
          line-height: 1.2;
          margin: 0 0 10px;
          color: #403941;
        }

        .pa-step-description {
          color: var(--pa-grey);
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 25px;
          max-width: 720px;
        }

        .pa-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .pa-option {
          width: 100%;
          text-align: left;
          background: #fcfafb;
          border: 1px solid var(--pa-line);
          border-radius: 16px;
          padding: 17px 18px;
          cursor: pointer;
          color: var(--pa-ink);
          transition: .2s ease;
          min-height: 92px;
        }

        .pa-option:hover {
          border-color: #d4a9c0;
          background: #fbf3f8;
          transform: translateY(-1px);
        }

        .pa-option.selected {
          border-color: var(--pa-pink);
          background: var(--pa-pink-soft);
          box-shadow: 0 0 0 2px rgba(189,120,157,.10);
        }

        .pa-option-title {
          display: block;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.45;
          margin-bottom: 5px;
        }

        .pa-option-description {
          display: block;
          font-size: 12px;
          line-height: 1.55;
          color: var(--pa-grey);
        }

        .pa-option-check {
          float: right;
          color: var(--pa-pink-dark);
          font-weight: 700;
          margin-left: 10px;
        }

        .pa-callout {
          background: var(--pa-pink-pale);
          border: 1px solid #eadbe4;
          border-radius: 17px;
          padding: 17px 19px;
          color: var(--pa-grey-dark);
          font-size: 13px;
          line-height: 1.7;
          margin-top: 20px;
        }

        .pa-callout strong {
          color: var(--pa-pink-dark);
        }

        .pa-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 28px;
          padding-top: 22px;
          border-top: 1px solid var(--pa-line);
        }

        .pa-primary {
          border: 0;
          background: var(--pa-pink);
          color: white;
          border-radius: 13px;
          padding: 13px 21px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(189,120,157,.2);
          transition: .2s ease;
        }

        .pa-primary:hover:not(:disabled) {
          background: var(--pa-pink-dark);
          transform: translateY(-1px);
        }

        .pa-primary:disabled {
          opacity: .42;
          cursor: not-allowed;
          box-shadow: none;
        }

        .pa-secondary {
          border: 1px solid var(--pa-line);
          background: white;
          color: var(--pa-grey-dark);
          border-radius: 13px;
          padding: 12px 18px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .pa-text-button {
          border: 0;
          background: transparent;
          color: var(--pa-pink-dark);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          padding: 9px 0;
        }

        .pa-recommendations {
          display: grid;
          gap: 13px;
        }

        .pa-recommendation {
          width: 100%;
          text-align: left;
          border: 1px solid var(--pa-line);
          border-radius: 18px;
          background: #fcfafb;
          padding: 19px;
          cursor: pointer;
          transition: .2s ease;
          color: var(--pa-ink);
        }

        .pa-recommendation:hover {
          border-color: #d4a9c0;
          transform: translateY(-1px);
        }

        .pa-recommendation.selected {
          background: var(--pa-pink-soft);
          border-color: var(--pa-pink);
          box-shadow: 0 0 0 2px rgba(189,120,157,.10);
        }

        .pa-recommendation-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .pa-recommendation h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 500;
          font-size: 20px;
          margin: 0 0 6px;
          color: #443a43;
        }

        .pa-recommendation p {
          color: var(--pa-grey);
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        .pa-duration {
          flex: 0 0 auto;
          border-radius: 999px;
          padding: 6px 10px;
          background: white;
          border: 1px solid var(--pa-line);
          color: var(--pa-pink-dark);
          font-size: 10px;
          font-weight: 700;
        }

        .pa-purpose {
          border-top: 1px solid var(--pa-line);
          margin-top: 13px;
          padding-top: 12px;
          color: #827982;
          font-size: 12px;
          line-height: 1.55;
        }

        .pa-practice-box {
          background: var(--pa-pink-pale);
          border: 1px solid #eadbe4;
          border-radius: 20px;
          padding: clamp(20px, 4vw, 30px);
        }

        .pa-practice-count {
          color: var(--pa-pink-dark);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .14em;
          text-transform: uppercase;
          margin-bottom: 13px;
        }

        .pa-practice-instruction {
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(22px, 3vw, 29px);
          line-height: 1.4;
          color: #453c44;
          margin: 0;
        }

        .pa-practice-dots {
          display: flex;
          gap: 7px;
          margin-top: 24px;
        }

        .pa-practice-dot {
          height: 6px;
          width: 25px;
          border-radius: 99px;
          background: #e7d9e1;
        }

        .pa-practice-dot.active {
          background: var(--pa-pink);
        }

        .pa-reflection-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .pa-outcome {
          border: 1px solid var(--pa-line);
          border-radius: 15px;
          padding: 15px;
          background: #fcfafb;
          cursor: pointer;
          color: var(--pa-grey-dark);
          font-size: 13px;
          text-align: left;
          transition: .2s ease;
        }

        .pa-outcome.selected {
          background: var(--pa-pink-soft);
          border-color: var(--pa-pink);
          color: var(--pa-pink-dark);
          font-weight: 700;
        }

        .pa-textarea {
          display: block;
          width: 100%;
          min-height: 120px;
          resize: vertical;
          border: 1px solid var(--pa-line);
          border-radius: 15px;
          background: #fff;
          color: var(--pa-ink);
          padding: 15px;
          font: inherit;
          font-size: 13px;
          line-height: 1.6;
          outline: none;
          margin-top: 18px;
        }

        .pa-textarea:focus {
          border-color: var(--pa-pink);
          box-shadow: 0 0 0 3px rgba(189,120,157,.10);
        }

        .pa-saved-list {
          display: grid;
          gap: 12px;
        }

        .pa-saved-item {
          background: #fcfafb;
          border: 1px solid var(--pa-line);
          border-radius: 17px;
          padding: 17px;
        }

        .pa-saved-item h3 {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 19px;
          font-weight: 500;
          margin: 0 0 7px;
          color: #443a43;
        }

        .pa-saved-meta {
          color: var(--pa-pink-dark);
          font-size: 11px;
          line-height: 1.6;
          margin-bottom: 9px;
        }

        .pa-saved-note {
          color: var(--pa-grey);
          font-size: 13px;
          line-height: 1.6;
          white-space: pre-wrap;
        }

        .pa-empty {
          text-align: center;
          padding: 35px 20px;
          border: 1px dashed #ddcbd6;
          border-radius: 18px;
          color: var(--pa-grey);
          line-height: 1.7;
          font-size: 13px;
        }

        .pa-complete {
          text-align: center;
          max-width: 650px;
          margin: 0 auto;
          padding: 15px 0;
        }

        .pa-complete-mark {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          margin: 0 auto 20px;
          background: var(--pa-pink-soft);
          color: var(--pa-pink-dark);
          font-size: 30px;
          animation: complete-pop .5s ease both;
        }

        @keyframes complete-pop {
          0% { transform: scale(.7); opacity: 0; }
          75% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); }
        }

        .pa-footnote {
          text-align: center;
          color: #a39aa2;
          font-size: 11px;
          line-height: 1.7;
          margin: 19px auto 0;
          max-width: 760px;
        }

        @media (max-width: 720px) {
          .pa-page {
            padding: 20px 12px 45px;
          }

          .pa-heading {
            grid-template-columns: 1fr;
            gap: 5px;
          }

          .art-wrap {
            min-height: 160px;
          }

          .line-art {
            width: 250px;
          }

          .pa-grid {
            grid-template-columns: 1fr;
          }

          .pa-reflection-options {
            grid-template-columns: 1fr;
          }

          .pa-progress-names span {
            font-size: 8px;
          }

          .pa-progress-card {
            padding: 14px;
          }

          .pa-top {
            align-items: flex-start;
          }

          .pa-top-actions {
            max-width: 190px;
          }

          .pa-link-button,
          .pa-quiet-button {
            padding: 9px 11px;
            font-size: 10px;
          }

          .pa-main-card {
            border-radius: 20px;
            padding: 20px 16px;
          }

          .pa-recommendation-top {
            flex-direction: column;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="pa-shell">
        <header className="pa-top">
          <div className="pa-brand">
            <div className="pa-mark">↗</div>
            <div className="pa-brand-name">Systemine</div>
          </div>

          <div className="pa-top-actions">
            <button
              className="pa-quiet-button"
              onClick={() => setShowSaved((value) => !value)}
            >
              {showSaved
                ? "Back to practice"
                : `Saved practices (${savedPractices.length})`}
            </button>

            <a
              className="pa-link-button"
              href={WORKBOOK_URL}
              target="_blank"
              rel="noreferrer"
            >
              Go back to workbook ↗
            </a>
          </div>
        </header>

        <section className="pa-heading">
          <div>
            <div className="pa-eyebrow">
              Smoking Regulation Buddy · Practice
            </div>

            <h1 className="pa-title">Practice Alternatives</h1>

            <p className="pa-intro">
              Find another way to meet what you are looking for in this moment.
              Try one small experiment, notice what happens and keep what feels
              useful.
            </p>
          </div>

          <LineArt />
        </section>

        {showSaved ? (
          <section className="pa-main-card">
            <div className="pa-step-kicker">Your personal library</div>

            <h2 className="pa-step-title">Alternatives you have tried</h2>

            <p className="pa-step-description">
              Keep the ideas that felt useful. You can return to them whenever
              a familiar moment comes around again.
            </p>

            {savedPractices.length === 0 ? (
              <div className="pa-empty">
                Nothing saved here yet.
                <br />
                Try an alternative and save what you learn from it.
              </div>
            ) : (
              <div className="pa-saved-list">
                {savedPractices.map((item) => (
                  <article className="pa-saved-item" key={item.id}>
                    <div className="pa-saved-meta">
                      {item.category} · {item.need}
                      <br />
                      {new Date(item.date).toLocaleDateString()}
                    </div>

                    <h3>{item.practice}</h3>

                    <div className="pa-saved-meta">
                      How it felt: {item.outcome}
                    </div>

                    {item.note && (
                      <p className="pa-saved-note">{item.note}</p>
                    )}

                    <button
                      className="pa-text-button"
                      onClick={() => deleteSaved(item.id)}
                    >
                      Remove from saved practices
                    </button>
                  </article>
                ))}
              </div>
            )}

            <div className="pa-actions">
              <button className="pa-primary" onClick={startAnother}>
                Try another alternative
              </button>
            </div>
          </section>
        ) : (
          <>
            {step > 0 && step < 6 && (
              <div className="pa-progress-card">
                <div className="pa-progress-head">
                  <span className="pa-progress-label">
                    Your small experiment
                  </span>
                  <span className="pa-progress-count">
                    Step {Math.min(step, 5)} of 5
                  </span>
                </div>

                <div className="pa-progress-track">
                  {progressLabels.map((label, index) => (
                    <div
                      key={label}
                      className={`pa-progress-segment ${
                        index + 1 <= step ? "active" : ""
                      }`}
                    />
                  ))}
                </div>

                <div className="pa-progress-names">
                  {progressLabels.map((label, index) => (
                    <span
                      key={label}
                      className={index + 1 <= step ? "active" : ""}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <section className="pa-main-card">
              {step === 0 && (
                <div className="pa-complete">
                  <div className="pa-complete-mark">✳</div>

                  <div className="pa-step-kicker">A little more choice</div>

                  <h2 className="pa-step-title">
                    What are you reaching for a smoke for right now?
                  </h2>

                  <p
                    className="pa-step-description"
                    style={{ marginInline: "auto" }}
                  >
                    You do not have to quit, make a promise or get this perfect.
                    Let us see whether something else could meet the same need.
                  </p>

                  <div
                    className="pa-callout"
                    style={{ textAlign: "left" }}
                  >
                    <strong>How this works:</strong> We will identify the
                    situation, explore what you need from smoking, offer three
                    specific ideas and help you try one.
                  </div>

                  <div
                    className="pa-actions"
                    style={{ justifyContent: "center" }}
                  >
                    <button
                      className="pa-primary"
                      onClick={() => setStep(1)}
                    >
                      Find an alternative
                    </button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <>
                  <div className="pa-step-kicker">01 · Recognise</div>

                  <h2 className="pa-step-title">
                    What is happening in this moment?
                  </h2>

                  <p className="pa-step-description">
                    Choose the situation that feels closest. You do not need
                    to analyse it perfectly. Just start with what feels
                    familiar.
                  </p>

                  <div className="pa-grid">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        className={`pa-option ${
                          categoryId === category.id ? "selected" : ""
                        }`}
                        onClick={() => chooseCategory(category.id)}
                      >
                        <span className="pa-option-check">
                          {categoryId === category.id ? "✓" : "○"}
                        </span>

                        <span className="pa-option-title">
                          {category.title}
                        </span>

                        <span className="pa-option-description">
                          {category.description}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="pa-callout">
                    You can choose the closest fit even if more than one
                    situation feels familiar. We will focus on one need at a
                    time.
                  </div>

                  <div className="pa-actions">
                    <button
                      className="pa-text-button"
                      onClick={() => setStep(0)}
                    >
                      Back
                    </button>

                    <button
                      className="pa-primary"
                      disabled={!categoryId}
                      onClick={() => setStep(2)}
                    >
                      Continue
                    </button>
                  </div>
                </>
              )}

              {step === 2 && selectedCategory && (
                <>
                  <div className="pa-step-kicker">02 · Match</div>

                  <h2 className="pa-step-title">
                    What are you looking for from smoking?
                  </h2>

                  <p className="pa-step-description">
                    You selected{" "}
                    <strong>{selectedCategory.title.toLowerCase()}</strong>.
                    Now let us narrow down what might be underneath it.
                  </p>

                  <div className="pa-grid">
                    {selectedCategory.needs.map((need) => (
                      <button
                        key={need.id}
                        className={`pa-option ${
                          needId === need.id ? "selected" : ""
                        }`}
                        onClick={() => chooseNeed(need.id)}
                      >
                        <span className="pa-option-check">
                          {needId === need.id ? "✓" : "○"}
                        </span>

                        <span className="pa-option-title">
                          {need.label}
                        </span>

                        <span className="pa-option-description">
                          {need.description}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="pa-actions">
                    <button
                      className="pa-text-button"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </button>

                    <button
                      className="pa-primary"
                      disabled={!needId}
                      onClick={() => setStep(3)}
                    >
                      Show my alternatives
                    </button>
                  </div>
                </>
              )}

              {step === 3 && selectedNeed && (
                <>
                  <div className="pa-step-kicker">03 · Choose</div>

                  <h2 className="pa-step-title">
                    Here are three things you could try.
                  </h2>

                  <p className="pa-step-description">
                    You said: <strong>{selectedNeed.label.toLowerCase()}</strong>.
                    These activities are starting points, not rules. Choose
                    the one that feels most realistic right now.
                  </p>

                  <div className="pa-recommendations">
                    {recommendedPractices.map((practice, index) => (
                      <button
                        key={practice.id}
                        className={`pa-recommendation ${
                          selectedPracticeId === practice.id ? "selected" : ""
                        }`}
                        onClick={() => setSelectedPracticeId(practice.id)}
                      >
                        <div className="pa-recommendation-top">
                          <div>
                            <h3>
                              {String(index + 1).padStart(2, "0")} ·{" "}
                              {practice.title}
                            </h3>
                            <p>{practice.subtitle}</p>
                          </div>

                          <span className="pa-duration">
                            {practice.duration}
                          </span>
                        </div>

                        <div className="pa-purpose">
                          {practice.purpose}
                        </div>

                        {selectedPracticeId === practice.id && (
                          <div
                            className="pa-purpose"
                            style={{
                              color: "var(--pa-pink-dark)",
                              fontWeight: 700,
                            }}
                          >
                            Selected ✓
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="pa-callout">
                    You do not need to try all three. One small experiment is
                    enough for now. If none feels realistic, go back and choose
                    a different need.
                  </div>

                  <div className="pa-actions">
                    <button
                      className="pa-text-button"
                      onClick={() => setStep(2)}
                    >
                      Back
                    </button>

                    <button
                      className="pa-primary"
                      disabled={!selectedPracticeId || !selectedPractice}
                      onClick={() => {
                        setPracticeStep(0);
                        setStep(4);
                      }}
                    >
                      Try this one
                    </button>
                  </div>
                </>
              )}

              {step === 4 && selectedPractice && (
                <>
                  <div className="pa-step-kicker">04 · Practise</div>

                  <h2 className="pa-step-title">
                    {selectedPractice.title}
                  </h2>

                  <p className="pa-step-description">
                    A small experiment. Take it at your own pace. You can stop
                    whenever you want.
                  </p>

                  <div className="pa-practice-box">
                    <div className="pa-practice-count">
                      {selectedPractice.duration} · Part {practiceStep + 1} of{" "}
                      {selectedPractice.steps.length}
                    </div>

                    <p className="pa-practice-instruction">
                      {selectedPractice.steps[practiceStep]}
                    </p>

                    <div className="pa-practice-dots">
                      {selectedPractice.steps.map((_, index) => (
                        <span
                          key={index}
                          className={`pa-practice-dot ${
                            index <= practiceStep ? "active" : ""
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pa-callout">
                    <strong>A gentle reminder:</strong> The aim is not to force
                    an urge to disappear. We are simply exploring another
                    response and noticing what happens.
                  </div>

                  <div className="pa-actions">
                    <button
                      className="pa-text-button"
                      onClick={() => {
                        if (practiceStep > 0) {
                          setPracticeStep((value) => value - 1);
                        } else {
                          setStep(3);
                        }
                      }}
                    >
                      Back
                    </button>

                    {practiceStep < selectedPractice.steps.length - 1 ? (
                      <button
                        className="pa-primary"
                        onClick={() =>
                          setPracticeStep((value) => value + 1)
                        }
                      >
                        Next step
                      </button>
                    ) : (
                      <button
                        className="pa-primary"
                        onClick={() => {
                          setOutcome("");
                          setStep(5);
                        }}
                      >
                        I tried it
                      </button>
                    )}
                  </div>
                </>
              )}

              {step === 5 && selectedPractice && (
                <>
                  <div className="pa-step-kicker">05 · Reflect</div>

                  <h2 className="pa-step-title">So, how did it go?</h2>

                  <p className="pa-step-description">
                    No grades here. The point is to notice what happened, even
                    if it did not go the way you expected.
                  </p>

                  <div className="pa-reflection-options">
                    {[
                      "Yes, that helped.",
                      "A little.",
                      "Not really.",
                      "It was not right for this moment.",
                    ].map((option) => (
                      <button
                        key={option}
                        className={`pa-outcome ${
                          outcome === option ? "selected" : ""
                        }`}
                        onClick={() => setOutcome(option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  <label
                    htmlFor="pa-reflection"
                    style={{
                      display: "block",
                      marginTop: 24,
                      color: "var(--pa-pink-dark)",
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      fontSize: 19,
                    }}
                  >
                    Anything you want to remember?
                  </label>

                  <textarea
                    id="pa-reflection"
                    className="pa-textarea"
                    value={reflectionNote}
                    onChange={(event) =>
                      setReflectionNote(event.target.value)
                    }
                    placeholder="Maybe what changed, what felt awkward, or what you might try differently next time..."
                  />

                  <div className="pa-callout">
                    {selectedPractice.reflection}
                    <br />
                    <br />
                    Smoking after trying an alternative does not make this
                    experiment a failure. What you noticed is useful
                    information.
                  </div>

                  <div className="pa-actions">
                    <button
                      className="pa-text-button"
                      onClick={() => setStep(4)}
                    >
                      Back
                    </button>

                    <button
                      className="pa-primary"
                      disabled={!outcome}
                      onClick={savePractice}
                    >
                      Save my notes
                    </button>
                  </div>
                </>
              )}

              {step === 6 && selectedPractice && (
                <div className="pa-complete">
                  <div className="pa-complete-mark">✓</div>

                  <div className="pa-step-kicker">Your experiment is saved</div>

                  <h2 className="pa-step-title">
                    A little more information for next time.
                  </h2>

                  <p
                    className="pa-step-description"
                    style={{ marginInline: "auto" }}
                  >
                    You have recorded what you tried and how it felt. You can
                    come back to it, compare it with other attempts and keep
                    building a collection of alternatives that make sense in
                    your life.
                  </p>

                  <div
                    className="pa-callout"
                    style={{ textAlign: "left" }}
                  >
                    <strong>What you tried:</strong>
                    <br />
                    {selectedPractice.title}
                    <br />
                    <br />
                    <strong>How it felt:</strong>
                    <br />
                    {outcome}
                  </div>

                  <div
                    className="pa-actions"
                    style={{ justifyContent: "center" }}
                  >
                    <button
                      className="pa-secondary"
                      onClick={() => setShowSaved(true)}
                    >
                      View saved practices
                    </button>

                    <button
                      className="pa-primary"
                      onClick={startAnother}
                    >
                      Try another alternative
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        <p className="pa-footnote">
          Practice Alternatives is a self-guided learning tool, not a
          substitute for medical care or individual treatment. Nicotine
          withdrawal can involve physical and psychological symptoms. You can
          adapt an idea, skip it or come back another time. If withdrawal is
          difficult to manage, consider speaking with a qualified healthcare
          professional about additional support.
        </p>
      </div>
    </main>
  );
}