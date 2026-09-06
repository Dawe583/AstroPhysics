> Imported from the private Strawberry research workspace. Treat web-derived material as research notes; verify claims against the cited primary source.

# University-Level Astrophysics Curriculum Research

Status: Best effort — gaps noted below. Source universe searched: MIT OpenCourseWare and university catalogs/syllabi; NASA/IPAC/HEASARC/STScI/MAST/NASA Astrobiology; ESA/ESO; GWOSC/LIGO; Astropy/yt; arXiv reviews; OpenStax. Checked 6 Sep 2026 (Europe/Prague).

## Recommended sequence (BSc → early graduate)

**Prerequisite layer (1–2 semesters):** calculus through multivariable calculus, linear algebra, ODE/PDEs, probability/statistics, classical mechanics, electromagnetism, thermodynamics/statistical mechanics, introductory quantum mechanics, and Python/Linux/Git. Use OpenStax *Astronomy 2e* as a readable survey and MIT 8.901/8.902 as the quantitative target.

**Core astrophysics (semesters 3–5):**
1. Radiative processes and observational methods (blackbody/Planck, radiative transfer, spectroscopy, photometry, detectors, error propagation).
2. Stellar structure/evolution and nucleosynthesis.
3. Galactic dynamics and interstellar medium.
4. Exoplanets/planet formation and astrobiology.
5. General relativity, compact objects, black holes, and accretion.
6. Cosmology and structure formation.

**Methods/project layer (semesters 5–8, interleaved):**
7. Computational astrophysics (ODE/PDE, N-body, hydro/MHD, radiative transfer, simulation analysis).
8. Astrostatistics/astroinformatics (likelihood, Bayesian inference, censored data, time series, selection effects, ML with calibration).
9. Observational astronomy/instrumentation lab (telescope/CCD, calibration, spectroscopy, proposal and observing run).
10. Gravitational-wave astronomy.
11. High-energy astrophysics.
12. Plasma/space physics.
13. Research capstone: one reproducible project using an open mission archive and an uncertainty-aware paper/poster.

A sensible workload is 2–3 core theory courses plus one data/lab/project course per term; do not put GR, MHD, and Bayesian inference in the same first methods term.

## Core equations to thread across the curriculum

- **Radiative transfer:** dI_nu/ds = -alpha_nu I_nu + j_nu; source function S_nu = j_nu/alpha_nu. Planck law B_nu(T) = 2h nu^3/c^2 [exp(h nu/kT)-1]^-1; Stefan–Boltzmann F = sigma T^4.
- **Stellar structure:** dm/dr = 4 pi r^2 rho; dP/dr = -Gm rho/r^2; dL/dr = 4 pi r^2 rho epsilon; dT/dr = -3 kappa rho L/(64 pi sigma_SB r^2 T^3) in radiative transport. Add equation of state, opacity, nuclear reaction network, and convection criterion. MIT provides a dedicated stellar-structure note: https://ocw.mit.edu/courses/8-282j-introduction-to-astronomy-spring-2006/resources/stellar_struct/ and stellar-evolution lecture PDF: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/resources/mit8_902_f23_lec08_pdf/.
- **Exoplanets:** transit depth delta F/F approximately (R_p/R_star)^2; Kepler's third law P^2 = 4 pi^2 a^3/[G(M_star+M_p)]; radial-velocity semi-amplitude K scales as (2 pi G/P)^(1/3) M_p sin i/(M_star+M_p)^(2/3)/sqrt(1-e^2). Use NASA archive light curves and TESS/Kepler catalogs.
- **Galaxies/dynamics:** Poisson equation nabla^2 Phi = 4 pi G rho; circular velocity v_c^2 = R dPhi/dR; collisionless Boltzmann equation and Jeans equations. MIT 8.902 notes directly cover potential-density pairs, orbits, phase space, stability, and galaxy evolution.
- **Black holes/accretion:** Schwarzschild radius r_s=2GM/c^2; Keplerian disk Omega=(GM/R^3)^(1/2); L approximately eta dot(M)c^2; Eddington luminosity L_Edd=4 pi GM m_p c/sigma_T. Use accretion-disk review https://arxiv.org/abs/2201.07262 and black-hole binary lecture notes https://arxiv.org/abs/1807.11489.
- **Cosmology:** Friedmann H^2 = (8 pi G/3)rho - kc^2/a^2 + Lambda c^2/3; continuity d rho/dt + 3H(rho+p/c^2)=0; redshift 1+z=a_0/a. Add linear perturbation growth, CMB angular power spectrum, BBN, and halo mass functions. MIT 8.942 and 8.902 are strong course anchors.
- **Gravitational waves:** strain h_ij^TT; leading quadrupole inspiral chirp depends on chirp mass M_c; characteristic amplitude h approximately (4G^(5/3)/c^4)(pi f)^(2/3) M_c^(5/3)/D. Student derivation should include matched filtering and PSD/noise, not only source physics.
- **High-energy:** synchrotron critical frequency nu_c proportional to gamma^2 B; inverse-Compton characteristic photon energy proportional to gamma^2 h nu; thermal bremsstrahlung emissivity scales roughly n_e n_i T^(1/2); X-ray spectral fitting uses Poisson likelihood/C-statistic.
- **Plasma/space:** ideal MHD induction equation dB/dt = nabla x (v x B) + eta nabla^2 B; Alfvén speed v_A=B/sqrt(mu_0 rho); plasma beta = p_gas/p_mag; reconnection and kinetic scales motivate MMS/Cluster data work.
- **Computation:** N-body acceleration d^2 r_i/dt^2 = -G sum_{j not equal i} m_j(r_i-r_j)/|r_i-r_j|^3; hydro conservation laws; radiative-transfer formal solution; convergence and dimensional analysis are graded deliverables.
- **Astrostatistics:** Bayes p(theta|D) proportional p(D|theta)p(theta); Gaussian and Poisson likelihoods; posterior predictive checks; hierarchical model for population/selection effects; Lomb–Scargle/time-series methods; false-discovery and completeness/reliability for surveys.

