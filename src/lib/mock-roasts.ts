import type { RoastPayload } from "./types";

const MOCK_ROASTS: RoastPayload[] = [
  {
    teaser: "Bro cooked… and forgot the seasoning.",
    fullRoast:
      "This fit walked in like it had something to say and then whispered 'uh never mind.' The proportions are doing interpretive dance, the color story is a group project where nobody shared notes, and the shoes are clocking in from a different timezone. Main character energy? More like NPC with a plot twist.",
    dripScore: 34,
    styleTips: [
      "Pick ONE silhouette: baggy OR fitted — not both arguing.",
      "Anchor the look with shoes that match the vibe, not the laundry pile.",
      "Add one loud piece max — chaos needs a captain.",
    ],
    vibeTag: "NPC CORE",
  },
  {
    teaser: "Drip attempt detected. Confidence not found.",
    fullRoast:
      "You're giving 'I got ready in 4 minutes and also somehow overthought it.' Layers look rented from three different aesthetics, and the whole thing reads like a moodboard that never got exported. Cute idea. Mid execution. The algorithm would scroll past you for sport.",
    dripScore: 48,
    styleTips: [
      "Repeat one color twice so the outfit actually belongs together.",
      "Tuck or crop with intention — floating fabric is not a flex.",
      "Accessories: one chain OR one bag. Not a jewelry clearance aisle.",
    ],
    vibeTag: "ALMOST THERE",
  },
  {
    teaser: "Fit so mid it filed taxes early.",
    fullRoast:
      "This is the visual equivalent of 'idk you decide.' Safe to the point of vanishing. No risk, no story, no 'who is THAT.' If drip was a playlist, this would be the recommended lo-fi for studying… forever. We respect the comfort. We do not respect the cowardice.",
    dripScore: 41,
    styleTips: [
      "Introduce contrast: dark base + one electric accent.",
      "Swap the 'default' piece for something with texture or print.",
      "Pose like you meant it — posture is free drip.",
    ],
    vibeTag: "SAFE MODE",
  },
  {
    teaser: "Okay wait… there's a little sauce.",
    fullRoast:
      "Not gonna lie — there's a pulse. The silhouette is doing honest work and the palette isn't completely lost. Still, it stops one plot twist short of iconic. You're in the lobby of drippy, staring at the elevator. Hit the button.",
    dripScore: 67,
    styleTips: [
      "Elevate with sharper footwear or a structured outer layer.",
      "Clean the lines: remove one random element fighting for attention.",
      "Commit to the vibe in hair/makeup/nails — finish the sentence.",
    ],
    vibeTag: "RISING",
  },
  {
    teaser: "Serving looks… with a side of confusion.",
    fullRoast:
      "Bold choices, chaotic diplomacy. Half the fit is on a runway and the other half is still in the Uber. That clash could be genius if it looked intentional — right now it looks like two outfits merged in traffic. Edit hard. Make the weirdness look expensive.",
    dripScore: 55,
    styleTips: [
      "Choose a hero piece and make everything else support it.",
      "Match metal tones / bag hardware so details stop arguing.",
      "Try a cleaner base so the experimental bit actually pops.",
    ],
    vibeTag: "CHAOTIC NEUTRAL",
  },
];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function getMockRoast(description: string): RoastPayload {
  const idx = hashString(description.trim().toLowerCase() || "fit") % MOCK_ROASTS.length;
  const base = MOCK_ROASTS[idx];
  const nudge = hashString(description) % 11;
  const dripScore = Math.min(95, Math.max(12, base.dripScore + (nudge - 5)));

  return {
    ...base,
    dripScore,
    mock: true,
  };
}
