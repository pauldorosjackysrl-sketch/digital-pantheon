# Gate Intro Reference — 2026-03-27

**Source:** User-provided exact gate reference/spec in chat  
**Project:** `/data/repos/pantheon/apps/web`  
**Purpose:** Preserve the exact intended intro/gate concept so implementation does not drift.

---

## High-level intent

The intro should not be a vague mythic scene. It should be a **specific gate experience**:

1. Viewer stands before **one grand divine/heavenly gate**
2. Gate is monumental, gold/dark, mystical, cinematic
3. There is a click prompt
4. On click, the gate reacts and opens
5. Camera passes through the gate
6. After entering, we transition into the animated shader hero / Pantheon reveal

The gate is not just decoration — it is the threshold.

---

## Explicit user constraints

- It must feel like **these are the gates**
- It should be implemented much closer to the provided HTML/Three.js reference
- One gate / one threshold experience
- The post-entry state should lead naturally to the animated-shader-hero reference feeling
- Do not improvise a different gate concept if the exact reference can be adapted

---

## Visual structure from the exact reference

### Atmosphere
- dark near-black background (`#050508`, `#0a0a0e` family)
- gold / amber / divine yellow text and highlights
- theatrical fog and glow
- luminous heavenly portal/shader world behind the gate

### UI layer
- centered intro text:
  - title: `Gate of the Golden Realm`
  - subtitle: `Ascend to the Divine`
- bottom interaction prompt:
  - `Click to Open the Heavens`
- elegant uppercase spacing, ceremonial feeling

### Scene composition
- monumental staircase leading up toward the gate
- **single central gate** split into left/right leaves that form one threshold
- giant flanking columns
- ornate arch over the gate
- strong gold + dark metal/stone palette
- floating glowing rune details
- background portal plane/shader realm behind the gate
- particles + god rays + clouds

### Gate behavior
- gate is initially closed
- on click:
  - UI fades
  - gate begins opening
  - left and right leaves rotate open
  - slight translation adds weight
  - camera advances forward through the gate
  - transition brightness increases near the end
- after crossing threshold, hand off to hero reveal

---

## Implementation translation notes for Pantheon

This should be adapted into Pantheon's React/Next.js app using maintainable component structure, not pasted as a raw HTML page.

### Recommended component decomposition
- `components/ui/divine-gate-intro.tsx`
  - owns scene lifecycle and gate entry states
- `components/ui/shader-animation.tsx`
  - can remain a supporting shader building block when useful
- `components/ui/animated-shader-hero.tsx`
  - reveal scene after gate passage
- `app/page.tsx`
  - orchestrates `gate intro -> hero reveal -> app entry CTA`

### State sequence
Recommended simple state machine:
- `idle`
- `armed`
- `opening`
- `passing`
- `revealed`

### Important adaptation rule
Do **not** try to force the exact HTML page 1:1 if it makes the React app unmaintainable.
But the final experience should preserve the same:
- gate composition
- mood
- click-to-open interaction
- forward camera movement through threshold
- divine transition to the Pantheon hero

---

## Non-negotiable interpretation notes

- This is not “multiple abstract gates”
- This is not “generic SaaS hero with a gate theme”
- This is not “shader background plus random overlay”
- This is a **specific ceremonial gate-opening entry experience**

---

## Safe rollback point
If iterations drift too far, return to:
- git commit `c673adc`
- `Checkpoint: shader landing variant before gate pulse concept`

---

## Instruction to future implementers

If you are implementing this intro:
- start from the user’s exact gate reference
- preserve the central composition and opening motion
- then bridge into Pantheon’s animated shader hero after the threshold crossing
- reduce ornament if needed, but do not replace the core gate language with a different idea