## Track cards: outcomes, labs/projects, and best sources

### 1. Stellar structure, evolution, and nucleosynthesis
**Sequence:** hydrostatic equilibrium + EOS → radiative/conductive transport and convection → nuclear networks → pre-main sequence/main sequence → red giants, degeneracy, white dwarfs → supernovae, remnants, chemical evolution and asteroseismology.

**Lab/project:** integrate a simple stellar-structure polytrope; compare mass–luminosity and HR diagrams for a cluster; infer age/metallicity from isochrones; reproduce asteroseismic scaling relations; use a public stellar catalog and explicitly propagate parallax/photometric uncertainties.

**Sources:** MIT 8.901 Astrophysics I (graduate course overview; structure/evolution, galactic dynamics, dark matter; problem sets): https://ocw.mit.edu/courses/8-901-astrophysics-i-spring-2006/ . MIT stellar-structure note: https://ocw.mit.edu/courses/8-282j-introduction-to-astronomy-spring-2006/resources/stellar_struct/ . Stellar evolution review: https://arxiv.org/abs/1711.04461 .

Quality: MIT OCW is a primary university course archive; arXiv review is pedagogical but not a substitute for a current stellar-code manual.

### 2. Exoplanets and planetary systems
**Sequence:** planet formation/disks → transit, RV, microlensing, direct imaging → detection bias/completeness → interiors and atmospheres → JWST/high-resolution spectroscopy → habitability and population inference.

**Lab/project:** detrend and fit a TESS/Kepler transit; estimate R_p/R_star and uncertainty; compare transit and RV constraints; reproduce a completeness/reliability plot; retrieve a MAST or Exoplanet Archive spectrum/light curve via astroquery.

**Sources:** NASA Exoplanet Archive data directory, with planetary systems, stellar hosts, atmospheric spectroscopy, Kepler/K2/TESS tables, and transit/microlensing/direct-imaging data: https://exoplanetarchive.ipac.caltech.edu/docs/data.html . NASA archive home: https://exoplanetarchive.ipac.caltech.edu/ . Planet-formation lecture notes (University of Colorado lectures): https://arxiv.org/abs/astro-ph/0701485 . JWST-era atmospheric review: https://arxiv.org/abs/2404.15430 .

