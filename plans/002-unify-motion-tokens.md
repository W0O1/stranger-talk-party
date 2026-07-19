# 002 — Unify runtime and CSS motion tokens

- **Status**: TODO
- **Commit**: not-a-git-repository
- **Severity**: LOW
- **Category**: Cohesion and tokens
- **Estimated scope**: 2 files, about 25 lines

## Problem

The production UI uses the same easing numerically in CSS and JavaScript, but the JavaScript repeats the literal curve. Future tuning can silently make round arrival and CSS components feel unrelated.

```js
// scripts/phase-one.js:21 — current
{duration:260,easing:'cubic-bezier(.23,1,.32,1)'}
```

```css
/* styles/phase-one.css:1 — current */
--ease-out:cubic-bezier(.23,1,.32,1);
--ease-in-out:cubic-bezier(.77,0,.175,1);
```

## Target

Expose a small runtime motion map sourced from computed CSS tokens and use it for WAAPI calls:

```js
const motion = {
  easeOut: getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim(),
  duration: { press: 120, small: 200, round: 260 }
};
```

Keep the existing exact curves and durations. This plan changes organization, not visual timing.

## Repo conventions to follow

- CSS easing tokens already live on `:root` in `styles/phase-one.css:1`.
- Runtime motion is local vanilla JavaScript; no build step or dependency exists.

## Steps

1. Add explicit CSS duration tokens `--duration-press:120ms`, `--duration-small:200ms`, and `--duration-round:260ms` beside the easing tokens.
2. Replace repeated CSS duration literals only where they describe the same semantic category.
3. In `scripts/phase-one.js`, read `--ease-out` once and use it in `animateRoundArrival()` and countdown animation options.
4. Do not parse CSS duration tokens into JavaScript unless a robust helper with an explicit `ms` conversion is added.

## Boundaries

- Do not change visible durations or easing curves.
- Do not touch unused historical CSS files.
- Do not add an animation library.

## Verification

- **Mechanical**: run `node --check scripts/phase-one.js` and the browser journey.
- **Feel check**: compare round arrival and countdown before/after at 10% playback; timing must be visually identical.
- Emulate reduced motion and confirm both runtime animations remain suppressed.
- **Done when**: production WAAPI and CSS motion share one easing source without visual regression.
