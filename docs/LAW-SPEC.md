# LAW-SPEC: Germany 2026 Minijob (€603) & Midijob (€603.01–€2,000) Thresholds (`de-minijob-midijob`)

## 1. Metadata & Effective Window
- **App Slug**: `de-minijob-midijob`
- **Jurisdiction**: Germany (DE — Minijob-Zentrale / Bundesregierung)
- **Statute / Scheme**: SGB IV § 8 & § 20 (Effective 1 January 2026 — Statutory Min Wage €13.90/hr, Dynamic Minijob Limit €603.00/mo / €7,236/yr, & Midijob Übergangsbereich €603.01–€2,000.00/mo)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|---|
| S1 | Minijob-Zentrale (Deutsche Rentenversicherung Knappschaft-Bahn-See) | Minijob-Grenze 2026 (€603/Monat / €7.236/Jahr bei €13,90 Mindestlohn) & Übergangsbereich Midijob (€603,01–€2.000) | https://www.minijob-zentrale.de/DE/meta/aktuelles/aktuelles_node.html |
| S2 | Bundesregierung Deutschland | Gesetzlicher Mindestlohn 2026 (€13,90/Stunde ab 1. Januar 2026) | https://www.bundesregierung.de/breg-de/aktuelles/mindestlohn-steigt-2026 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyGrossEur` | number | `>= 0` | `603` | Regular monthly gross employment earnings in EUR. |

### 3.2 Core Statutory Constants (Effective 1 January 2026, S1, S2)
1. **2026 Statutory Minimum Wage**: **`€13.90/hour`**.
2. **2026 Minijob Ceiling (*Geringfügigkeitsgrenze*)**: **`€603.00/month`** (`€7,236.00/year`; max `43.38` hours/month at `€13.90/hr`).
3. **2026 Midijob (*Übergangsbereich*)**: **`€603.01 – €2,000.00/month`** (sliding reduced employee SV contributions; employer pays full share).
4. **Regular Full SV Employment**: **`> €2,000.00/month`**.

### 3.3 Exact Calculation Algorithm
```text
jobBand = (monthlyGrossEur <= 603.00) ? 'minijob' : ((monthlyGrossEur <= 2000.00) ? 'midijob' : 'regular')
annualMinijobCapEur = 7236.00
maxMinijobHoursAtMinWage = round2(603.00 / 13.90) # 43.38
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Monthly €556.00 <= €603 -> Minijob)**: `monthlyGrossEur=556, jobBand=minijob` (S1).
2. **Case 2 (Monthly €603.00 exact 2026 limit -> Minijob, annual cap €7,236.00)**: `monthlyGrossEur=603, jobBand=minijob, annualMinijobCapEur=7236` (S1).
3. **Case 3 (Monthly €603.01 -> Midijob Übergangsbereich)**: `monthlyGrossEur=603.01, jobBand=midijob` (S1).
4. **Case 4 (Monthly €2,000.00 exact upper Midijob boundary -> Midijob)**: `monthlyGrossEur=2000, jobBand=midijob` (S1).
5. **Case 5 (Monthly €2,001.00 -> Regular full SV; 2026 min wage €13.90/hr -> max 43.38 hrs/mo for Minijob)**: `monthlyGrossEur=2001, jobBand=regular, minWage2026=13.9, maxMinijobHoursAtMinWage=43.38` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Germany 2026 Minijob (€603/mo, €7,236/yr), Midijob (€603.01-€2,000), and €13.90/hr minimum wage across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B7 DE | `verified-enacted-in-force` | MATCH (LOW): app.js YEAR_PARAMS[2026] (minijobLimit=603, midijobMax=2000, minWage=13.90, safeHoursFloor=43.38) matches all 5 spot checks. | S1, S2 |
