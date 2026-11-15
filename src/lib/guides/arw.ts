import type { GameGuide } from "./index";

export const guide: GameGuide = {
  quickRules: [
    "Watch only the middle cell of the grid.",
    "Left arrow: press Q or ←. Right arrow: P or →.",
    "Middle arrow boxed in by ✕: press nothing.",
    "No feedback; only your first press counts.",
  ],
  strategy: [
    "Look only at the middle cell. Flankers pointing the other way are bait; let your eyes ignore them.",
    "Check for ✕ first. If the middle arrow is boxed in by ✕, press nothing at all.",
    "Answering early banks time and a speed bonus, but a wrong press costs more than a slow one. Accuracy first.",
    "Keep both hands on the keys (Q/P) and answer on the first clear read; only your first press counts.",
  ],
};
