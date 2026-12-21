# Super Information Theory (Versions 83–84): Supplementary Research Collections

Micah Blumberg · Self Aware Networks Research Institute · [ORCID](https://orcid.org/0009-0004-5175-9532)

**7 December 2026 research snapshot · 21 December 2026 public edition**

Read the [SIT 83 R4.1 collection](https://doi.org/10.5281/zenodo.25284301) and [SIT 84: Reciprocal Evolution](https://doi.org/10.5281/zenodo.25476777) alongside the earlier technical work. Start with C01 for the formal argument, C02 for galaxy tests or C05 to check the numerical examples.

| Download ZIP | Paper numbers | Files incl. guides |
|---|---|---:|
| [C01 · Mathematical foundations and formal verification](SIT83-84-C01-Mathematics-and-Formal-Verification-20261221.zip) | 01, 03, 11, 13 | 167 |
| [C02 · Galactic dynamics and astrophysical tests](SIT83-84-C02-Galactic-Dynamics-20261221.zip) | 02, 04, 05, 06, 07, 09, 12 | 35 |
| [C03 · Condensation-dependent dark matter: Island B](SIT83-84-C03-Condensation-and-Island-B-20261221.zip) | 15 | 10 |
| [C04 · Cosmology and temporal dark energy](SIT83-84-C04-Cosmology-and-Dark-Energy-20261221.zip) | 08, 10 | 10 |
| [C05 · Computational replication and verification](SIT83-84-C05-Computational-Replication-20261221.zip) | 14 | 30 |

### Reading the editions

The five volumes cover Papers 01–15. Fourteen papers appear with their historical PDF and LaTeX source. Paper 01 also matches the later PDF byte for byte. Paper 04 is included as a separately labelled R4.1 reading copy. Each volume maps its papers to the [R4.1 reader ZIP](https://osf.io/3vsar/files/osfstorage/6b226a743237d2fce3fea46c) by filename and hash. The December 7 snapshot predates the [final SIT 84 preprint](https://osf.io/3vsar/files/osfstorage/6b28d9cf22e358536ff9178c); these collections are not the final manuscript's simulation archive.

### How to verify

1. Match each ZIP to [SHA256SUMS.txt](SHA256SUMS.txt). For example, use `Get-FileHash -Algorithm SHA256` on Windows or `shasum -a 256` on macOS with the downloaded filename.
2. Extract each ZIP into its own folder. Read `README.md` and run `python verify.py` inside that folder. Verification does not run research code.
3. For a numerical cross-check, C05 contains the five portable solvers from C01–C03 with a common runner. For formal checks, C01 includes the Lean library, build configuration and axiom audit. The exploratory listings in C03–C04 document earlier calculations and are separate from the portable suite.

**Citation:** Blumberg, M. (2026). *Super Information Theory (Versions 83–84): Supplementary Research Collections*. Self Aware Networks Research Institute. Identify the volume code and public edition when citing a file.
