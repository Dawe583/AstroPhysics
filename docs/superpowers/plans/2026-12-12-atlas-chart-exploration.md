# Atlas II • Reading a signal

**Scope.** Build on the observatory release (6f0d2e0) without changing the model,
the study content or the account. Support a first-class link to each of the six
visualization workspaces. Design the two missing numerical readers first.

| Viz workspace | Before this pass | Design decision |
| --- | --- | --- |
| Orbit | Conic desk, presets, table | Retain its geometry and default route. |
| H–R | Named scatter plot and a sampled table | Keep the inverted temperature and logarithmic luminosity scales. A later point browser must handle coincident stars. |
| Light curve | Tooltip, no named plot, no table; every third flag drawn | Show all 300 points and every flagged sample. Make time, baseline and inferred depth distinct from model inputs. |
| Spectrum | Hover values, no table, theoretical wavelengths too close to label on phones | Link 240 samples, five line controls and a separate continuum peak. Distinguish the sampled wavelength from each line centre. |
| Cosmology | Labelled chart with a sampled table | Preserve the present units. A subsequent pass can compare the models at one redshift. |
| Studio | Preset-specific charts and data tables | Keep the preset-specific renderers. Homogenizing them would hide their different units and domains. |

## Interaction contract

1. Test direct links, tab traversal, URL preservation, touch, keyboard and exact model results before the change.
2. Keep numerical data in `src/lib/viz`. Render straight segments through the returned samples. Treat color as a secondary cue, not the only way to distinguish data.
3. Pair a named plot with a native keyboard/touch cursor, a visible readout,
   and an expandable table of every sample. Allow a jump to each detected dip or
   the sample closest to each spectral line. Never substitute a theoretical value for a recorded sample.
4. Use a single instrument surface per experiment. On small screens the plot
   precedes its controls; axis text, cursor values, line selection and reset
   remain available without horizontal page scrolling.
5. Check Czech, English, high contrast, dark/light themes, reduced motion and narrow touch screens in Chromium.
   Run the release build, unit/science tests and focused browser checks. Report evidence and any deferred work separately.