Quality: NASA/IPAC archive is first-party curated data; arXiv reviews provide context and equations; archive tables are live and should be version/date-stamped in student reports.

![NASA Exoplanet Archive banner](https://exoplanetarchive.ipac.caltech.edu/images/nsted_banner.jpg)

### 3. Galaxies, galactic dynamics, and the interstellar medium
**Sequence:** observations and morphology → potential-density pairs/orbits → phase-space and Jeans equations → disk stability and relaxation → star formation/ISM → chemical evolution → dark matter, galaxy assembly, AGN feedback.

**Lab/project:** fit a rotation curve and compare baryonic vs dark-matter models; estimate a galaxy's mass-to-light ratio; classify morphology; measure a spectral line or color–magnitude relation from an archive; compare a simple analytic model with a cosmological simulation.

**Sources:** MIT 8.902 full lecture compendium PDF: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/mit8_902_f23_lec_full.pdf . Individual topic list: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/lists/lecture-notes/ . Galaxy-formation review: https://arxiv.org/abs/astro-ph/0605212 . Cosmological-simulation review: https://arxiv.org/abs/1909.07976 .

Quality: MIT notes are directly usable course material; reviews are good orientation but simulation subgrid physics is an active research area.

### 4. Black holes, compact objects, and accretion
**Sequence:** special/general relativity essentials → Schwarzschild/Kerr geometry at conceptual level → neutron-star/white-dwarf structure → accretion disks and jets → X-ray binaries/AGN → tidal disruption events and multimessenger links.

**Lab/project:** fit a thermal disk plus power law to an X-ray spectrum; estimate an Eddington ratio; model a binary's mass function; compare a black-hole shadow/ISCO scale calculation with an image or synthetic ray-trace.

**Sources:** Accretion-disk lecture notes: https://arxiv.org/abs/2201.07262 . Black-hole binary lecture notes with step-by-step derivations: https://arxiv.org/abs/1807.11489 . MIT 8.902 active galaxies and cosmology notes: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/lists/lecture-notes/ .

Quality: pedagogical arXiv notes; pair with GR and observational archive work rather than treating review formulas as code-ready prescriptions.

### 5. Cosmology and large-scale structure
**Sequence:** homogeneous/isotropic spacetimes → thermal history and BBN → inflation and perturbations → CMB anisotropies → dark matter/energy → linear growth and power spectrum → galaxies/weak lensing/BAO and parameter inference.

**Lab/project:** integrate Friedmann models and plot distance–redshift; fit a toy Hubble diagram; compute a matter power spectrum/halo mass function; inspect CMB maps or public catalog summary statistics; perform Bayesian parameter inference with mock data.

**Sources:** MIT 8.942 course: https://ocw.mit.edu/courses/8-942-cosmology-fall-2001/ . Readings/lecture notes: https://ocw.mit.edu/courses/8-942-cosmology-fall-2001/pages/readings/ . MIT 8.902 notes on cosmological principle, observations, inflation, perturbations, CMB, BBN and Lyman-alpha: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/lists/lecture-notes/ .

Quality: MIT OCW is authoritative course material; old course dates mean students should cross-check current cosmological parameter releases.

### 6. Gravitational-wave astronomy
**Sequence:** GR and wave propagation → detector response/interferometry → compact-binary waveforms → noise/PSD and matched filtering → parameter estimation → stochastic backgrounds, tests of GR, and multimessenger astronomy.

**Lab/project:** run GWOSC Quickview/Intro notebooks; download strain; whiten and bandpass; recover a binary-black-hole event using matched filtering; estimate chirp mass and compare with catalog values; document noise veto/false-alarm limitations.

**Sources:** GWOSC tutorials with Quickview, Intro, noise guide, binary-black-hole event tutorial, inspiral and strain-download exercises: https://gwosc.org/tutorials . Free workshop platform: https://learn.gwosc.org/ . LIGO data-use page explicitly notes tutorials, metadata, and software for teaching: https://www.ligo.caltech.edu/page/ligo-data .

Quality: LIGO/GWOSC is first-party data and software; workshop lesson counts and event totals are time-sensitive, so date the release used.

![GWOSC learning-path icon](https://gwosc.org/static/images/path/learning-path-icon.png)

### 7. High-energy astrophysics (X-ray/gamma-ray/particles)
**Sequence:** radiation processes → detectors and response matrices → X-ray imaging/spectroscopy/timing → gamma-ray source populations → jets, pulsars, GRBs, cosmic rays and neutrinos → multimessenger interpretation.

**Lab/project:** CIAO/Chandra image and spectrum reduction; fit thermal/nonthermal models; compute a hardness ratio/light curve; query Fermi 4FGL-DR3; compare spectral energy distributions across bands; estimate a Poisson detection significance while accounting for trials.

**Sources:** Chandra CIAO, beginner X-ray primer, quick-start and analysis guides: https://cxc.harvard.edu/ciao/ . Direct primer PDF: https://cxc.harvard.edu/cdo/xray_primer.pdf . NASA Fermi LAT 4FGL-DR3 catalog (50 MeV–1 TeV; FITS/XML, BROWSE table, scripts, light curves): https://fermi.gsfc.nasa.gov/ssc/data/access/lat/12yr_catalog . NASA educator lesson plans: https://imagine.gsfc.nasa.gov/educators/ .

Quality: Chandra/CIAO and Fermi are mission-team resources and data; calibration and software versions change, so record versions.

### 8. Plasma astrophysics and space physics
**Sequence:** kinetic theory → fluid/MHD equations → waves and instabilities → magnetic reconnection/shocks/turbulence → solar wind/magnetosphere → disks/jets and cosmic plasmas; introduce kinetic simulations after MHD.

**Lab/project:** use MMS four-spacecraft fields/particle data to identify a reconnection event; use THEMIS to relate solar-wind forcing to auroral/magnetic perturbations; estimate Alfvén speed, plasma beta and Poynting flux; compare MHD prediction with measured fields.

**Sources:** NASA MMS mission and science: https://mms.gsfc.nasa.gov/ and https://mms.gsfc.nasa.gov/science.html . Open MMS Science Data Center: https://lasp.colorado.edu/mms/sdc/public/ . ESA Cluster Science Archive (Cluster 2000–2024, Double Star 2004–2008): https://csa.esac.esa.int/csa-web/ . THEMIS overview and open observations/software: https://themis.igpp.ucla.edu/overview_data.shtml .

Quality: NASA/ESA mission archives are primary data; documentation, coordinate conventions, and calibration must be read before interpreting a student plot.

### 9. Astrobiology, habitability, and biosignatures
**Sequence:** origin/evolution of life → extremophiles and planetary environments → habitability models → geochemical/atmospheric biosignatures → false positives and agnostic life detection → mission sampling/planetary protection → Bayesian evidence and decision theory.

**Lab/project:** build a toy atmospheric transmission spectrum; model equilibrium temperature and energy balance; compare candidate biosignature gases under abiotic scenarios; design a life-detection decision tree with explicit priors/false-positive controls; analyze public Mars/asteroid/sample-return mission context.

**Sources:** NASA Astrobiology portal (migration notice points to current NASA Science portal; education, resources, and life-detection links): https://astrobiology.nasa.gov/ . NASA Education resources: https://astrobiology.nasa.gov/education/ . Use NASA's current landing page after migration when available: https://science.nasa.gov/astrobiology/ (page was still loading during extraction, so verify live before citing in a syllabus).

Quality: NASA portal is first-party and broad, but many pages are outreach rather than peer-reviewed curriculum. Pair with primary mission papers and an astrobiology text/review; do not infer life from a single candidate biosignature.

### 10. Observational astronomy and instrumentation
**Sequence:** coordinates/time systems → optics and telescope design → CCD/CMOS detectors and noise → calibration (bias/dark/flat, astrometry, photometric standards) → imaging/photometry → spectroscopy and resolution → observing proposal, queue/remote observing, reduction and reproducibility.

**Lab/project:** operate or simulate a telescope/CCD run; reduce bias/dark/flat frames; make a calibrated light curve; determine a variable-star period; obtain a spectrum and measure line wavelengths/velocities; write a mini observing proposal with S/N and exposure-time calculation.

**Sources:** ESO spectroscopy explainer: https://www.eso.org/public/teles-instr/technology/spectroscopy . University of Hawai'i Observational Astronomy Lab (optical/near-IR, error analysis, image processing, prerequisites): https://student.ifa.hawaii.edu/undergrad/courses/undergraduate-astronomy-courses/ . University of West Georgia course description (telescope, CCD, photometric/spectroscopic instrumentation, statistics/error analysis, two observatory projects): https://www.westga.edu/academics/course_details.php?course=ASTR-3133 . ESO La Silla observing-school project PDF (galaxy photometry): https://www.eso.org/sci/publications/messenger/archive/no.180-jun20/messenger-no180-46-49.pdf .

Quality: ESO and university syllabi are concrete but local facility details vary; student lab should separate instrument-specific procedures from transferable principles.

![ESO spectroscopy overview](https://www.eso.org/public/archives/images/screen/eso9928a.jpg)

### 11. Computational astrophysics
**Sequence:** numerical precision/version control → ODE/PDE integration → N-body and tree/PM methods → hydrodynamics and shocks → MHD → radiative transfer → stellar/galaxy/cosmological simulations → scalable analysis, uncertainty and reproducibility.

**Lab/project:** implement a leapfrog two-body/N-body integrator; test convergence and energy/angular-momentum error; analyze an Enzo/IsolatedGalaxy dataset; create a volume rendering and explain transfer-function choices; compare resolution and timestep effects; package the project in a reproducible environment.

**Sources:** MIT 8.902 includes a dedicated numerical project and problem sets: https://ocw.mit.edu/courses/8-902-astrophysics-ii-fall-2023/pages/numerical-project/ . yt volume-rendering tutorial (ray casting, radiative-transfer mapping, Enzo/isolated-galaxy examples, MPI/OpenMP notes): https://yt-project.org/doc/visualizing/volume_rendering.html . yt tutorial notebook: https://yt-project.org/doc/visualizing/Volume_Rendering_Tutorial.html . Galaxy simulation review: https://arxiv.org/abs/1909.07976 .

Quality: MIT/yt are directly usable educational/code resources; simulation results are model-dependent, and visualization is not a substitute for quantitative diagnostics.

### 12. Astrostatistics and astroinformatics
**Sequence:** probability and distributions → measurement error/heteroscedasticity → least squares and maximum likelihood → Poisson point processes and censored/truncated samples → Bayesian inference/MCMC → hierarchical population models and selection effects → time series/spatial statistics → survey systematics and ML with validation.

**Lab/project:** fit a transit or light curve with a likelihood and posterior predictive check; compare Gaussian vs Poisson models; estimate a population rate with selection effects; use Lomb–Scargle on irregular cadence; cross-match catalogs with coordinate uncertainties; report calibration, completeness, false positives and multiple testing.

**Sources:** Feigelson & Babu review, *Statistical Methods for Astronomy* (least squares, maximum likelihood, Bayesian inference): https://arxiv.org/abs/1205.2064 and PDF https://arxiv.org/pdf/1205.2064 . Feigelson review on astronomy-specific challenges (measurement error, censoring/truncation, time series, Poisson processes): https://arxiv.org/abs/0903.0416 . Practical Bayesian inference review: https://arxiv.org/abs/2302.04703 . Astropy statistics docs (robust, circular, confidence, spatial/adaptive tools): https://docs.astropy.org/en/stable/stats/index.html . Learn Astropy tutorials, including coordinate transformations and catalog cross-matching: https://learn.astropy.org/ and https://learn.astropy.org/tutorials/index-coordinates.html .

Quality: arXiv reviews are peer-oriented pedagogical references; Astropy docs are official software docs. Forum resources such as ASAIP are useful for current discussion but should not substitute for a reviewed method or textbook.

![Astropy coordinate/cross-match tutorials](https://learn.astropy.org/_images/coordinate_2_00_00.png)

## Capstone menu (pick one)

1. **Transit + population inference:** TESS/Kepler light curves → detrending → transit model → posterior → completeness simulation.
2. **Galaxy rotation + simulation comparison:** public photometry/kinematics → mass model → compare to an N-body/hydro snapshot using yt.
3. **Compact-binary multimessenger:** GWOSC event strain → matched filter/chirp mass → Fermi/Chandra or public counterpart context → uncertainty-aware synthesis.
4. **Plasma reconnection:** MMS/Cluster event → coordinate transforms → fields/particles → MHD prediction vs kinetic-scale departures.
5. **Stellar archaeology:** Gaia-like catalog plus spectra/abundances → HR diagram/isochrones → chemical-evolution interpretation.

Minimum capstone rubric: research question; source/data provenance; equations and assumptions; code and environment; uncertainty/selection effects; validation test; figure/table; 2–4 page paper and reproducibility README.

## Evidence ledger and source-quality notes

| Resource | Evidence read | Quality/use | Access/result |
|---|---|---|---|
| MIT 8.901 | Course page states graduate stellar astrophysics, structure/evolution, galactic dynamics, dark matter; links to calendar, readings, problem sets | Primary university course archive | Read successfully |
| MIT 8.902 | Lecture list/full PDF includes galaxy dynamics, stellar/chemical evolution, active galaxies, cosmology, CMB, BBN, Lyman-alpha; numerical project link | Primary current-ish course notes/project | Read successfully |
| MIT 8.942 | Course description and linked syllabus/readings/assignments cover CMB, high-z galaxies, structure, inflation, nucleosynthesis | Primary university archive; dated 2001 | Read successfully |
| NASA Exoplanet Archive | Data page lists planetary systems, atmospheric spectroscopy, Kepler/K2/TESS, light curves, microlensing, imaging | First-party curated public archive | Read successfully |
| GWOSC/LIGO | Tutorials include notebooks, strain downloads, matched filtering, binary-black-hole and inspiral exercises; LIGO says resources support teaching | First-party data/tutorials | Read successfully |
| Fermi LAT | 4FGL-DR3 page gives 50 MeV–1 TeV catalog, FITS/XML/BROWSE, scripts, light curves | First-party mission archive | Read successfully |
| Chandra/CIAO | CIAO page gives primer PDF, intro threads, quick-start, analysis guides, Sherpa/DS9 | First-party analysis software/docs | Read successfully |
| MMS/Cluster/THEMIS | NASA/ESA pages state mission science and open data/archive access | First-party mission data | Read successfully |
| MAST/STScI | Archive page lists HST/JWST/TESS/Kepler/Roman, portal, exo.MAST, CasJobs, notebooks, cloud environment | First-party archive and educational tooling | Read successfully |
| OpenStax Astronomy 2e | Open textbook, PDF, CC BY-NC-SA, 1–2 semester intro scope | Open textbook; introductory, not graduate quantitative | Read successfully |
| ESO/university observing | ESO spectroscopy; Hawai'i and West Georgia syllabi describe telescope/CCD, imaging, spectroscopy and projects | Primary organization/university course descriptions; facility-specific | Read successfully |
| yt | Official docs describe volume rendering, ray casting, transfer functions, datasets, parallel analysis | Official open-source software docs | Read successfully |
| Astrostatistics | arXiv reviews cover likelihood/Bayesian methods and astronomy-specific errors/censoring/time series; Astropy docs cover stats and coordinate cross-match | Peer-oriented reviews + official software docs | Read successfully |
| NASA Astrobiology | Portal provides education/resources and migration notice; current NASA Science page was still loading on extraction | First-party but partly outreach and migration-sensitive | Portal read; current page needs live verification |

## Gaps / caveats

- This is a verified, bounded curriculum map—not a claim to exhaust every university or mission. I prioritized accessible first-party and open sources.
- NASA Astrobiology's current Science page could not be fully extracted because it was still loading; use the legacy portal/education links plus current NASA Science page after live verification.
- Chandra education landing page and HEASARC archive page were still loading in extraction, but CIAO, its primer, HEASoft, and NASA educator resources were readable and sufficient for a concrete lab path.
- Astropy's old `www.astropy.org/learn/tutorials.html` URL returned 404; current verified entry points are https://learn.astropy.org/ and https://docs.astropy.org/en/stable/.
- Some pages are live catalogs and software docs; freeze access dates, release/version numbers, checksums where relevant, and citation requirements in a real syllabus.
- Equations above are standard curriculum scaffolding synthesized from the cited course/review sources; for formal derivations, use the linked MIT/arXiv PDFs and require students to cite equation numbers/pages.
