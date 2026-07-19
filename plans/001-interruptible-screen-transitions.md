# 001 — Make screen transitions interruptible

- **Status**: TODO
- **Commit**: not-a-git-repository
- **Severity**: HIGH
- **Category**: Interruptibility / purpose and frequency
- **Estimated scope**: 2 files, about 45 lines

## Problem

Screen navigation currently waits for a fixed timeout and uses keyframes. Rapid navigation cannot retarget the in-flight transition and always pays an artificial 220ms delay.

```js
// scripts/phase-one.js:12 — current
async function showView(name){const from=$(`[data-view="${state.view}"]`),to=$(`[data-view="${name}"]`);if(!to||from===to)return;from?.classList.add('is-leaving');await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion:reduce)').matches?10:220));from?.classList.remove('is-active','is-leaving');to.classList.add('is-active','is-entering');setTimeout(()=>to.classList.remove('is-entering'),450);state.view=name;document.body.dataset.screen=name;await audioDirector.setScene(name);to.querySelector('button,[tabindex="0"],input')?.focus({preventScroll:true});}
```

```css
/* styles/phase-one.css:3 — current */
.screen.is-entering{animation:screen-in 420ms var(--ease-out)}
.screen.is-leaving{display:block;animation:screen-out 240ms ease forwards}
```

## Target

Use Web Animations API animations stored per screen. Cancel existing animations before starting a new one, animate only `opacity` and `transform`, and finish navigation from the animation promise rather than a timer.

- Enter: 240ms, `cubic-bezier(.23,1,.32,1)`, opacity `0→1`, transform `translateY(6px)→0`.
- Exit: 160ms, same curve, opacity `1→0`, transform `0→translateY(-3px)`.
- Reduced motion: no transform; 140ms opacity crossfade.
- A second navigation request cancels the current animations and starts from the current presentation state.

## Repo conventions to follow

- Reuse `--ease-out: cubic-bezier(.23,1,.32,1)` from `styles/phase-one.css:1`.
- Follow the cancellation pattern in `animateRoundArrival()` at `scripts/phase-one.js:21`.

## Steps

1. Remove `.is-entering`, `.is-leaving`, `screen-in`, and `screen-out` animation declarations from `styles/phase-one.css`.
2. Add a small `animateScreen(element, keyframes, options)` helper in `scripts/phase-one.js` that cancels `element.getAnimations()` and returns `animation.finished.catch(() => {})`.
3. Rewrite `showView()` so the exit animation promise controls when the old screen is hidden; do not use `setTimeout`.
4. Branch on `prefers-reduced-motion` and omit all translate transforms in that branch.
5. Keep focus movement after the destination is visibly active.

## Boundaries

- Do not change page structure, navigation order, audio scene selection, or focus targets.
- Do not add GSAP for this two-state transition.
- Do not animate layout properties or filters.

## Verification

- **Mechanical**: run `node --check scripts/phase-one.js` and `node scripts/test_phase_one.cjs`; both must pass.
- **Feel check**: click forward/back rapidly on Rules and confirm no old screen flashes back and no click waits before responding.
- In DevTools Animations at 10%, confirm exit and enter follow the same vertical path.
- Emulate reduced motion and confirm only opacity changes.
- **Done when**: rapid reversal starts from the live onscreen state and no timer controls navigation completion.
