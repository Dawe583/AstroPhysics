import Foundation

enum FormulaCatalog {
    static let groups: [FormulaGroup] = {
        func tagged(_ name: String, _ items: [FormulaItem]) -> [FormulaItem] {
            items.map { item in
                var copy = item
                copy.group = name
                return copy
            }
        }
        return [
            FormulaGroup(name: "Quantization", items: tagged("Quantization", quantization)),
            FormulaGroup(name: "Critical Dimension", items: tagged("Critical Dimension", criticalDimension)),
            FormulaGroup(name: "Spectrum", items: tagged("Spectrum", spectrum)),
            FormulaGroup(name: "Amplitudes", items: tagged("Amplitudes", amplitudes)),
            FormulaGroup(name: "Anomalies and Groups", items: tagged("Anomalies and Groups", anomalies)),
            FormulaGroup(name: "Hyperdrive", items: tagged("Hyperdrive", hyperdrive))
        ]
    }()

    static var allItems: [FormulaItem] { groups.flatMap(\.items) }

    static func item(id: String) -> FormulaItem? {
        allItems.first { $0.id == id }
    }

    private static func card(
        _ id: String, _ title: String, _ status: FormulaStatus, _ eq: String,
        note: String? = nil, en: String? = nil, cs: String? = nil,
        steps: [(String?, String?)] = [], meta: String? = nil
    ) -> FormulaItem {
        FormulaItem(
            id: id, group: "", title: title, status: status,
            equation: eq, note: note, plainEN: en, plainCS: cs,
            steps: steps.map { DerivationStep(note: $0.0, equation: $0.1) },
            meta: meta
        )
    }

