import SwiftUI

struct StringOverviewView: View {
    private let chain: [(String, String)] = [
        ("ζ regularization", "1+2+3+… = −1/12, checked four independent ways; Hurwitz ζ fixes the half-integer NS sector."),
        ("Virasoro algebra", "Oscillator commutators force a central term c·m(m²−1)/12, verified in exact rational arithmetic."),
        ("Critical dimension", "Level-2 null state, ghost cancellation and light-cone zero-point energy all demand c = D = 26 (bosonic) / 3D/2 = 15 ⇒ D = 10 (super)."),
        ("Ghost balance", "bc ghosts (λ=2) give −26, βγ ghosts (λ=3/2) give +11: matter plus ghosts cancels only at the critical dimension."),
        ("Spectrum", "Mass-shell α′M² = N−a, degeneracy p₂₄(N), graviton among massless states, Jacobi identity as SUSY fingerprint."),
        ("Veneziano amplitude", "A(s,t) from Euler's beta function: poles at integer α(s), residues of degree n, linear Regge trajectory."),
        ("Modular & anomalies", "Dedekind eta keeps one-loop amplitudes finite; SO(n) trace identity (n−32) and dim 496 select SO(32) / E₈×E₈."),
        ("Hyperdrive", "Alcubierre and Morris–Thorne geometries force ρ < 0; quantum inequalities push the bill past 10⁶² kg.")
    ]

    private let unverified: [(String, String)] = [
        ("No-ghost theorem in full generality (Goddard–Thorn)", "only levels 1–3 checked here"),
        ("Finiteness of the perturbative expansion at all genus", "argued, not proved"),
        ("Existence of the non-perturbative M-theory", "conjectural"),
        ("T-, S-, U-duality and AdS/CFT", "very well supported, unproved"),
        ("Central-charge formulas for the bc and βγ systems", "quoted (cross-checked by checks 03 and 04)"),
        ("Self-factorization of the Green–Schwarz polynomial", "quoted; both of its group conditions verified"),
        ("Compactification and phenomenology", "no derived prediction for our world")
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: LabSpacing.l) {
                statBand
                derivationChain
                threeQuestions
                notVerified
            }
            .padding(.horizontal, LabSpacing.m)
            .padding(.top, LabSpacing.s)
            .padding(.bottom, LabSpacing.xl)
        }
    }

    private var statBand: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: LabSpacing.s)], spacing: LabSpacing.s) {
            StatTile(label: "Checks passing", value: "89 / 89", note: "Full run takes 47 s", tone: .accent)
            StatTile(label: "Bosonic dimension", value: "D = 26", note: "three independent derivations")
            StatTile(label: "Superstring dimension", value: "D = 10", note: "c = 15 from level 3/2")
            StatTile(label: "dim SO(32)", value: "496", note: "= dim E₈×E₈, anomaly quota")
            StatTile(label: "Superstring c", value: "c = 15", note: "D bosons + D fermions")
        }
    }

    private var derivationChain: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "How it fits together", eyebrow: "derivation chain")
                Text("The entire critical dimension rests on one assumption. Everything past it is algebra.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                ForEach(chain.indices, id: \.self) { i in
                    HStack(alignment: .top, spacing: LabSpacing.s + 2) {
                        Text("\(i + 1)")
                            .font(LabFont.mono(11, weight: .bold))
                            .frame(width: 24, height: 24)
                            .background(Circle().fill(LabPalette.accent(ThemeStore.shared.effectiveDark).opacity(0.14)))
                            .foregroundStyle(LabPalette.accent(ThemeStore.shared.effectiveDark))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(chain[i].0)
                                .font(LabFont.ui(14, weight: .semibold))
                            Text(chain[i].1)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(.vertical, 2)
                }
            }
        }
    }

    private var threeQuestions: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "Is string theory mathematically correct?", eyebrow: "honesty")
                verdictRow(
                    verdict: .ok("Are the derivations correct?"),
                    body: "Yes. That is exactly the content of the 89 checks: no known error, three independent methods landing on the same answer."
                )
                verdictRow(
                    verdict: .warn("Is it a finished mathematical object?"),
                    body: "No. The perturbative series diverges like (2g)!, so it is only asymptotic; the non-perturbative definition, M-theory, is largely conjectural."
                )
                verdictRow(
                    verdict: .hot("Does it describe our universe?"),
                    body: "Open. No confirmed prediction, no test within reach, roughly 10⁵⁰⁰ candidate vacua. No calculation settles that."
                )
            }
        }
    }

    private func verdictRow(verdict: VerdictChip.Verdict, body: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            VerdictChip(verdict: verdict)
            Text(body)
                .font(.callout)
                .foregroundStyle(.secondary)
        }
    }

    private var notVerified: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: LabSpacing.s) {
                SectionHeader(title: "What is NOT verified", eyebrow: "boundaries")
                Text("So the boundary of what this repository claims is unambiguous.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                ForEach(unverified.indices, id: \.self) { i in
                    ReadoutRow(name: unverified[i].0, value: unverified[i].1)
                }
            }
        }
    }
}
