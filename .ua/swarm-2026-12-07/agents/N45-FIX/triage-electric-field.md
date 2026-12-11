# N45-FIX - triage: `18-electric-field.spec.ts:58` pointer drag at 1440px

Verdict: **SPEC-BUG** (no app change). The spec computes `page.mouse` coordinates from
`map.boundingBox()` without first scrolling the map into the viewport. At 1440x1000 the
electric-field SVG sits far below the fold inside the modal panel, so every mouse event is
delivered to `<html>` and the drag handler never runs. Adding
`await map.scrollIntoViewIfNeeded();` before line 63 makes the full test pass unchanged
(pointer-drag intent kept).

## Environment

- Worktree `pwa-ipad` @ `48d6049` (+2 local docs commits), scratch copy at
  `/private/var/.../opencode/triage-electric` (read-only worktree, scratch-only edits).
- Scratch `webapp/playwright.config.ts` only: port 5301, baseURL `http://localhost:5301`,
  `launchOptions: { args: ["--single-process", "--no-zygote", "--no-sandbox", "--disable-gpu"] }`.
- Command: `nice -n19 npx playwright test e2e/18-electric-field.spec.ts -g "<title>" --workers=1 --reporter=list`.

## Reproduction (unmodified spec)

```
✘  1 [chromium] › e2e/18-electric-field.spec.ts:58:1 › electric field lab supports pointer drag and dynamic cancellation at 1440px (7.1s)

Error: expect(received).toBe(expected) // Object.is equality
Expected: "-0.2"
Received: "-0.7"
Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
  69 |   await page.mouse.move(end.x, end.y, { steps: 8 });
  70 |   await page.mouse.up();
> 71 |   await expect.poll(() => chargeX.inputValue()).toBe("-0.2");
```

The 390px sibling passes in the same scratch setup (`✓ 1 passed (3.7s)`).

## Evidence

### 1. The map is outside the viewport at 1440x1000

Instrumented scratch spec (same steps: `/studies` -> launch button focus+Enter -> dialog),
logging `map.boundingBox()`, `document.elementFromPoint` and document-level pointer events:

```
DBG BOX {"x":286.0030517578125,"y":1475.25390625,"width":502.2154541015625,"height":451.9814453125} viewport {"width":1440,"height":1000}
DBG START {"x":449.2230743408203,"y":1701.24462890625} END {"x":512.0000061035156,"y":1644.7469482421875}
DBG ELEMENT_AT_START null
DBG doc pointerdown target=HTML pointerId=1 button=0 x=449.22308349609375 y=1701.24462890625
DBG doc pointermove target=HTML pointerId=1 x=457.0701904296875 y=1694.182373046875
...
DBG doc pointerup target=HTML pointerId=1
DBG VALUE_AFTER_MOUSE -0.7
```

`elementFromPoint` returns `null` because the point is outside the viewport, and the
pointerdown target is `HTML` - the charge `<g>` never receives the event, so
`pointerDown`/`setPointerCapture`/`pointerMove` are never exercised.

Scroll state of the same page (dialog is a `DIV` modal, one map SVG in the document):

```
DBG DOM_INFO {"dialogTag":"DIV","svgCount":1,
  "chargeRect":{"x":437.7,"y":2126.8,"w":47.7,"h":60.7},
  "scrollables":[
    {"tag":"DIV","cls":"nm-modal-panel max-h-[min(88dvh,...","top":0,"height":1245,"client":878},
    {"tag":"HTML","cls":"dark","top":211,"height":4108,"client":1000}],
  "windowScrollY":211}
DBG BOX_BEFORE_SCROLL {"x":286.0655517578125,"y":1924.675537109375,"width":502.14752197265625,"height":451.920166015625}
```

(Box y varies 1475-2137 between runs because measurements are taken at different moments of
the modal open animation; every measurement is far below the 1000px viewport height.)

### 2. Scrolling the map into view fixes the drag

```
DBG BOX_AFTER_SCROLL {"x":258,"y":487.03125,"width":502.21875,"height":451.984375} viewport {"width":1440,"height":1000}
DBG ELEMENT_AT_START {"tag":"circle","parent":"g","label":"Náboj 1, kladný +1 μC, x -0.7 m, y 0.0 m. Šipkami ho přesuň po 0,1 m."}
DBG VALUE_AFTER_SCROLLED_MOUSE -0.2
DBG X_LABEL kladný náboj 1, x = -0.2 m
```