    private static let quantization: [FormulaItem] = [
        card(
            "NG", "Nambu–Goto action", .quoted,
            #"S = -T \int d^2\sigma\, \sqrt{-\det\!\big(\partial_a X^\mu \partial_b X_\mu\big)}"#,
            note: "The area the string sweeps out in spacetime, straight from the relativistic point-particle action generalized to a 2-dimensional worldsheet. The square root of a determinant makes canonical quantization intractable, which is exactly why one moves to the classically equivalent Polyakov form.",
            en: "Picture the string sweeping through spacetime and painting a two-dimensional sheet, like a soap film stretched between two rings. This formula says nature prefers the smallest such sheet, one elegant principle from which the entire motion of the string follows. Annoyingly, the mathematics of that square root resists the tools of quantum mechanics, which is why physicists soon switch to an equivalent rewriting (next card).",
            cs: "Představte si, že struna prolétá prostoremčasem a maluje dvourozměrnou plachtu, podobně jako mýdlová blána napnutá mezi dvěma obručemi. Tento vzorec říká, že příroda dává přednost nejmenší možné ploše, jeden elegantní princip, z něhož plyne celý pohyb struny. Bohužel matematika té odmocniny odolává nástrojům kvantové mechaniky, a proto fyzici brzy přecházejí na ekvivalentní přepis (další karta).",
            meta: "string tension T = 1/(2πα′)"
        ),
        card(
            "POL", "Polyakov action", .quoted,
            #"S = -\frac{1}{4\pi\alpha'} \int d^2\sigma\, \sqrt{-g}\, g^{ab}\, \partial_a X^\mu \partial_b X^\nu \eta_{\mu\nu}"#,
            note: "Classically equivalent to Nambu–Goto but quadratic in X, hence quantizable by ordinary means. The price is an independent worldsheet metric g_{ab}, which carries two local symmetries: reparametrization invariance and Weyl (local scale) invariance. It is precisely the Weyl symmetry that turns out to be anomalous at the quantum level, and fixing that anomaly is what pins down the spacetime dimension.",
            en: "Same physics as the previous card, but dressed in a form quantum mechanics can handle, at the cost of an auxiliary 'scaffold': an extra field describing the geometry of the surface. The scaffold brings symmetries along with it, and one of them (freely stretching the surface without changing physics) turns out to break down in the quantum theory. Repairing that breakdown is precisely what forces a definite number of spacetime dimensions, the plot of the whole app.",
            cs: "Stejná fyzika jako na předchozí kartě, ale oblečená do podoby, kterou kvantová mechanika zvládne, za cenu pomocného „lešení“: dalšího pole popisujícího geometrii povrchu. Lešení přináší s sebou symetrie a jedna z nich (volné protahování povrchu beze změny fyziky) se v kvantové teorii ukáže jako narušená. Spravit toto narušení je právě to, co vynutí určitý počet dimenzí prostoročasu, děj celé aplikace.",
            meta: "Weyl invariance ⇒ critical dimension"
        ),
        card(
            "OSC", "Oscillator algebra", .derived,
            #"\left[\alpha^\mu_m,\,\alpha^\nu_n\right] = m\, \eta^{\mu\nu}\, \delta_{m+n,0}"#,
            note: "The single algebraic input for the entire critical-dimension derivation. Mode operators αᵐ_n for n>0 are annihilation operators, n<0 are creation operators; everything downstream, the Virasoro algebra, the central charge, the intercept, D = 26, is squeezed out of this one commutator.",
            en: "Strip away the geometry and a vibrating string is secretly an infinite choir of quantum oscillators, imagine endlessly many guitar strings, one per overtone. This compact formula is their rulebook: it links creating one ripple with annihilating another. Everything downstream in this app, the Virasoro algebra, the central charge, D = 26, is squeezed out of this single line.",
            cs: "Odhlédneme-li od geometrie, je vibrující struna ve skrytosti nekonečným sborem kvantových oscilátorů, představte si donekonečna mnoho kytarových strun, každou pro jeden alikvotní tón. Tento úsporný vzorec je jejich notací: spojuje vytvoření jednoho vlnění se zrušením jiného. Vše, co následuje, Virasorova algebra, centrální náboj, D = 26, se vymačká z tohoto jediného řádku.",
            meta: "stringcheck/fock.py · apply_alpha"
        ),
        card(
            "LM", "Virasoro generators", .derived,
            #"L_m = \frac{1}{2} \sum_{n \in \mathbb{Z}} :\!\alpha_{m-n} \cdot \alpha_n\!:"#,
            note: "Fourier modes of the worldsheet stress tensor, built from bilinears in the oscillators. The colons denote normal ordering (annihilators moved to the right); this is the only place a quantum ordering ambiguity can appear, and it is exactly the source of the central-charge anomaly below.",
            en: "These are the 'energy per frequency band' dials of the string, assembled by pairing the oscillators two at a time, like summing products of loudnesses across a choir. They matter because the physical-state conditions are phrased through them, and because assembling them involves an ordering choice (which factor goes left, which right) that quietly plants the seed of the central-charge anomaly.",
            cs: "Tohle jsou páčky „energie v daném frekvenčním pásmu“ struny, sestavené párováním oscilátorů po dvou, jako bychom sčítali součiny hlasitostí napříč sborem. Jsou důležité, protože skrze ně se formulují podmínky fyzikálních stavů, a protože jejich skládání vyžaduje volbu pořadí (který činitel vlevo, který vpravo), v níž tiše klíčí semínko anomálie zvané centrální náboj.",
            meta: "stringcheck/fock.py · apply_L"
        ),
        card(
            "VIR", "Virasoro algebra with central charge", .derived,
            #"\left[L_m,\,L_n\right] = (m-n)\, L_{m+n} + \frac{c}{12}\, m(m^2-1)\, \delta_{m+n,0}, \qquad c = D"#,
            note: "The pivotal result of this group. Classically there is no central term at all, it is generated purely quantum-mechanically by the normal-ordering ambiguity in L_m. The repository verifies it in exact rational arithmetic, mode by mode, for D = 1, 2, 3 across 2940 individual commutator identities.",
            en: "Ask how the energy dials interact and classical math predicts a tidy reshuffling rule. Quantum mechanics, however, leaves a small numerical residue behind, the celebrated 'central charge'. It is a pure quantum effect, like a faint electronic hum audible only once you power the device on; and taming this residue is ultimately what selects 26 dimensions.",
            cs: "Zeptáte-li se, jak tyto energetické páčky vzájemně reagují, klasická matematika předpoví úhledné pravidlo přesouvání. Kvantová mechanika však za sebou zanechá drobný číselný zbytek, slavný „centrální náboj“. Jde o čistě kvantový efekt, podobný slabému hučení elektroniky, které slyšíte, až přístroj zapnete; a zkrotit tento zbytek znamená nakonec vybrat 26 dimenzí.",
            steps: [
                ("Apply L_m to a basis state of the oscillator Fock space, exactly, with no series expansion.",
                 #"\alpha_n^\mu\, \alpha_{-n}^\nu \left|0\right\rangle = n\, \delta^{\mu\nu} \left|0\right\rangle"#),
                ("Subtracting the two orderings leaves, besides the expected reshuffling term, a c-number proportional to m³ − m.",
                 #"\left[L_m,\,L_n\right] - (m-n)\, L_{m+n} = \frac{D}{12}\big(m^3-m\big)\, \delta_{m+n,0}"#),
                ("Falsification check: replacing the coefficient by D+1 makes the identity fail on the same basis states, confirming the check has real discriminating power, not just cosmetic agreement.", "")
            ],
            meta: "checks/check_02_virasoro_c.py · 2940 identities, D = 1, 2, 3"
        ),
        card(
            "ZETA", "ζ-function regularization: 1+2+3+… = −1/12", .derived,
            #"\zeta(-1) = -\frac{1}{12}"#,
            note: "The single most suspicious-looking step in the whole theory. The repository checks it four independent ways, if this were an arbitrary choice of convention, the four routes would not agree with each other.",
            en: "Add up 1 + 2 + 3 + … forever and you expect infinity, yet quantum mechanics needs a finite number here, and the uniquely consistent assignment is −1/12. It sounds like a parlor trick but is nothing of the sort: four independent routes land on the same value, checked in this repository. Physicists use this number to weigh the energy of the string's unavoidable background jitter, and it feeds directly into the dimension-counting story.",
            cs: "Sečtete-li 1 + 2 + 3 + … donekonečna, čekáte nekonečno, kvantová mechanika však v tomto místě potřebuje konečné číslo a jedinečným konzistentním přiřazením je −1/12. Zní to jako salonní trik, ale není: čtyři nezávislé cesty vedou ke stejné hodnotě a repozitář je všechny prověřuje. Fyzici toto číslo používají k zvážení energie nevyléčitelného chvění na pozadí struny, a rovnou vstupuje i do příběhu o počtu dimenzí.",
            steps: [
                ("Riemann's functional equation, evaluated at s = −1:",
                 #"\zeta(s) = 2^s \pi^{s-1} \sin\!\left(\frac{\pi s}{2}\right) \Gamma(1-s)\, \zeta(1-s)"#),
                ("Abel summation of the Dirichlet eta series: η(−1) = 1−2+3−4+… = 1/4 (Abel), and η(s) = (1−2^{1−s})ζ(s):",
                 #"\zeta(-1) = \frac{\eta(-1)}{1-2^{2}} = \frac{1/4}{-3} = -\frac{1}{12}"#),
                ("Physical regularization via an exponential mode cutoff. The 1/ε² piece is a local (cutoff-dependent) counterterm; the finite part left behind is −1/12, independent of the regularization scheme:",
                 #"\sum_{n \ge 1} n\, e^{-\epsilon n} = \frac{1}{\epsilon^2} - \frac{1}{12} + \frac{\epsilon^2}{240} + O(\epsilon^4)"#)
            ],
            meta: "checks/check_01_zeta.py · checks A–D"
        ),
        card(
            "HUR", "Hurwitz ζ for half-integer moding", .derived,
            #"\zeta(-1,\tfrac{1}{2}) = \frac{1}{24}"#,
            note: "TRAP: the naive term-by-term split Σ(n−½) = ζ(−1) − ½ζ(0) gives 1/6, which is wrong. A regularized divergent sum cannot be split apart and regularized piecewise; the Hurwitz zeta function ζ(s,q) = Σ(n+q)^{−s} is the correct, self-consistent regularization for the shifted (half-integer, Neveu–Schwarz) sum, and the repository tests the naive answer against it explicitly to make sure the trap is caught.",
            en: "Fermions vibrate in half-steps (½, 3/2, 5/2 …), so the same kind of infinite sum is needed, only shifted. The trap: breaking the sum into two familiar pieces yields a plausible-looking but wrong answer (1/6 instead of 1/24). Regularized infinities refuse to split politely; the Hurwitz function handles the shift correctly, and the repository deliberately walks the wrong path too, so the trap is caught, not hidden.",
            cs: "Fermiony vibrují v půlkrocích (½, 3/2, 5/2 …), takže je zapotřebí tentýž druh nekonečného součtu, jen posunutého. Past: rozbitím součtu na dva známé kusy dostaneme věrohodně vypadající, ale špatný výsledek (1/6 místo 1/24). Regulovaná nekonečna se odmítají dělit zdvořile; Hurwitzova funkce posun zvládne správně a repozitář záměrně projde i chybnou cestou, aby past odhalil, nikoli utajil.",
            steps: [
                ("Correct value (half-integer modes 1/2, 3/2, 5/2, …):",
                 #"\zeta(-1,\tfrac12) = \frac{1}{24}"#),
                ("Naive (wrong) linear splitting, kept only to show it disagrees:",
                 #"\zeta(-1) - \tfrac{1}{2}\zeta(0) = \frac{1}{6} \;\neq\; \frac{1}{24}"#)
            ],
            meta: "checks/check_01_zeta.py · checks E, F"
        ),
        card(
            "E0", "Zero-point energies", .derived,
            #"E_0^{\text{boson}} = \tfrac{1}{2}\,\zeta(-1,1) = -\frac{1}{24}, \qquad E_0^{\text{NS}} = -\tfrac{1}{2}\,\zeta(-1,\tfrac{1}{2}) = -\frac{1}{48}"#,
            note: "Summing the zero-point energy ½ħω over every transverse oscillator mode, regularized by the ζ-function values above, produces the normal-ordering intercept a in L_0. It is exactly this number that will force the spacetime dimension once Lorentz invariance is imposed in the light-cone gauge.",
            en: "Even a perfectly still quantum string cannot hold still, Heisenberg's uncertainty principle forbids it, so the string carries an irreducible background jitter. This card totals that jitter's energy for the bosonic and the fermionic cases. The tiny results become the constant 'a' that started the whole critical-dimension hunt: the seed from which the demand for 26 (or 10) dimensions grows.",
            cs: "I dokonale nehybná kvantová struna zůstat nehybná nemůže, Heisenbergův princip nejistoty to zakazuje, a tak struna nosí nevyléčitelné chvění na pozadí. Tato karta sečte energii tohoto chvění zvlášť pro bosonický a fermionický případ. Drobné výsledky se stanou konstantou „a“, jež odstartovala celé pátrání po kritické dimenzi: semínkem, z něhož vyrůstá požadavek 26 (respektive 10) dimenzí.",
            steps: [
                ("Bosonic string, D−2 transverse directions, integer moding:",
                 #"a_{\text{bos}} = -(D-2)\, E_0^{\text{boson}} = \frac{D-2}{24}"#),
                ("Superstring: transverse bosons plus NS-sector fermions, half-integer moding:",
                 #"a_{\text{NS}} = -(D-2)\big(E_0^{\text{boson}} + E_0^{\text{NS}}\big) = \frac{D-2}{16}"#)
            ],
            meta: "checks/check_06_spectrum.py"
        )
    ]

    private static let criticalDimension: [FormulaItem] = [
        card(
            "PHYS", "Physical-state condition", .derived,
            #"(L_0 - a)\,|\psi\rangle = 0, \qquad L_m\,|\psi\rangle = 0 \quad (m>0)"#,
            note: "The gauge conditions of old covariant quantization. The constant a comes from the normal-ordering ambiguity in L₀ and is, at this point, completely undetermined, pinning it down is the entire content of what follows.",
            en: "Some states you can build on paper look legitimate but describe no real particle, they are artifacts of the bookkeeping. This pair of conditions is the sieve that catches the impostors, letting through only states that truly behave like particles traveling through spacetime. One mystery remains: the conditions contain a free constant 'a' whose value is unknown, and hunting it down decides how many dimensions the universe must have.",
            cs: "Některé stavy, které na papíře sestrojíte, vypadají legitimně, ale nepopisují žádnou reálnou částici, jsou artefakty účetnictví. Tato dvojice podmínek je síto, které podvodníky zachytí a pustí dál jen stavy, které se doopravdy chovají jako částice letící prostoremčasem. Jedna hádanka zůstává: podmínky obsahují volnou konstantu „a“, jejíž hodnota není známa, a její dopadení rozhodne, kolik dimenzí musí vesmír mít.",
            meta: "stringcheck/virasoro.py"
        ),
        card(
            "LVL1", "Level 1 fixes the intercept a = 1", .derived,
            #"L_1 L_{-1}\,|\chi\rangle = 2h\,|\chi\rangle \;\Rightarrow\; h = 0 \;\Rightarrow\; a = 1"#,
            note: "The descendant L₋₁|χ⟩ is spurious, orthogonal to every physical state by construction. For it to also be physical (and so not leave a stray negative-norm state behind), L₁ must annihilate it. Since the weight of a level-1 spurious state is h_χ = a − 1, this forces a = 1.",
            en: "Like tuning an instrument by ear, the theory reveals its preferences one level at a time. At the first excited level, requiring that no ghostly negative-norm state sneak through forces the unknown constant to equal exactly 1. First clue collected, and the number 26 is already one step closer.",
            cs: "Tak jako hudebník laďí nástroj podle sluchu, odhaluje teorie své preference hladinu po hladině. Na první excitované hladině požadavek, aby skrz síto neproklouzl žádný přízračný stav se zápornou normou, nutí neznámou konstantu k hodnotě přesně 1. První stopa v kapse, a číslo 26 je už o krok blíž.",
            meta: "checks/check_03_critdim_bosonic.py"
        ),
        card(
            "LVL2", "Level 2 fixes c = 26 ⇒ D = 26", .derived,
            #"|\psi\rangle = \left(L_{-2} + \tfrac{3}{2}L_{-1}^2\right)|\chi\rangle, \qquad h_\chi = -1"#,
            note: "The single most important computation in the whole repository. Two gauge conditions constrain two coefficients of a general level-2 state; a non-trivial solution, one that is simultaneously spurious and physical, exists exactly when the resulting 2×2 linear system is singular, and its determinant turns out to equal 26 − c.",
            en: "Here is where the legendary 26 enters. At the second excitation level the theory poses a yes/no question: does one particularly troublesome state cancel away perfectly? The answer flips to yes exactly when the central charge reaches 26, meaning 26 spacetime dimensions. Change the dimension count and the machinery jams; it is a bit like a lock engineered to accept one key only.",
            cs: "Právě tady vstupuje do hry legendární 26. Na druhé excitované hladině pokládá teorie otázku ano/ne: vyruší se jeden obzvlášť záludný stav dokonale? Odpověď se překlopí na ano přesně tehdy, když centrální náboj dosáhne 26, tedy 26 dimenzí prostoročasu. Změníte-li počet dimenzí, mašinérie se zasekne; je to trochu jako zámek vyrobený pro jediný klíč.",
            steps: [
                ("General level-2 state built over the highest weight h = a − 2 = −1:",
                 #"|\psi\rangle = \left(x\,L_{-1}^2 + y\,L_{-2}\right)|\chi\rangle"#),
                ("Condition L₁|ψ⟩ = 0 (coefficient of L₋₁|χ⟩):",
                 #"-2x + 3y = 0"#),
                ("Condition L₂|ψ⟩ = 0 (coefficient of |χ⟩), this is where the central charge enters:",
                 #"\frac{c}{2}\,y - 6x - 4y = 0"#),
                ("A non-trivial solution exists exactly when the determinant of the system vanishes:",
                 #"\begin{pmatrix} -2 & 3 \\ -6 & \frac{c}{2}-4 \end{pmatrix}\!\begin{pmatrix} x \\ y \end{pmatrix} = 0, \qquad \det = 26 - c = 0 \;\Rightarrow\; c = 26"#),
                ("And since the oscillator algebra fixes c = D (Quantization group):",
                 #"D = 26"#)
            ],
            meta: "checks/check_03_critdim_bosonic.py"
        ),
        card(
            "GRAM", "Gram matrix at level 2", .derived,
            #"M_2 = \begin{pmatrix} 4h+\dfrac{c}{2} & 6h \\[5pt] 6h & 4h(2h+1) \end{pmatrix}"#,
            note: "At c = 26 and h = −1 this matrix is singular, and the vector (1, 3/2) lies exactly in its kernel: the candidate state L₋₂|χ⟩ + (3/2)L₋₁²|χ⟩ has zero norm, precisely the null state found on the LVL2 card. For c = 24, 25, 27, 28 the determinant does not vanish.",
            en: "This table records how strongly pairs of candidate states overlap, think of ripples on a pond reinforcing or erasing each other. At exactly c = 26 one special combination of ripples cancels to nothing: the unphysical state deletes itself, automatically. At any other value of c the deletion misfires, which is yet another lens on why 26 is special.",
            cs: "Tabulka zaznamenává, jak silně se páry kandidátských stavů překrývají, představte si vlnky na hladině, které se posilují nebo navzájem smývají. Přesně při c = 26 se jedna zvláštní kombinace vln vyruší do prázdna: nefyzikální stav smaže sám sebe, automaticky. Při jakékoli jiné hodnotě c mazání selže, a to je další optika, skrze niž vidíme, čím je 26 výjimečné.",
            steps: [
                (nil,
                 #"M_2\Big|_{c=26,\,h=-1} = \begin{pmatrix} 9 & -6 \\ -6 & 4 \end{pmatrix}, \qquad \begin{pmatrix} 9 & -6 \\ -6 & 4 \end{pmatrix}\!\begin{pmatrix} 1 \\ \tfrac{3}{2} \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix}"#)
            ],
            meta: "stringcheck/virasoro.py · gram()"
        ),
        card(
            "KAC", "Kac determinant (level 2)", .derived,
            #"\det M_2 = 32\,h\,(h-h_{1,2})(h-h_{2,1}), \qquad h_{1,2},\,h_{2,1} = \frac{5 - c \pm \sqrt{(c-1)(c-25)}}{16}"#,
            note: "Cross-check on the engine: the Gram matrix built directly from the commutation relations agrees exactly with this closed-form Kac formula for the reducible Verma module. If the oscillator algebra above had a bug, this identity would not hold.",
            en: "An independent audit of the previous card. Mathematics possesses a famous closed-form prediction (Kac's formula) for exactly such overlap tables; computing the table from scratch here reproduces it perfectly. When two entirely different routes lead to the same address, you begin to trust the doorbell.",
            cs: "Nezávislá revize předchozí karty. Matematika vlastní slavný vzorec v uzavřené podobě (Kacův vzorec) přesně pro takové tabulky překryvů; kdo tabulku spočítá tady od nuly, reprodukuje ho dokonale. Když dvě zcela odlišné cesty vedou ke stejné adrese, začnete věřit domovnímu zvonku.",
            steps: [
                ("The same level-2 Gram matrix, in the basis (L₋₂|χ⟩, L₋₁²|χ⟩):",
                 #"M_2 = \begin{pmatrix} 4h+\dfrac{c}{2} & 6h \\[5pt] 6h & 4h(2h+1) \end{pmatrix}"#),
                ("Its determinant, expanded and refactored, matches the Kac formula exactly:",
                 #"\det M_2 = 32\,h\left(h-h_{1,2}\right)\left(h-h_{2,1}\right)"#)
            ],
            meta: "checks/check_03_critdim_bosonic.py"
        ),
        card(
            "LVL3", "Level 3 brings no new condition", .derived,
            #"\det{}_3 = -12\,(c - 28)"#,
            note: "A telling detail: the level-3 determinant vanishes only at c = 28, not at c = 26. So at c = 26 there is no further spurious-and-physical state waiting at level 3, level 2 is the last condition the Verma module imposes. This is not a contradiction; it is consistency.",
            en: "A natural worry: maybe deeper levels keep adding fresh demands and the beautiful answer crumbles at level 3. It does not, near c = 26 the level-3 condition simply never fires, so nothing new is imposed. The theory double-checks itself and shrugs: everything was already settled. Consistency confirmed, no fanfare needed.",
            cs: "Oprávněná starost: co kdyby hlubší hladiny přidávaly další požadavky a nádherná odpověď by se na třetí hladině rozpadla? Nerozpadne, poblíž c = 26 se podmínka třetí hladiny prostě vůbec neaktivuje, takže nic nového se neukládá. Teorie si udělá druhou kontrolu a pokrčí rameny: vše bylo už vyřízeno. Konzistence potvrzena, fanfáry nejsou třeba.",
            meta: "checks/check_03_critdim_bosonic.py"
        ),
        card(
            "GH", "Ghost central charges", .cross,
            #"c_{bc}(\lambda) = -2\left(6\lambda^2-6\lambda+1\right), \qquad c_{\beta\gamma}(\lambda) = +2\left(6\lambda^2-6\lambda+1\right)"#,
            note: "Reparametrization ghosts have λ = 2, superconformal ghosts λ = 3/2. The formula itself is quoted here rather than derived, but it is calibrated against an independently known case: λ = 1/2 gives c = 1, the central charge of a single complex free fermion.",
            en: "Rewriting the string in quantizable form requires helper fields nicknamed 'ghosts', and every contributor, matter, ghosts, carries its own dose of quantum misbehavior measured by a central charge. The miracle: matter's dose plus the ghosts' dose cancels exactly to zero, but only in specific dimensions (26 bosonic, 10 for the superstring). Like two debts that annihilate only at precise amounts.",
            cs: "Přepsání struny do kvantovatelné podoby vyžaduje pomocná pole přezdívaná „přízraky“; každý účastník, hmota i přízraky, nosí vlastní dávku kvantové neplechy, měřenou centrálním nábojem. Zázrak spočívá v tom, že dávka hmoty a dávka přízraků se vyruší přesně na nulu, jenže jen v určitých dimenzích (26 bosonicky, 10 pro superstrunu). Podobá se to dvěma dluhům, které se zruší jen při přesných částkách.",
            steps: [
                ("Bosonic string: matter plus ghosts must cancel the conformal anomaly.",
                 #"D\cdot 1 + c_{bc}(2) = D - 26 = 0 \;\Rightarrow\; D = 26"#),
                ("Superstring: D bosons + D Majorana fermions + both ghost systems.",
                 #"D + \frac{D}{2} - 26 + 11 = \frac{3D}{2} - 15 = 0 \;\Rightarrow\; D = 10"#)
            ],
            meta: "checks/check_05_ghosts.py"
        ),
        card(
            "SVIR", "N = 1 super-Virasoro algebra (NS)", .derived,
            #"\left[L_m,\,G_r\right] = \left(\frac{m}{2}-r\right)G_{m+r}, \qquad \left\{G_r,\,G_s\right\} = 2L_{r+s} + \frac{c}{3}\left(r^2-\tfrac14\right)\delta_{r+s,0}"#,
            note: "Fermions added to the worldsheet. Indices r, s are half-integer (Neveu–Schwarz sector). The repository verifies 280 graded Jacobi identities of this algebra symbolically, on basis states up to level 2.",
            en: "This is the grammar book for fermions living on the string, the family of matter particles that includes the electron. Teaching the string their rules upgrades it into a superstring and sets up the D = 10 story. The repository trusts nothing on faith: it verifies hundreds of these grammar rules symbolically, one by one.",
            cs: "Tohle je mluvnice pro fermiony žijící na struně, rodinu hmotných částic, kam patří i elektron. Naučit strunu jejich pravidlům znamená povýšit ji na superstrunu a připravit půdu pro příběh D = 10. Repozitář nevěří nic na slovo: stovky těchto gramatických pravidel ověřuje symbolicky, jedno po druhém.",
            meta: "stringcheck/supervirasoro.py"
        ),
        card(
            "SLVL", "Superstring: a = 1/2 and c = 15 ⇒ D = 10", .derived,
            #"\frac{2c}{3} - 10 = 0 \;\Rightarrow\; c = 15, \qquad c = \frac{3D}{2} \;\Rightarrow\; D = 10"#,
            note: "The same logic as the bosonic string, two levels down: the intercept comes from level 1/2, the central charge from level 3/2.",
            en: "Run the same detective procedure with fermions included and the verdict softens from 26 to 10, the home address of superstring theory. Ten still exceeds our familiar four; the surplus six are pictured as curled-up circles far too small to notice, like the roundness of a garden hose visible only up close. Same method, new number, one coherent story.",
            cs: "Spustíte-li tentýž detektivní postup i s fermiony, verdikt změkne z 26 na 10, domácí adresu teorie superstrun. Deset stále převyšuje našich známých čtyři; přebytečných šest si představujeme jako svinuté smyčky příliš malé na to, abychom je zaznamenali, podobně jako zaoblení zahradní hadice, které spatříme jen zblízka. Stejná metoda, nové číslo, jeden soudržný příběh.",
            steps: [
                ("Level 1/2 fixes the intercept:",
                 #"G_{1/2}\,G_{-1/2}\,|\chi\rangle = 2h\,|\chi\rangle = 0 \;\Rightarrow\; a = \tfrac12"#),
                ("Level 3/2, general state over h = −1:",
                 #"|\psi\rangle = \left(x\,G_{-3/2} + y\,L_{-1}G_{-1/2}\right)|\chi\rangle"#),
                ("Conditions G₁/₂|ψ⟩ = 0 and G₃/₂|ψ⟩ = 0:",
                 #"2x - y = 0, \qquad \frac{2c}{3}x - 2x - 4y = 0"#),
                ("The worldsheet carries D bosons (c = 1 each) and D Majorana fermions (c = 1/2 each):",
                 #"c = D + \frac{D}{2} = \frac{3D}{2} = 15 \;\Rightarrow\; D = 10"#)
            ],
            meta: "checks/check_04_critdim_super.py"
        ),
        card(
            "LC", "Light-cone gauge, a third, independent path", .derived,
            #"a = -(D-2)\,E_0 = \frac{D-2}{24} = 1 \;\Rightarrow\; D = 26"#,
            note: "No ghosts, no Verma module, just summing the zero-point energies of the D − 2 transverse oscillators and demanding that the first excited level be massless, as Lorentz invariance requires for a vector particle. Warning: the popular 'proof' of 26 by merely counting states at level 2 is a tautology that holds for every D, hence proves none; the three genuine derivations are this calculation, the Verma-module null state, and ghost central-charge cancellation.",
            en: "The most intuitive route to 26: consider only the sideways vibrations of the string, add up their unavoidable quantum background energy, and demand agreement with Einstein's relativity. Exactly one dimension count survives. The warning box matters as much as the result: the popular 'proof' of 26 by merely counting states is a tautology that works for every dimension, hence proves none.",
            cs: "Nejintuitivnější cesta k 26: vezměte v úvahu jen příčné kmity struny, sečtěte jejich nevyhnutelnou kvantovou základní energii a vyžádejte soulad s Einsteinovou relativitou. Přesně jeden počet dimenzí obstojí. Varovný rámeček je ale stejně důležitý jako výsledek: oblíbený „důkaz“ čísla 26 pouhým počítáním stavů je tautologie, která funguje pro každou dimenzi, a tudíž žádnou nedokazuje.",
            steps: [
                ("Superstring: NS-sector fermions join the transverse bosons.",
                 #"a = (D-2)\left(\frac{1}{24}+\frac{1}{48}\right) = \frac{D-2}{16} = \frac12 \;\Rightarrow\; D = 10"#),
                ("State-counting coincidence sometimes paraded as a proof of D = 26 — it is an identity valid for every dimension:",
                 #"(D-2) + \frac{(D-2)(D-1)}{2} = \frac{D(D-1)}{2} - 1 \qquad \text{for every } D"#)
            ],
            meta: "checks/check_06_spectrum.py"
        )
    ]

    private static let spectrum: [FormulaItem] = [
        card(
            "MASS", "Mass-shell condition", .derived,
            #"\alpha' M^2 = N - a, \qquad N = \sum_{n \ge 1} \alpha_{-n} \cdot \alpha_n"#,
            note: "For the open bosonic string, a = 1: the level N = 0 ground state is a tachyon (M² < 0), N = 1 is a massless vector, and every level above that is massive. The tachyon is a genuine disease of the bosonic string, the superstring removes it by the GSO projection.",
            en: "The string's own version of E = mc²: your vibration level, minus a fixed offset, sets your mass. Level zero lands embarrassingly below zero, a tachyon, signaling the bosonic string's instability problem. Level one is massless, which is wonderful news: massless patterns are exactly how photons and gravitons behave.",
            cs: "Vlastní verze vztahu E = mc² pro strunu: vaše vibrační hladina minus pevné posunutí určuje hmotnost. Nultá hladina dopadne trapně pod nulu, tachyon, který prozrazuje problém bosonické struny se stabilitou. První hladina je bezhmotná, což je skvělá zpráva: bezhmotné kmity jsou přesně tím, jak se chovají fotony a gravitony.",
            meta: "checks/check_06_spectrum.py"
        ),
        card(
            "PART", "Level degeneracy", .derived,
            #"\prod_{n \ge 1} (1 - q^n)^{-24} = \sum_{N \ge 0} p_{24}(N)\, q^N = 1 + 24q + 324q^2 + 3200q^3 + 25650q^4 + 176256q^5 + \ldots"#,
            note: "The number of states at level N grows like exp(4π√N), extremely fast. This exponential growth is exactly what sets the Hagedorn limiting temperature below: above it, the partition function diverges.",
            en: "At each energy level the string offers many distinct vibration patterns, and the menu explodes: 1, 24, 324, 3200… Exponential growth sounds academic until you meet its consequence on the Hagedorn card: a system with exponentially many options cannot be heated forever. Big menus, eventually, break kitchens.",
            cs: "Na každé energetické hladině nabízí struna řadu odlišných vibračních vzorců, a nabídka exploduje: 1, 24, 324, 3200… Exponenciální růst zní akademicky, dokud nepotkáte jeho důsledek na kartě o Hagedornově teplotě: systém s exponenciálně mnoha možnostmi nelze ohřívat donekonečna. Velké lístky časem rozbijí kuchyně.",
            meta: "checks/check_06_spectrum.py · p_24(N), N = 0…5 verified exactly"
        ),
        card(
            "MASSL", "Massless closed-string spectrum", .derived,
            #"\mathbf{24} \otimes \mathbf{24} = \mathbf{299} \oplus \mathbf{276} \oplus \mathbf{1}"#,
            note: "Tensoring the two transverse SO(24) vector indices of the massless closed-string ground state and decomposing into irreducibles: a symmetric traceless tensor, an antisymmetric tensor, and a trace. The symmetric traceless piece is the GRAVITON, this is the main reason string theory is taken seriously at all: gravity is not put in by hand, it is a forced state of the spectrum.",
            en: "Let a closed string loop vibrate as gently as it can and among the resulting massless particles appears, unavoidably, uninvited, the graviton, the quantum of gravity. Nobody bolted gravity on by hand; it fell out of the arithmetic. This forced cameo is the strongest single reason physicists take string theory seriously as a theory of quantum gravity.",
            cs: "Nechte uzavřenou smyčku struny kmitat co nejjemněji a mezi výslednými bezhmotnými částicemi se objeví, nevyhnutelně, nezváně, graviton, kvantum gravitace. Nikdo tam gravitaci ručně nepřidával; vypadla z aritmetiky. Toto vynucené vystoupení je nejsilnějším jediným důvodem, proč fyzici berou teorii strun vážně jako kandidáta na kvantovou gravitaci.",
            steps: [
                ("The same decomposition one level down, for the superstring in D = 10 (NS-NS sector, 8 transverse directions):",
                 #"\mathbf{8} \otimes \mathbf{8} = \mathbf{35} \oplus \mathbf{28} \oplus \mathbf{1}"#)
            ],
            meta: "graviton 299 · Kalb–Ramond field 276 · dilaton 1 · checks/check_06_spectrum.py"
        ),
        card(
            "DOF", "Graviton degrees of freedom", .derived,
            #"\frac{(D-2)(D-1)}{2} - 1 = \frac{D(D-3)}{2}"#,
            note: "The count of physical polarizations from the light-cone little group SO(D−2) matches the count from a covariant massless traceless symmetric tensor. WARNING: this is an identity true for every D, it carries no information about which D is critical, however often it gets cited as if it proved D = 26.",
            en: "Counting a graviton's independent polarizations two different ways gives matching answers, D(D−3)/2. The card carries a health warning: the agreement is an arithmetic identity true for every D, so, however often it is cited otherwise, it proves nothing about why D should be 26. True everywhere means informative nowhere.",
            cs: "Spočítáte-li počet nezávislých polarizací gravitonu dvěma způsoby, dostanete shodný výsledek D(D−3)/2. Karta nese zdravotní varování: tato shoda je aritmetická identita platná pro každé D, takže, byť se často tvrdí opak, o tom, proč má být D rovno 26, nedokáže nic říct.",
            steps: [
                ("A superficially similar-looking match at oscillator level 2 is sometimes paraded as a shortcut derivation of D = 26, but it too is an identity in D, valid for any dimension, and therefore proves nothing:",
                 #"(D-2) + \frac{(D-2)(D-1)}{2} = \frac{D(D-1)}{2} - 1 \quad \text{for every } D"#)
            ],
            meta: "checks/check_06_spectrum.py · warning"
        ),
        card(
            "JAC", "Jacobi's “aequatio identica satis abstrusa”", .derived,
            #"\prod_{n \ge 1} \big(1 + q^{n-1/2}\big)^8 - \prod_{n \ge 1} \big(1 - q^{n-1/2}\big)^8 = 16\, q^{1/2} \prod_{n \ge 1} \big(1 + q^n\big)^8"#,
            note: "The mathematical fingerprint of spacetime supersymmetry: after the GSO projection, the superstring has exactly as many bosonic as fermionic states at every mass level (8, 128, 1152, 7680, …). The identity holds ONLY for exponent 8, i.e. only for 8 transverse directions, i.e. only in D = 10. Repeating the same construction with any other number of transverse directions (4, 6, 7, 9, 10, 12, 16, 24 were all tried) fails.",
            en: "Jacobi himself labeled this his 'most abstruse identity'; in string theory it turns into a magic trick. After the GSO projection, the count of bosonic states matches the count of fermionic states at every single energy level, but the trick works only for exactly 8 transverse directions, i.e. D = 10. Any other number breaks the spell, which is as close to a fingerprint as mathematics gets.",
            cs: "Jacobi sám tuto identitu označil za svou „nejzapeklitější“; v teorii strun se z ní stane kouzelný trik. Po GSO projekci se počet bosonických stavů na každé jednotlivé energetické hladině přesně rovná počtu fermionických, trik však funguje jen pro přesně 8 příčných směrů, tedy D = 10. Jakékoli jiné číslo kouzlo rozbije; bližší otisku prstu už matematika nedostane.",
            meta: "checks/check_06_spectrum.py · verified to order q²⁰ · falsified for k ≠ 8"
        ),
        card(
            "ETA", "Dedekind eta and modular invariance", .numeric,
            #"\eta(\tau) = q^{1/24} \prod_{n \ge 1} (1 - q^n), \qquad \eta(-1/\tau) = \sqrt{-i\tau}\;\eta(\tau)"#,
            note: "The reason the closed-string one-loop diagram is finite: the modulus τ of the worldsheet torus is integrated only over the fundamental domain, not over the whole strip, because the integrand is modular invariant. No UV divergence appears, one has to arise somewhere else in a would-be quantum gravity, and here it simply does not.",
            en: "Loop diagrams in quantum field theory love to produce infinities; string theory famously does not. Part of the secret lives in this little function: it makes the one-loop calculation blind to reshaping the torus, so the dangerous double-counting never arises. For a candidate quantum theory of gravity, finiteness of this first loop is a quiet triumph.",
            cs: "Smyčkové diagramy v kvantové teorii pole rády produkují nekonečna; teorie strun je proslule neprodukuje. Část tajemství tkví v téhle malé funkci: jednosmyčkový výpočet učiní slepým vůči deformacím toru, takže nebezpečné dvojité počítání nikdy nevznikne. Pro kandidáta na kvantovou teorii gravitace je konečnost první smyčky tichým triumfem.",
            steps: [
                ("The bosonic closed-string one-loop integrand is modular invariant under both generators of the modular group:",
                 #"\tau_2^{-12} \, |\eta(\tau)|^{-48}"#)
            ],
            meta: "checks/check_08_modular.py · verified to 30 significant digits"
        ),
        card(
            "HAG", "Hagedorn temperature", .quoted,
            #"\rho(N) \sim N^{-27/4}\, e^{4\pi\sqrt{N}}, \qquad T_H = \frac{1}{4\pi\sqrt{\alpha'}}"#,
            note: "The exponential growth of the level density means the string has a maximum temperature: the canonical partition function diverges as T → T_H. The Workbench lets you check numerically that log p_24(N) / (4π√N) does converge to 1 as N grows.",
            en: "Water boils at a fixed temperature no matter how fiercely you heat it; a string, remarkably, also refuses to get hotter than a ceiling value. The reason is the exponential explosion of available vibration modes: past the limit, pumped-in energy creates new heavy particles instead of raising the temperature. A maximum temperature, baked into the structure of the theory itself.",
            cs: "Voda se vaří při pevné teplotě bez ohledu na to, jak zuřivě topíte; a struna, pozoruhodně, také odmítá překročit jistý strop. Příčinou je explozivní nárůst dostupných vibračních módů: za limitem vytvoří vpouštěná energie nové těžké částice namísto zvýšení teploty. Maximální teplota zapečená přímo ve struktuře teorie.",
            meta: "quoted; growth exponent verified numerically in the Workbench"
        )
    ]

    private static let amplitudes: [FormulaItem] = [
        card(
            "VEN", "Veneziano amplitude (1968)", .numeric,
            #"A(s,t) = B(-\alpha(s), -\alpha(t)) = \frac{\Gamma(-\alpha(s))\,\Gamma(-\alpha(t))}{\Gamma(-\alpha(s)-\alpha(t))}"#,
            note: "Historically the first. Veneziano guessed it from the requirements of strong-interaction scattering, Regge behavior, crossing symmetry, an infinite tower of resonances, long before anyone noticed it also describes a vibrating string. String theory as a field began as reverse engineering of this one formula.",
            en: "In 1968, staring at accelerator data, Veneziano recognized a 200-year-old calculus formula (Euler's beta function) hiding in the scattering patterns, and chasing that accident gave birth to string theory. The formula elegantly guarantees that a collision looks consistent whichever way you view it, and arranges particles so spin rises steadily with mass. A single lucky guess became the founding artifact of a field.",
            cs: "Roku 1968, když se Veneziano díval na data z urychlovačů, poznal v rozptylových vzorcích dvě stě let starý analytický vzorec (Eulerovu beta funkci), a hon za touto náhodou zplodil teorii strun. Vzorec elegantně zajišťuje, že srážka vypadá konzistentně, ať se na ni díváte jakkoli, a řadí částice tak, aby spin rostl stále s hmotností. Jedno šťastné uhodnutí se stalo zakládajícím dokumentem celého oboru.",
            steps: [
                ("Original integral form (Euler's beta function):",
                 #"A = \int_0^1 u^{-\alpha(s)-1}\, (1-u)^{-\alpha(t)-1}\, du"#),
                ("The residue at the n-th pole is a polynomial of degree n in α(t), hence the maximal spin exchanged at level n is exactly n:",
                 #"\text{Res}_{\alpha(s)=n} A = -\frac{1}{n!} \prod_{j=1}^{n} \big(\alpha(t) + j\big)"#),
                ("DUALITY: summing only the s-channel poles reproduces the entire amplitude, the t-channel is already contained in it and must not be added separately:",
                 #"A(s,t) = \sum_{n \ge 0} \frac{R_n(t)}{\alpha(s) - n}"#),
                ("Regge asymptotics for large s:",
                 #"A \;\longrightarrow\; \Gamma(-\alpha(t))\; \big(-\alpha(s)\big)^{\alpha(t)}"#)
            ],
            meta: "checks/check_07_veneziano.py · verified numerically to 30 significant digits (mpmath)"
        ),
        card(
            "REG", "Linear Regge trajectory", .numeric,
            #"J = \alpha_0 + \alpha' M^2"#,
            note: "The poles of the Veneziano amplitude sit at evenly spaced values of α(s), and the residue at level n carries spin up to n, so spin grows linearly with mass-squared, exactly the pattern observed in hadronic resonance families. The slope α′ is the squared string length; it is the same α′ that fixes the mass-shell condition and the Hagedorn temperature elsewhere in this app.",
            en: "Arrange a family of related particles by mass and spin and they fall onto a straight line, an uncanny regularity measured in laboratories in the 1960s and long unexplained. String theory produces the line for free: a spinning string simply stores angular momentum in proportion to its length. The slope of that line is, quite literally, a measurement of the string's size.",
            cs: "Řaďte rodinu příbuzných částic podle hmotnosti a spinu a poskládají se do přímky, tajuplná pravidelnost měřená v laboratořích šedesátých let a dlouho nevysvětlená. Teorie strun dodává přímku zdarma: rotující struna prostě ukládá moment hybnosti úměrně své délky. Sklon té přímky je, docela doslova, měřením velikosti struny.",
            meta: "checks/check_07_veneziano.py · slope read off from the residue spacing"
        ),
        card(
            "VS", "Virasoro–Shapiro amplitude (closed string)", .quoted,
            #"A = \frac{\Gamma(-\alpha_s)\,\Gamma(-\alpha_t)\,\Gamma(-\alpha_u)}{\Gamma(-\alpha_s-\alpha_t)\,\Gamma(-\alpha_t-\alpha_u)\,\Gamma(-\alpha_u-\alpha_s)}, \qquad \alpha_x = 1 + \frac{\alpha' x}{4}"#,
            note: "The closed-string counterpart of the Veneziano amplitude: three Gamma-function factors instead of two, tied together by s + t + u = 0 (massless external legs). Not verified in this repository, the checks stay with the open string, but it is built from the same beta-function machinery and inherits the same pole structure, one factor per channel.",
            en: "Upgrade the Veneziano formula from open strings to closed loops, three factors instead of two, one per possible exchange channel, and you can compute collisions involving gravitons. This is the sibling of the discovery that started everything, from the world of closed loops. The repository quotes rather than derives it, but it is assembled from the same proven parts.",
            cs: "Povyšte Venezianův vzorec z otevřených strun na uzavřené smyčky, tři faktory místo dvou, jeden pro každý kanál výměny, a spočítáte i srážky zahrnující gravitony. Toto je sourozenec onoho objevu ze světa uzavřených smyček, který vše rozpoutal. Repozitář jej cituje, nikoli odvozuje, ale je složen ze stejných prověřených dílů.",
            meta: "quoted"
        )
    ]

    private static let anomalies: [FormulaItem] = [
        card(
            "SOTR", "SO(n) trace identities", .derived,
            #"\mathrm{Tr}_{\mathrm{adj}} F^6 = (n - 32)\, \mathrm{tr}\, F^6 + 15\, \mathrm{tr} F^2 \, \mathrm{tr} F^4"#,
            note: "This one line is the entire magic of SO(32). The coefficient of the independent sextic trace is (n − 32), it vanishes EXACTLY at n = 32. Without that cancellation the anomaly polynomial could not be factorized and the theory would be inconsistent.",
            en: "Quantum theories sometimes sabotage themselves ('anomalies'), and whether the sabotage can be repaired depends exquisitely on the symmetry group. For SO(n), the fatal coefficient is (n − 32): nonzero for SO(30), nonzero for SO(34), exactly zero for SO(32). One integer, knife-edge sharp, separates a broken theory from a working one.",
            cs: "Kvantové teorie si občas podkopávají základy („anomálie“) a to, zda lze škodu opravit, jemně závisí na symetrii grupy. U SO(n) je osudový koeficient (n − 32): nenulový pro SO(30), nenulový pro SO(34), přesně nulový pro SO(32). Jediné celé číslo, ostří jako břit, odděluje rozbitou teorii od fungující.",
            steps: [
                ("Orders 2 and 4, for comparison:",
                 #"\mathrm{Tr}_{\mathrm{adj}} F^2 = (n-2)\, \mathrm{tr} F^2, \qquad \mathrm{Tr}_{\mathrm{adj}} F^4 = (n-8)\, \mathrm{tr} F^4 + 3\, (\mathrm{tr} F^2)^2"#),
                ("Falsification: for SO(30) or SO(34) the sextic term does not vanish. The condition n = 32 is sharp, not approximate.", "")
            ],
            meta: "checks/check_09_traces.py · symbolic algebra in 16 variables"
        ),
        card(
            "E8C", "E8 has no independent quartic or sextic Casimir", .derived,
            #"\sum_{\alpha} (\alpha \cdot h)^4 = 36\, (h \cdot h)^2, \qquad \sum_{\alpha} (\alpha \cdot h)^6 = 30\, (h \cdot h)^3"#,
            note: "The other half of the Green–Schwarz miracle. The sum runs over all 240 roots of E8. By Chevalley's theorem an invariant is fixed by its restriction to the Cartan subalgebra, so this is a genuine statement about E8 itself, not merely about the maximal torus.",
            en: "The other celebrity group, E8, survives the same test by a cleaner route: it simply owns no independent high-order invariant capable of causing trouble. The card proves this the honest way, summing over all 240 roots and checking the arithmetic. Group-theoretic folklore, converted into verified bookkeeping.",
            cs: "Druhá celebrita mezi grupami, E8, projde týmž testem čistší cestou: prostě nevlastní žádný nezávislý invariant vyššího řádu, jenž by mohl působit potíže. Karta to dokazuje poctivou cestou, sečtením přes všech 240 kořenů a kontrolou aritmetiky. Grupová lidová moudrost proměněná ve zkontrolované účetnictví.",
            steps: [
                ("Quadratic case, used to fix the normalization:",
                 #"\sum_{\alpha} (\alpha \cdot h)^2 = 60\, (h \cdot h)"#),
                ("For SO(32), by contrast, an independent quartic invariant DOES exist, the two groups behave differently at quartic order, yet both end up satisfying the Green-Schwarz condition.", "")
            ],
            meta: "checks/check_09_traces.py · sum over all 240 roots"
        ),
        card(
            "496", "dim G = 496", .derived,
            #"\dim SO(32) = \frac{32 \cdot 31}{2} = 496 = 2 \times 248 = \dim (E_8 \times E_8)"#,
            note: "The first condition of the Green–Schwarz mechanism: exactly 496 gauge bosons are needed to cancel the term proportional to tr R⁶. That precisely two groups exist with this dimension and the matching trace structure is a remarkable coincidence, and in 1984 it set off the \"first superstring revolution.\"",
            en: "Anomaly cancellation issues a strict hiring quota: exactly 496 gauge bosons. Astonishingly, exactly two groups in the whole catalogue fit the job description, SO(32) and E8×E8. That numerical coincidence lit the fuse of the 1984 'first superstring revolution' and still dictates today's shortlist of unified theories.",
            cs: "Zrušení anomálií vyhlašuje přísnou přijímací kvótu: přesně 496 kalibračních bosonů. Pozoruhodné je, že v celém katalogu splňuje zadání právě dvě grupy, SO(32) a E8×E8. Tato číselná shoda zapálila knot „revoluce superstrun“ v roce 1984 a dodnes určuje užší seznam kandidátů na sjednocenou fyziku.",
            meta: "checks/check_09_traces.py"
        ),
        card(
            "LAT", "Theta series of the E8⊕E8 and D16⁺ lattices", .derived,
            #"\Theta_{E_8}(\tau) = E_4(\tau) = 1 + 240 \sum_{k \ge 1} \sigma_3(k)\, q^k"#,
            note: "The heterotic string needs an internal CFT with c = 16, and modular invariance forces its lattice to be even, self-dual, and rank 16. Exactly two such lattices exist, and they have an identical theta series (both equal E₄²). That is why both give 480 roots + 16 Cartan generators = 496 gauge bosons.",
            en: "The heterotic string coils 16 hidden dimensions into a crystal-like lattice, and consistency leaves exactly two permissible crystals: E8+E8 and D16+. The eerie part: both crystals return identical number sequences (identical theta series), the same population census at every scale, while remaining genuinely different objects. A fork in the road with two indistinguishable signposts.",
            cs: "Heterotická struna navíjí 16 skrytých dimenzí do mřížky podobné krystalu a konzistence ponechává přesně dva přípustné krystaly: E8+E8 a D16+. Zarážející je, že oba krystaly vrací identické číselné řady (identické theta řady), tutéž populaci na každé škále, přestože jde o opravdu odlišné objekty. Rozcestí se dvěma nerozeznatelnými směrovkami.",
            steps: [
                ("Both lattices have the same number of vectors at every norm, the coefficients match term by term, not just in the total count:",
                 #"\Theta_{E_8 \oplus E_8} = \Theta_{D_{16}^+} = E_4^2 = 1 + 480 q + 61920 q^2 + \ldots"#)
            ],
            meta: "checks/check_08_modular.py · exact in integers"
        ),
        card(
            "GS", "Green–Schwarz factorization", .quoted,
            #"I_{12} = \left( \mathrm{tr} R^2 - \frac{1}{30} \mathrm{Tr} F^2 \right) \wedge X_8"#,
            note: "The actual factorization of the anomaly polynomial into this product is not verified here, that would require the index theorem and characteristic classes. What IS verified are its two group-theoretic preconditions: dim G = 496 (id 496) and the absence of an independent sextic trace (id SOTR).",
            en: "This is the keystone equation of 1984: it shows the monstrous twelve-dimensional anomaly unwrapping into pieces that quantum effects can cancel. The full derivation leans on heavyweight machinery (index theorems), so this card honestly flags it as quoted, but both group-theoretic preconditions are independently verified in this app. It is the piece that made consistent superstrings in ten dimensions conceivable.",
            cs: "Toto je vrchní klenák roku 1984: ukazuje, že příšerná dvanáctirozměrná anomálie se rozbalí na kousky, které kvantové efekty dokážou zrušit. Úplné odvození se opírá o těžkou techniku (věty o indexech), proto karta poctivě uvádí status citace, oba grupově-teoretické předpoklady však aplikace nezávisle ověřuje. Je to díl, díky němuž jsou konzistentní superstruny v deseti dimenzích představitelné.",
            meta: "quoted · preconditions verified"
        )
    ]

    private static let hyperdrive: [FormulaItem] = [
        card(
            "ALC", "Alcubierre metric (1994)", .derived,
            #"ds^2 = -dt^2 + \left( dx - v_s\, f(r_s)\, dt \right)^2 + dy^2 + dz^2"#,
            note: "The trick: the ship never moves through space. Space contracts ahead of it and expands behind it, while the crew sits still inside a flat local metric, no g-forces, no time dilation. Mathematically it works. Physically it has exactly one problem.",
            en: "Surfing without paddling: the sea tilts so the wave carries you. Alcubierre's metric does this to spacetime, space rushes out ahead of the ship and back in behind it, while the crew drifts inside a perfectly calm pocket. Geometry-wise, general relativity signs off; the catch arrives with the fuel bill (next cards).",
            cs: "Surfování bez pádlování: moře se nakloní a vlna vás nese. Alcubierreova metrika provádí totéž s prostoremčasem, prostor se před lodí smršťuje a za ní roztahuje, zatímco posádka pluje v dokonale klidném kapesním prostoru. Po stránce geometrie obecná teorie relativity kývne; háček přijde s palivovou fakturou (další karty).",
            steps: [
                ("The spatial slices are FLAT, so ³R = 0 identically. The Hamiltonian constraint of the ADM formalism then gives the energy density directly:",
                 #"16\pi \rho_E = {}^{(3)}R + K^2 - K_{ij}K^{ij} = K^2 - K_{ij}K^{ij}"#),
                ("Substituting the shift vector β = (−v f, 0, 0):",
                 #"\rho_E = -\frac{v_s^2}{32\pi} \; \frac{y^2 + z^2}{r_s^2} \; f'(r_s)^2"#),
                ("That density is NEGATIVE everywhere the bubble has a wall, and exactly zero where f′ = 0. It violates the null, weak, and averaged energy conditions all at once.", "")
            ],
            meta: "checks/check_10_hyperdrive.py · derived symbolically"
        ),
        card(
            "WH", "Morris-Thorne wormhole (1988)", .derived,
            #"ds^2 = -e^{2\Phi(r)} dt^2 + \frac{dr^2}{1 - b(r)/r} + r^2 d\Omega^2"#,
            note: "A traversable wormhole: no horizon, tolerable tidal forces, a throat of radius r₀. The Einstein equations then dictate exactly what kind of matter that requires.",
            en: "A wormhole is the ultimate shortcut: walk in near Earth, stroll out near Alpha Centauri, skipping the boring middle. Morris and Thorne designed the politest possible version, no event horizons, gentle tidal forces. Einstein's equations then hand you the invoice, and the invoice demands matter with negative pressure, material no one has ever found in nature.",
            cs: "Červí díra je dokonalá zkratka: vejdete poblíž Země a vyjdete u Alfy Centauri, aniž byste absolvovali nudnou střední cestu. Morris a Thorne navrhli nejslušnější myslitelnou verzi, žádné horizonty událostí, mírné slapové síly. Pak vám Einsteinovy rovnice podají fakturu a ta vyžaduje hmotu se záporným tlakem, materiál, který v přírodě nikdo nikdy nenašel.",
            steps: [
                ("The Einstein tensor of this metric gives the energy density:",
                 #"\rho = \frac{b'(r)}{8\pi r^2}"#),
                ("and, at the throat where b(r₀) = r₀:",
                 #"\rho + p_r \big|_{r_0} = \frac{b'(r_0) - 1}{8\pi r_0^2}"#),
                ("For the throat to actually flare outward (the \"flare-out\" condition), b′(r₀) < 1 is required, which makes the numerator negative. The null energy condition is violated NECESSARILY, not by accident.", "")
            ],
            meta: "checks/check_10_hyperdrive.py · Einstein tensor computed symbolically"
        ),
        card(
            "BUD", "Warp-bubble energy budget", .numeric,
            #"E = \int \rho_E \, d^3x = -\frac{v_s^2}{12} \int_0^\infty r^2 f'(r)^2 \, dr \;\approx\; -\frac{v_s^2 R^2}{36\, \Delta}"#,
            note: "The required negative energy scales inversely with the wall thickness Δ. That is the whole catch: a thinner wall is not cheaper, it is exactly the opposite. And quantum mechanics caps the thickness from above.",
            en: "How much exotic fuel does a warp bubble drink? The formula's cruel joke: the thinner the bubble wall, the more it costs, cost scales as one over thickness. Quantum limits then force the wall ultra-thin, and a modest hundred-meter bubble suddenly owes more negative mass than a billion observable universes contain positive mass. Making it cheaper makes it dearer; no coupon applies.",
            cs: "Kolik exotického paliva vypije warp bublina? Krutý vtípek vzorce: čím tenčí stěna, tím to stojí víc, cena roste jako převrácená hodnota tloušťky. Kvantové limity pak stěnu dotlačí k extrémní tenkosti a skromná bublina o sto metrech najednou dluží zápornou hmotnost převyšující kladnou hmotnost miliardy pozorovatelných vesmírů. Zlevnit znamená zdražit; slevový kupón neexistuje.",
            steps: [
                ("Exact quadrature (tanh shape function, R = 100 m, wall thickness Δ = 0.02 m) matches the asymptotic formula to within 5%:",
                 #"E_{\text{exact}} = -13{,}888.9\ \text{m} \;\approx\; E_{\text{asym}} = -\frac{v_s^2 R^2}{36\Delta} = -13{,}888.9\ \text{m}"#),
                ("Conclusion, for a wall only 100 Planck lengths thick (Δ ≈ 1.62 × 10⁻³³ m) at bubble radius R = 100 m:",
                 #"E \;\Rightarrow\; -2.314 \times 10^{62}\ \text{kg} \;=\; 1.164 \times 10^{32}\ M_\odot \;=\; 1.543 \times 10^{9} \times M_{\text{universe}}"#),
                ("Scaling table at fixed R = 100 m, v_s = c (required mass grows as 1/Δ): Δ = 1 m → −0.1881 M☉; Δ = 10⁻⁹ m → −1.881 × 10⁸ M☉; Δ = 10⁻¹⁸ m → −1.881 × 10¹⁷ M☉.", "")
            ],
            meta: "checks/check_10_hyperdrive.py · exact quadrature, cross-checked against the asymptotic formula"
        ),
        card(
            "QI", "Ford-Roman quantum inequality", .numeric,
            #"\langle \rho \rangle_\tau \;\ge\; -\frac{3}{32\pi^2 \tau^4}"#,
            note: "Quantum field theory does permit negative energy density (the Casimir effect is measurable), but not in unlimited amounts and not for unlimited time. The more negative the density, the shorter it is allowed to last.",
            en: "Negative energy is not fantasy, the Casimir effect is a lab-measured fact. But quantum mechanics imposes a credit limit: the deeper you dig the energy density, the shorter you may hold it. For warp bubbles the cap squeezes the wall thinner than the Planck length, twenty orders of magnitude below a proton. The bank, in short, always wins.",
            cs: "Záporná energie není fantomie, Casimirův jev je laboratorně měřený fakt. Kvantová mechanika ale stanovuje úvěrový limit: čím hlouběji klesnete s hustotou energie, tím kratší dobu ji smíte držet. U warp bublin limit vymačká stěnu pod Planckovu délku, o dvacet řádů méně, než je proton. Banka, stručně řečeno, vždycky vyhraje.",
            steps: [
                ("Substitute the wall's density |ρ| ~ v²/(32πΔ²) and a sampling time τ ~ Δ:",
                 #"\frac{v^2}{32\pi \Delta^2} \le \frac{3}{32\pi^2 \Delta^4} \;\Rightarrow\; \Delta \le \frac{1}{v}\sqrt{\frac{3}{\pi}} \; \ell_P = 0.9772\ \ell_P"#),
                ("So the bubble wall must be thinner than the Planck length. Pfenning and Ford (1997), with a more careful calculation, get ~10² ℓ_P, the same order of magnitude.", "")
            ],
            meta: "checks/check_10_hyperdrive.py · order-of-magnitude estimate, flagged as such"
        ),
        card(
            "CTC", "Superluminal motion ⇒ time travel", .numeric,
            #"t' = \gamma\,(t - \beta x) \;<\; 0 \quad \text{for} \quad \beta > \frac{T}{X}"#,
            note: "This does not depend on HOW the superluminal motion is achieved, only on the fact that it exists. This is the hardest objection to a hyperdrive: harder than the energetics, because it is a matter of logic, not engineering.",
            en: "The deepest objection to warp drives requires no blueprints at all: any dependable faster-than-light hop, viewed by a suitably moving observer, arrives before it departs. Chain two hops together and you shake hands with your younger self. Nature appears to have anticipated the paradox, perhaps that is precisely why nothing outruns light.",
            cs: "Nejhlubší námitka proti warp pohonům nepotřebuje žádné výkresy: jakýkoli spolehlivý skok rychlejší než světlo, pozorovaný vhodně letícím pozorovatelem, dorazí dřív, než vyrazil. Řaďte dva skoky za sebou a setkáte se sami se sebou ve vlastní minulosti. Příroda zjevně paradox předvídala, možná právě proto nic nepředhoní světlo.",
            steps: [
                ("A hop from (0,0) to (T, X) with X > cT. In a frame moving at β > T/X, that same hop lands in the PAST.", ""),
                ("A second such hop back, plus a subluminal return leg, closes the loop. Concretely, for T = 1, X = 2, β = 0.9:",
                 #"t_C = T + \gamma\,(T - \beta X) = -0.835 \; < \; 0"#),
                ("The traveler returns to a point before they ever departed. The closing leg moves at 0.627 c, entirely subluminal.", "")
            ],
            meta: "checks/check_10_hyperdrive.py"
        ),
        card(
            "BRANE", "Extra-dimensional shortcut", .derived,
            #"ds^2 = -n(y)^2 dt^2 + a(y)^2 dx^2 + dy^2 \;\Rightarrow\; dt = \frac{\sqrt{a^2 dx^2 + dy^2}}{n}"#,
            note: "The most natural string-theoretic version of a hyperdrive: cut through the bulk instead of following the brane. The math is unambiguous.",
            en: "If our universe is a membrane adrift in a higher-dimensional bulk, why not leave the highway and cut diagonally through the countryside? The mathematics is deflating: in the standard setup the membrane route is always the fastest, and even in exotic variants only gravity may wander off. Our atoms, alas, are loyal to the membrane, for travel agencies there is no work here.",
            cs: "Je-li náš vesmír membránou povalující se ve vyšším „objemu“, proč neopustit dálnici a neproříznout se šikmo krajinou? Matematika skličuje: ve standardním nastavení je trasa po membráně vždy nejrychlejší a i v exotických variantách si smí odskočit jen gravitace. Naše atomy, ach, zůstávají věrné membráně, pro cestovní kanceláře tu práce není.",
            steps: [
                ("The effective speed along a slice y = const is:",
                 #"\frac{dx}{dt} = \frac{n(y)}{a(y)}"#),
                ("In Randall-Sundrum II, n(y) = a(y) = e^{−k|y|}, the path ALONG THE BRANE is always fastest. No shortcut.", ""),
                ("A shortcut requires n/a > 1 somewhere in the bulk, which needs a special bulk field configuration (AdS-Schwarzschild with a moving brane, Caldwell-Langlois 2001). And even there, only gravity crosses the bulk, Standard Model matter is confined to the brane.", "")
            ],
            meta: "checks/check_10_hyperdrive.py"
        ),
        card(
            "COMP", "Size of extra dimensions", .quoted,
            #"R \sim \sqrt{\alpha'} \sim \ell_P \approx 1.6 \times 10^{-35}\ \text{m}"#,
            note: "In standard compactification, extra dimensions are string-sized, twenty orders of magnitude smaller than a proton. A \"shortcut\" through them would save 10⁻³⁵ m. Large-extra-dimension models allow sizes up to ~30 μm (torsion-balance tests), but even those admit nothing but gravity into the bulk.",
            en: "How roomy are the extra dimensions? Standard string theory whispers: string-sized, around 10⁻³⁵ meters, twenty orders of magnitude beneath a proton. Even the most generous models, granting rooms up to micrometer scale, collide with laboratory walls: precision tests of Newton's gravity would have noticed anything larger. The bulk shortcut, if it exists at all, is narrower than anything ever measured.",
            cs: "Jak prostorné jsou ty extra dimenze? Standardní teorie strun šeptá: velikosti struny, kolem 10⁻³⁵ metru, o dvacet řádů méně než proton. I nejvelkorysejší modely, jež propůjčují dimenzím pokoje až mikrometrové velikosti, narážejí na laboratorní zeď: precizní testy Newtonovy gravitace by si všimly čehokoli většího. Zkratka objemem, pokud vůbec existuje, je užší než cokoliv, co kdy bylo změřeno.",
            meta: "quoted · experimental bound from tests of Newton's law"
        )
    ]
}
