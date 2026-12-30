// Each row has a stable key, recall prompt, KaTeX and a condition or interpretation.
const source=String.raw`
#mechanics|Mechanika|Mechanics
imp|Impuls síly|J=\int F\,dt|Změna hybnosti v daném směru.
work|Mechanická práce|W=\int\mathbf F\cdot d\mathbf r|Kolmá síla práci nekoná.
power|Okamžitý výkon|P=\mathbf F\cdot\mathbf v|Skalární součin v jednotkách wattů.
torque|Moment síly|\boldsymbol\tau=\mathbf r\times\mathbf F|Polohový vektor měř od osy nebo počátku.
ang|Moment hybnosti|\mathbf L=\mathbf r\times\mathbf p|Centrální síla jej zachovává.
rot|Energie rotace|K=I\omega^2/2|Tuhé těleso kolem pevné osy.
sphere|Moment setrvačnosti koule|I=2MR^2/5|Homogenní plná koule, osa prochází středem.
axis|Steinerova věta|I=I_C+Md^2|Rovnoběžné osy ve vzdálenosti d.
red|Redukovaná hmotnost|\mu=m_1m_2/(m_1+m_2)|Převod problému dvou těles na relativní pohyb.
osc|Perioda pružiny|T=2\pi\sqrt{m/k}|Lineární pružina bez tlumení.
#orbits|Nebeská mechanika|Celestial mechanics
mean|Střední pohyb|n=2\pi/P|Radiány za jednotku času.
semi|Malá poloosa|b=a\sqrt{1-e^2}|Eliptická dráha s excentricitou menší než jedna.
ecc|Excentricita z apsid|e=(r_a-r_p)/(r_a+r_p)|Obě vzdálenosti měř od ohniska.
rad|Vzdálenost z excentrické anomálie|r=a(1-e\cos E)|E je excentrická anomálie elipsy.
true|Převod anomálií|\tan(\nu/2)=\sqrt{(1+e)/(1-e)}\tan(E/2)|Při numerickém převodu ohlídej kvadrant.
mom|Měrný moment na elipse|h=\sqrt{GMa(1-e^2)}|M je součet hmotností.
flight|Úhel dráhy vůči tečně|\tan\gamma=e\sin\nu/(1+e\cos\nu)|Kladný úhel značí vzdalování.
tide|Radiální slapový rozdíl|\Delta g\simeq2GML/r^3|Délka L je mnohem menší než vzdálenost r.
lag|Oblast vlivu planety|r_{\rm SOI}\simeq a(m/M)^{2/5}|Laplaceův odhad pro malý poměr hmotností.
jac|Jacobiho konstanta|C=2\Omega-v^2|Rotující soustava kruhového omezeného problému tří těles, Ω je efektivní potenciál s kladnými gravitačními členy.
#fluids|Hydrodynamika|Fluid dynamics
mass|Rovnice kontinuity|\partial_t\rho+\nabla\cdot(\rho\mathbf v)=0|Zachování hmotnosti bez zdrojů.
euler|Eulerova rovnice|\rho D_t\mathbf v=-\nabla P-\rho\nabla\Phi|Nevazká tekutina v gravitačním poli.
bern|Bernoulliho konstanta|P/\rho+v^2/2+\Phi=C|Podél proudnice ustáleného nevazkého nestlačitelného toku.
mach|Machovo číslo|\mathcal M=v/c_s|Nadzvukové proudění má hodnotu větší než jedna.
re|Reynoldsovo číslo|\mathrm{Re}=vL/\nu|ν je kinematická viskozita.
vort|Vířivost|\boldsymbol\omega=\nabla\times\mathbf v|Místní rotace rychlostního pole.
dyn|Dynamický tlak|q=\rho v^2/2|Hustota kinetické energie proudění.
shock|Komprese silného rázu|\rho_2/\rho_1=(\gamma+1)/(\gamma-1)|Pro ideální jednoatomový plyn vychází čtyři.
temp|Teplota za silným rázem|k_BT_2=3\mu m_p v_s^2/16|Monoatomární plyn bez významných ztrát, μ v protonových hmotnostech.
diff|Difuzní rovnice|\partial_t n=D\nabla^2 n|Konstantní difuzivita bez zdrojů.
#thermo|Termodynamika|Thermodynamics
first|První termodynamický zákon|dU=\delta Q-P\,dV|Pouze vratná objemová práce.
entropy|Změna entropie|dS=\delta Q_{\rm rev}/T|Použij vratnou cestu a absolutní teplotu.
micro|Boltzmannova entropie|S=k_B\ln W|W stejně pravděpodobných mikrostavů.
helm|Helmholtzova energie|F=U-TS|Přirozené proměnné T a V při pevném počtu částic.
enth|Entalpie|H=U+PV|Při stálém tlaku a pouze objemové práci odpovídá změna dodanému teplu.
gibbs|Gibbsova energie|G=H-TS|Minimum v rovnováze při pevném T a P.
adia|Adiabatická expanze|PV^\gamma=C|Vratný děj ideálního plynu se stálým γ.
mayer|Mayerův vztah|C_{P,m}-C_{V,m}=R|Molární kapacity ideálního plynu.
rms|Kvadratická rychlost|v_{\rm rms}=\sqrt{3k_BT/m}|Trojrozměrné Maxwellovo rozdělení.
path|Střední volná dráha|\ell=1/(\sqrt2 n\sigma)|Identické tvrdé částice s hustotou počtu n.
#fields|Elektromagnetismus|Electromagnetism
gauss|Gaussův zákon|\nabla\cdot\mathbf E=\rho_q/\epsilon_0|V SI je zdrojem hustota náboje.
mag|Magnetický tok uzavřenou plochou|\oint\mathbf B\cdot d\mathbf A=0|Magnetické pole nemá lokální monopólové zdroje.
far|Faradayova indukce|\mathcal E=-d\Phi_B/dt|Znaménko vyjadřuje Lenzovo pravidlo.
amp|Ampèrův zákon s posuvným proudem|\nabla\times\mathbf B=\mu_0(\mathbf j+\epsilon_0\partial_t\mathbf E)|Mikroskopické pole v SI.
lor|Lorentzova síla|\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)|Magnetická část nemění energii částice.
poy|Poyntingův vektor|\mathbf S=\mathbf E\times\mathbf B/\mu_0|Tok elektromagnetické energie ve vakuu.
ub|Hustota magnetické energie|u_B=B^2/(2\mu_0)|V SI v joulech na metr krychlový.
ue|Hustota elektrické energie|u_E=\epsilon_0 E^2/2|Vakuum v SI.
dip|Moment magnetického dipólu|\mu=IA|Jedna rovinná smyčka o ploše A.
larmor|Larmorův výkon|P=q^2a^2/(6\pi\epsilon_0c^3)|Nerelativistický zrychlený náboj ve vakuu.
#plasma|Plazma|Plasma
debye|Debyeova délka|\lambda_D=\sqrt{\epsilon_0 k_BT_e/(n_e e^2)}|Elektronové stínění s pevnými ionty.
freq|Plazmová frekvence|\omega_p=\sqrt{n_e e^2/(\epsilon_0 m_e)}|Úhlová frekvence elektronových oscilací.
gyro|Cyklotronová frekvence|\omega_c=\lvert q\rvertB/m|Nerelativistická úhlová frekvence.
gyr|Larmorův poloměr|r_L=p_\perp/(\lvert q\rvertB)|Použij hybnost kolmou k poli.
alf|Alfvénova rychlost|v_A=B/\sqrt{\mu_0\rho}|Nerelativistická ideální magnetohydrodynamika.
beta|Plazmové beta|\beta=2\mu_0P/B^2|Poměr tepelného a magnetického tlaku.
ideal|Ideální Ohmův zákon|\mathbf E=-\mathbf v\times\mathbf B|V soustavě dokonale vodivé tekutiny pole E mizí.
hall|Hallova rychlost|v_d=\lvert j\rvert/(n_e e)|Velikost driftu elektronů vůči iontům.
skin|Elektronová inerciální délka|d_e=c/\omega_p|Charakteristická délka bezesrážkového plazmatu.
rm|Faradayova rotace|\Delta\chi=\mathrm{RM}\lambda^2|Úhel v radiánech, RM v radiánech na metr čtvereční.
#quantum|Kvantová fyzika|Quantum physics
bro|De Broglieho délka|\lambda=h/p|Pro částici s hybností p.
unc|Heisenbergova neurčitost|\sigma_x\sigma_p\ge\hbar/2|Stejná prostorová složka polohy a hybnosti.
sch|Schrödingerova rovnice|i\hbar\partial_t\psi=\hat H\psi|Časový vývoj nerelativistického stavu.
norm|Normalizace vlnové funkce|\int\psi^*\psi\,d^3x=1|Jedna částice ve vázaném stavu.
osc|Hladiny oscilátoru|E_n=\hbar\omega(n+1/2)|Jednorozměrný harmonický oscilátor, n od nuly.
bohr|Bohrův poloměr|a_0=4\pi\epsilon_0\hbar^2/(m_e e^2)|Délková škála atomu vodíku.
atom|Energie vodíkového iontu|E_n\simeq-13.6 Z^2/n^2\,\mathrm{eV}|Jediný elektron, bez jemné struktury.
com|Comptonův posun|\Delta\lambda=h(1-\cos\theta)/(m_ec)|Elektron je před srážkou v klidu.
ferm|Fermiho hybnost|p_F=\hbar(3\pi^2 n_e)^{1/3}|Plně degenerovaný elektronový plyn.
zero|Nerelativistický degenerační tlak|P=n_ep_F^2/(5m_e)|Teplota blízká nule a malá Fermiho rychlost.
#nuclear|Jaderná fyzika|Nuclear physics
def|Hmotnostní schodek|\Delta m=Zm_p+Nm_n-m_{\rm nuc}|Použij hmotnost jádra bez elektronů.
bind|Vazebná energie na nukleon|B/A=\Delta m c^2/A|A je součet protonů a neutronů.
radius|Poloměr jádra|R\simeq1.2 A^{1/3}\,\mathrm{fm}|Přibližný empirický vztah.
decay|Radioaktivní rozpad|N=N_0e^{-\lambda t}|Nezávislý rozpad bez doplňování jader.
half|Poločas rozpadu|t_{1/2}=\ln2/\lambda|Po dvou poločasech zbývá čtvrtina.
act|Aktivita vzorku|A=\lambda N|Jeden rozpad za sekundu je jeden becquerel.
rate|Četnost binárních reakcí|r_{12}=n_1n_2\langle\sigma v\rangle/(1+\delta_{12})|Pro identické částice zabraň dvojímu započtení.
bar|Coulombova bariéra|V=Z_1Z_2e^2/(4\pi\epsilon_0r)|Odpuzování dvou jader před dotykem.
gamma|Práh párové produkce|E_\gamma\gtrsim2m_ec^2|V poli těžkého jádra při zanedbání zpětného rázu.
nu|Vakuové oscilace neutrin|P_{\alpha\to\beta}=\sin^2(2\theta)\sin^2(\Delta m^2 L/4E)|Dvě různé vůně, přirozené jednotky.
#transfer|Přenos záření|Radiative transfer
source|Zdrojová funkce|S_\nu=j_\nu/\alpha_\nu|Emisní koeficient dělený koeficientem zeslabení.
transfer|Rovnice přenosu|dI_\nu/ds=j_\nu-\alpha_\nu I_\nu|Přírůstek zářením mínus útlum.
slab|Homogenní vrstva|I=I_0 e^{-\tau}+S(1-e^{-\tau})|Konstantní zdrojová funkce.
mean|Střední intenzita|J_\nu=\int I_\nu d\Omega/(4\pi)|Průměrování přes všechny směry.
dens|Hustota energie záření|u_\nu=4\pi J_\nu/c|Ve vakuu pro střední intenzitu.
flux|Tok z intenzity|F_\nu=\int I_\nu\cos\theta\,d\Omega|Úhel od normály k ploše.
lte|Kirchhoffův zákon|j_\nu=\alpha_\nu B_\nu(T)|Tepelná emise a pravá absorpce v lokální rovnováze.
grey|Šedá atmosféra|T^4=\tfrac34 T_{\rm eff}^4(\tau+2/3)|Eddingtonova aproximace s hloubkou od povrchu.
diff|Difuze záření|F=-\frac{16\sigma T^3}{3\kappa_R\rho}\frac{dT}{dr}|Opticky tlusté prostředí, Rosselandova opacita.
escape|Doba difuze fotonů|t_{\rm diff}\sim\tau R/c|Řádový odhad pro velkou optickou hloubku.
#radio|Radioastronomie|Radio astronomy
jansky|Jansky|1\,\mathrm{Jy}=10^{-26}\,\mathrm{W\,m^{-2}\,Hz^{-1}}|Jednotka spektrální hustoty toku.
dm|Disperzní míra|\mathrm{DM}=\int n_e\,dl|Typicky v parsecích krát cm⁻³.
disp|Disperzní zpoždění|\Delta t\propto\mathrm{DM}(\nu_1^{-2}-\nu_2^{-2})|Pro nižší první frekvenci je zpoždění kladné.
beam|Prostorový úhel svazku|\Omega_B=\pi\theta_1\theta_2/(4\ln2)|Gaussovský svazek, obě šířky FWHM v radiánech.
area|Efektivní plocha antény|A_e=\eta\pi D^2/4|Kruhová apertura s účinností η.
gain|Zisk antény|G=4\pi A_e/\lambda^2|Lineární zisk vůči izotropnímu zářiči.
sefd|Ekvivalentní tok systému|\mathrm{SEFD}=2k_BT_{\rm sys}/A_e|Pro nepolarizovaný zdroj, v SI.
noise|Radiometrická rovnice|\sigma_T=T_{\rm sys}/\sqrt{N_{\rm pol}\Delta\nu t}|Ideální nezávislé polarizace a bílý šum.
baseline|Počet základen|N_b=N(N-1)/2|N antén bez autokorelací.
pulse|Střída pulzaru|D=W/P|Šířka pulzu dělená periodou.
#gravity|Obecná relativita|General relativity
efe|Einsteinovy rovnice|G_{\mu\nu}+\Lambda g_{\mu\nu}=8\pi G T_{\mu\nu}/c^4|Geometrie prostoročasu souvisí s energií a hybností.
tensor|Einsteinův tenzor|G_{\mu\nu}=R_{\mu\nu}-Rg_{\mu\nu}/2|R je skalární křivost.
conn|Christoffelovy symboly|\Gamma^i_{jk}=\tfrac12g^{il}(\partial_jg_{lk}+\partial_kg_{lj}-\partial_lg_{jk})|Levi-Civitova konexe.
geo|Geodetická rovnice|\ddot x^\mu+\Gamma^\mu_{\alpha\beta}\dot x^\alpha\dot x^\beta=0|Tečky označují derivace podle afinního parametru.
prec|Posun periapsidy|\Delta\omega\simeq6\pi GM/[ac^2(1-e^2)]|Radiány za oběh ve slabém poli.
area|Plocha Schwarzschildova horizontu|A=16\pi G^2M^2/c^4|Nerotující nenabitá černá díra.
entropy|Entropie horizontu|S=k_B A/(4\ell_P^2)|V Planckových plochách.
surf|Povrchová gravitace horizontu|\kappa=c^4/(4GM)|Schwarzschildovo řešení v SI.
shadow|Kritický impaktní parametr|b_c=3\sqrt3 GM/c^2|Pro světlo z nekonečna v nerotujícím poli.
time|Vypaření černé díry|t\simeq5120\pi G^2M^3/(\hbar c^4)|Idealizovaný odhad bez akrece a korekcí spektra.
#sr|Speciální relativita|Special relativity
boost|Lorentzova transformace polohy|x'=\gamma(x-vt)|Pohyb druhé soustavy ve směru x.
time|Lorentzova transformace času|t'=\gamma(t-vx/c^2)|Počátky splývají v čase nula.
p|Relativistická hybnost|p=\gamma mv|Pro nenulovou klidovou hmotnost.
rapid|Rapidita|\eta=\operatorname{artanh}(v/c)|Při kolineárních transformacích se sčítá.
aberr|Aberace světla|\cos\theta'=(\cos\theta-\beta)/(1-\beta\cos\theta)|Směr šíření fotonu vůči ose transformace.
jet|Dopplerův faktor výtrysku|\delta=[\gamma(1-\beta\cos\theta)]^{-1}|θ je úhel rychlosti k pozorovateli.
super|Zdánlivá nadsvětelná rychlost|\beta_{\rm app}=\beta\sin\theta/(1-\beta\cos\theta)|Projekce a rozdíl dob letu světla.
four|Čtyřrychlost|U^\mu=\gamma(c,\mathbf v)|Derivace čtyřpolohy podle vlastního času.
mass|Invariantní hmotnost soustavy|M^2c^4=(\sum E_i)^2-c^2(\sum\mathbf p_i)^2|Sčítej vektory hybností.
causal|Mez velikosti proměnného zdroje|R\lesssim c\Delta t_{\rm obs}\delta/(1+z)|Pro koherentní změnu jasnosti, δ je Dopplerův faktor.
#gwaves|Binární zdroje|Binary sources
sym|Symetrický poměr hmotností|\eta=m_1m_2/(m_1+m_2)^2|Nejvýše čtvrtina.
lum|Výkon gravitačních vln|P=32G^4\mu^2M^3/(5c^5a^5)|Kruhová dráha, redukovaná μ a celková M.
merge|Čas do splynutí|t_c=5c^5a^4/(256G^3\mu M^2)|Kvadrupólová aproximace pro kruhovou dráhu.
strain|Amplituda gravitační vlny|h_0=4(G\mathcal M)^{5/3}(\pi f)^{2/3}/(c^4D)|Čelní pohled na blízkou kruhovou dvojici.
isco|Frekvence vln u ISCO|f=c^3/(6^{3/2}\pi GM)|Testovací částice u nerotující černé díry.
mass|Hmotnostní funkce dvojhvězdy|f(M)=PK_1^3(1-e^2)^{3/2}/(2\pi G)|K₁ je poloamplituda radiální rychlosti.
ratio|Poměr hmotností ze spektra|m_2/m_1=K_1/K_2|Obě složky ve stejném sklonu.
sep|Úhlová poloosa na obloze|a_{\rm AU}=\alpha_{\rm arcsec}d_{\rm pc}|Po opravě projekce.
roche|Eggletonův Rocheův lalok|R_L/a=\frac{0.49q^{2/3}}{0.6q^{2/3}+\ln(1+q^{1/3})}|q je hmotnost sledované složky dělená hmotností průvodce.
ecl|Hloubka úplného zákrytu|\delta=F_2/(F_1+F_2)|Druhá složka zcela zmizí bez třetího světla.
#cosmos|Vývoj vesmíru|Cosmic evolution
acc|Zrychlení expanze|\ddot a/a=-4\pi G(\rho+3P/c^2)/3|Včetně vakuové energie v celkové hustotě a tlaku.
cont|Kosmická kontinuita|\dot\rho=-3H(\rho+P/c^2)|Homogenní izolovaná složka.
e|Expanzní funkce|E^2=\Omega_r(1+z)^4+\Omega_m(1+z)^3+\Omega_k(1+z)^2+\Omega_\Lambda|Dnešní parametry, kosmologická konstanta.
flat|Podmínka plochosti|\Omega_m+\Omega_r+\Omega_\Lambda=1|Při zanedbání dalších složek.
age|Věk v rudém posuvu|t(z)=\int_z^\infty\frac{dz'}{(1+z')H(z')}|Model s počátkem ve velkém třesku.
mat|Expanze při převaze hmoty|a\propto t^{2/3}|Plochý vesmír bez tlaku.
rad|Expanze při převaze záření|a\propto t^{1/2}|Zanedbatelná křivost a vakuum.
vac|De Sitterova expanze|a=a_i e^{H(t-t_i)}|Konstantní kladné H.
eq|Rovnost hmoty a záření|1+z_{\rm eq}=\Omega_m/\Omega_r|Z dnešních hustotních parametrů.
vol|Komovující objemový prvek|dV_c/(dz\,d\Omega)=cD_M^2/H(z)|Na jednotku rudého posuvu a steradián.
#galaxies|Galaktická dynamika|Galactic dynamics
exp|Exponenciální disk|\Sigma(R)=\Sigma_0 e^{-R/R_d}|R je vzdálenost v rovině disku.
disk|Hmotnost exponenciálního disku|M=2\pi\Sigma_0R_d^2|Integrace do nekonečna.
sersic|Sérsicův profil|I(R)=I_e\exp\{-b_n[(R/R_e)^{1/n}-1]\}|Rₑ obsahuje polovinu světla v projekci.
nfw|Profil NFW|\rho=\rho_s/[x(1+x)^2]|x je poloměr v jednotkách škálového poloměru.
conc|Koncentrace hala|c_{200}=R_{200}/r_s|Uveď referenční hustotu pro definici okraje.
halo|Hmotnost uvnitř R₂₀₀|M_{200c}=800\pi\rho_c R_{200c}^3/3|Střední hustota je 200krát kritická.
ep|Epicyklická frekvence|\kappa^2=R\,d\Omega^2/dR+4\Omega^2|Malé radiální poruchy kruhové dráhy.
q|Toomreho parametr plynu|Q=c_s\kappa/(\pi G\Sigma)|Pro tenký disk Q pod jednou znamená lokální osovou nestabilitu.
a|Oortova konstanta A|A=(v/R-dv/dR)/2|Místní smyk rotační křivky.
b|Oortova konstanta B|B=-(v/R+dv/dR)/2|Při ploché rotační křivce je B záporné.
#lens|Gravitační čočky|Gravitational lensing
lens|Rovnice tenké čočky|\boldsymbol\beta=\boldsymbol\theta-\boldsymbol\alpha|α je redukovaný odklon.
crit|Kritická plošná hustota|\Sigma_c=c^2D_s/(4\pi GD_lD_{ls})|Použij úhlové vzdálenosti.
conv|Konvergence|\kappa=\Sigma/\Sigma_c|Lokální bezrozměrná plošná hustota.
mag|Znaménkové zvětšení|\mu=[(1-\kappa)^2-\gamma^2]^{-1}|γ je velikost smyku.
weak|Redukovaný smyk|g=\gamma/(1-\kappa)|Pozorovaná deformace v režimu slabého čočkování.
images|Obrazy bodové čočky|\theta_\pm=(\beta\pm\sqrt{\beta^2+4\theta_E^2})/2|Dvě polohy na ose zdroje.
amp|Zesílení mikročočky|A=(u^2+2)/(u\sqrt{u^2+4})|Bodový zdroj, u v Einsteinových poloměrech.
cross|Doba průchodu Einsteinovým poloměrem|t_E=\theta_E/\mu_{\rm rel}|μ je relativní vlastní pohyb.
track|Přímá trajektorie mikročočky|u^2=u_0^2+[(t-t_0)/t_E]^2|Bez paralaxy a zrychlení.
sis|Einsteinův prstenec izotermální sféry|\theta_E=4\pi(\sigma_v/c)^2D_{ls}/D_s|Singulární izotermální model.
#statistics|Statistika měření|Measurement statistics
mean|Vážený průměr|\bar x=\sum w_i x_i/\sum w_i|Pro nezávislé chyby vol váhy jako převrácené rozptyly.
err|Chyba váženého průměru|\sigma_{\bar x}=(\sum\sigma_i^{-2})^{-1/2}|Nezávislá měření stejné veličiny.
var|Výběrový rozptyl|s^2=\sum(x_i-\bar x)^2/(n-1)|Nestranný odhad pro nezávislý shodně rozdělený výběr.
prop|Šíření nejistot|\sigma_f^2\simeq\nabla f^T C\nabla f|Linearizace s kovarianční maticí C.
chi|Chí kvadrát|\chi^2=\sum[(y_i-f_i)/\sigma_i]^2|Nekorelovaná měření.
red|Redukovaný chí kvadrát|\chi_\nu^2=\chi^2/(N-p)|Lineární model s p nezávislými parametry.
poisson|Poissonovo rozdělení|P(k)=e^{-\lambda}\lambda^k/k!|Počet nezávislých událostí s očekáváním λ.
bayes|Bayesova věta|P(A\mid B)=P(B\mid A)P(A)/P(B)|Při nenulové pravděpodobnosti B.
corr|Pearsonova korelace|r=s_{xy}/(s_xs_y)|Obě veličiny musí mít nenulový rozptyl.
aic|Akaikeho kritérium|\mathrm{AIC}=2p-2\ln L_{\max}|Porovnej modely nad stejnými daty, nižší hodnota je výhodnější.
#signal|Analýza signálu|Signal analysis
dft|Diskrétní Fourierova transformace|X_k=\sum_{n=0}^{N-1}x_n e^{-2\pi i kn/N}|Pravidelně vzorkovaná časová řada.
inv|Inverzní transformace|x_n=N^{-1}\sum_{k=0}^{N-1}X_k e^{2\pi i kn/N}|Normalizace pouze v inverzní transformaci.
bin|Frekvenční krok|\Delta f=1/(N\Delta t)|N vzorků s rozestupem Δt.
parse|Parsevalova rovnost|\sum_n\lvert x_n\rvert^2=N^{-1}\sum_k\lvert X_k\rvert^2|Pro nenormalizovanou dopřednou DFT.
hann|Hannovo okno|w_n=\tfrac12[1-\cos(2\pi n/(N-1))]|Symetrické okno omezuje prosakování spektra.
conv|Diskrétní konvoluce|y_n=\sum_m x_m h_{n-m}|Odezva lineárního časově invariantního systému.
ac|Autokorelace|R(\tau)=\langle x(t)x(t+\tau)\rangle|Reálný stacionární signál.
phase|Fázové skládání|\phi=\operatorname{frac}[(t-t_0)/P]|Porovnávej cykly proměnné hvězdy.
q|Činitel jakosti|Q=f_0/\Delta f|Šířka výkonového píku v polovině maxima.
alias|Aliasová frekvence|f_a=\lvert f-kf_s\rvert|Vol celé k tak, aby výsledek ležel v Nyquistově pásmu.
#optical|Geometrická optika|Geometrical optics
snell|Snellův zákon|n_1\sin\theta_1=n_2\sin\theta_2|Úhly měř od normály.
lens|Zobrazovací rovnice|1/f=1/a+1/b|Tenká čočka, reálné vzdálenosti kladné.
mag|Příčné zvětšení|m=-b/a|Záporné znaménko označuje převrácení.
lensmaker|Výrobní rovnice čočky|1/f=(n-1)(1/R_1-1/R_2)|Tenká čočka ve vzduchu se znaménkovými poloměry.
mirror|Ohnisko kulového zrcadla|f=R/2|Paprsky blízko optické osy.
brew|Brewsterův úhel|\tan\theta_B=n_2/n_1|Pro průhledná nemagnetická prostředí.
tir|Mezní úhel úplného odrazu|\sin\theta_c=n_2/n_1|Pouze při přechodu do opticky řidšího prostředí.
grating|Difrakční mřížka|d\sin\theta=m\lambda|Kolmý dopad a celočíselný řád m.
res|Rozlišovací schopnost mřížky|R=mN|N osvětlených vrypů v kladném řádu m.
malus|Malusův zákon|I=I_0\cos^2\theta|Lineárně polarizované světlo za ideálním analyzátorem.
#astrochem|Mezihvězdná látka|Interstellar medium
column|Sloupcová hustota|N=\int n\,ds|Počet částic na jednotku plochy.
em|Emisní míra|\mathrm{EM}=\int n_e^2\,dl|Citlivá na husté oblasti ionizovaného plynu.
rec|Rekombinační čas|t_{\rm rec}=1/(\alpha_B n_e)|Vodíkové plazma, případ B.
strom|Strömgrenův poloměr|R_S=(3Q/4\pi\alpha_B n_H^2)^{1/3}|Čistý homogenní vodík, Q je počet ionizujících fotonů za sekundu.
ion|Ionizační parametr|U=Q/(4\pi r^2 n_H c)|Bodový zdroj bez útlumu před oblakem.
cool|Doba chladnutí|t_{\rm cool}=3nk_BT/(2n_e n_i\Lambda)|Opticky tenký monoatomární plyn bez ohřevu.
metal|Metalicita železa|[\mathrm{Fe/H}]=\log_{10}\frac{(n_{\rm Fe}/n_H)_\star}{(n_{\rm Fe}/n_H)_\odot}|Hodnota −1 značí desetinu slunečního poměru.
dust|Hmotnost prachu|M_d=F_\nu D^2/[\kappa_\nu B_\nu(T)]|Blízký opticky tenký izotermální zdroj.
vir|Viriálový parametr oblaku|\alpha_{\rm vir}=5\sigma_v^2R/(GM)|Homogenní koule s jednorozměrnou disperzí rychlostí.
sfr|Doba vyčerpání plynu|t_{\rm dep}=M_{\rm gas}/\mathrm{SFR}|Při konstantní tvorbě hvězd bez přítoku a recyklace.
`;

export const handbookTopics:Record<string,{id:string;en:string}>={};
let group="",prefix="";
export const handbook=source.trim().split("\n").flatMap(row=>{
 const [key,title,equation,back]=row.split("|");
 if(key.startsWith("#")){
  prefix=key.slice(1);group=title;
  handbookTopics[group]={id:prefix,en:equation};
  return [];
 }
 return [{id:prefix+"-"+key,title,equation,back,group}];
});