The start point hits the charge's transparent `r=19` hit circle even with the spec's
`modelPoint` ignoring the SVG `PADDING=28` (≈10px offset at this size), and the range input
snaps the resulting `-0.2326` model x to step `-0.2`.

### 3. Full test passes with the one-line spec fix

`e2e/zz-fixed.spec.ts` = the original spec with only the scroll line added:

```
✓  1 [chromium] › e2e/zz-fixed.spec.ts:58:1 › electric field lab supports pointer drag and dynamic cancellation at 1440px (4.3s)
1 passed (5.6s)
```

All later assertions (cancellation, dipól, layout overflow) pass too.

## Hypotheses

| # | Hypothesis | Result |
|---|------------|--------|
| a | Mouse point misses the draggable `<g>` | **Confirmed, but only because of (d)**: `elementFromPoint(start)` is `null` while off-screen; after scrolling it is the charge `circle` inside `g[role=button]`. The PADDING mismatch (~10px) is within the 19px hit radius. |
| b | React pointer events from `page.mouse` don't reach the handler | Ruled out: document-level capture shows pointerdown/move/up fired; they targeted `HTML` only because of the off-screen coordinates. After scrolling, the handler drags the charge. |
| c | `setPointerCapture` throws for synthetic mouse events | Ruled out: no `SPC FAIL` logged (in the failing run the handler was never reached); with the map in view the whole drag works, so capture on the `svg` is fine. |
| d | SVG outside viewport at 1440x1000 | **Root cause.** Box y≈1475-2137 vs viewport height 1000; `page.mouse` does not scroll. |
| e | Reduced-motion/animation timing | Ruled out as cause of the failure (test does not use reduced motion; failure is geometric). Animation timing only explains the jitter of measured y between runs. |

## Proposed spec fix (no patch file - spec is at fault)

`webapp/e2e/18-electric-field.spec.ts`, insert one line before line 63:

```diff
--- a/webapp/e2e/18-electric-field.spec.ts
+++ b/webapp/e2e/18-electric-field.spec.ts
@@ -60,6 +60,7 @@ test("electric field lab supports pointer drag and dynamic cancellation at 1440px
   const { dialog } = await openFieldLab(page);
   const chargeX = dialog.getByRole("slider", { name: "Poloha kladný náboj 1, osa x v metrech" });
   const map = dialog.locator("svg[aria-labelledby='field-map-title field-map-description']");
+  await map.scrollIntoViewIfNeeded();
   const box = await map.boundingBox();
   expect(box).not.toBeNull();
   const start = modelPoint(box!, -0.7, 0);
```

`scrollIntoViewIfNeeded` also waits for the element to be stable, which removes the
animation-timing jitter. Do not replace it with `chargeMarker.focus()`: in a 1440px run with
focus first, the box was still at y=2137 and `VALUE_AFTER_FOCUS_MOUSE` stayed `-0.7`; focus is
not a reliable scroll here. The keyboard/mouse intent of the test is unchanged - it still
drags the charge with `page.mouse` and asserts the exact resulting slider value.

## Why the 390px sibling passes

In an instrumented run of the 390px test sequence (reduced motion, focus, ArrowRight), the
map happens to be inside the 390x844 viewport at measurement time:

```
DBG 390 BOX {"x":50,"y":508.28125,"width":290,"height":261} START {"x":151.5,"y":638.78125}
DBG 390 ELEMENT_AT_START {"tag":"circle","parent":"g"}
DBG 390 VALUE_AFTER_TOUCH -0.2
```

Same code path, same handler; only the scroll geometry differs. This test is latently fragile
for the same reason (it relies on the dialog's scroll position), but it is not the failing one
and needs no change for this triage.

## Non-blocking observation

At 1440 the modal opens with the lab below the fold (user must scroll after clicking
"Otevřít laboratoř elektrického pole"). That is a UX question, not evidenced as a bug, and is
outside this test's pointer-drag intent.

## Artifacts

- No `electric-field.patch.diff`: no app bug found.
- Scratch debug specs were deleted after the runs; the worktree was not modified.
