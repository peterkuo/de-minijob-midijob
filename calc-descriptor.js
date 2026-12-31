'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "de-minijob-midijob",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DE",
    "jurisdiction": "DE-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Minijob-Zentrale (DRV Knappschaft-Bahn-See) / Bundesregierung",
    "officialUrl": "https://www.minijob-zentrale.de/DE/meta/aktuelles/aktuelles_node.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Berlin",
    "sources": [
      "S1: Minijob-Zentrale — Minijob-Grenze 2026 (€603/Monat / €7.236/Jahr bei €13,90 Mindestlohn) & Übergangsbereich Midijob (€603,01–€2.000), https://www.minijob-zentrale.de/DE/meta/aktuelles/aktuelles_node.html",
      "S2: Bundesregierung Deutschland — Gesetzlicher Mindestlohn 2026 (€13,90/Stunde ab 1. Januar 2026), https://www.bundesregierung.de/breg-de/aktuelles/mindestlohn-steigt-2026",
      "SGB IV § 8 & § 20 Abs. 2a (historical 2025 parameters retained for comparison: €556 limit, €12.82/h min wage, F=0.6683)"
    ],
    "exclusions": [
      "Excludes income tax (Lohnsteuer, Steuerklasse I–VI), church tax (Kirchensteuer), solidarity surcharge, and employer U1/U2/insolvency flat levies"
    ],
    "assumptions": [
      "Single regular monthly employment relationship; statutory public health insurance (GKV) standard split; output is SV-Netto before Lohnsteuer"
    ]
  },
  "ruleSets": [
    {
      "id": "de-minijob-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "de2025"
    },
    {
      "id": "de-minijob-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "de2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "gross",
      "type": "money",
      "min": "0",
      "max": "1500000",
      "default": "603.00",
      "privacy": "public",
      "required": true,
      "slider": true
    },
    {
      "id": "wage",
      "type": "money",
      "min": "0",
      "max": "30000",
      "default": "13.90",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rvExempt",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "pvMode",
      "type": "enum",
      "options": [
        "standard",
        "childless",
        "children2",
        "children3",
        "children4"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "kvZusatz",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "1000",
      "default": "2.90",
      "privacy": "public",
      "required": true
    },
    {
      "id": "sachsen",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "de-2026-minijob-603",
      "kind": "official",
      "values": {
        "gross": "603.00",
        "wage": "13.90",
        "rvExempt": true,
        "pvMode": "standard",
        "kvZusatz": "2.90",
        "sachsen": false
      }
    },
    {
      "id": "de-2026-midijob-1500",
      "kind": "synthetic",
      "values": {
        "gross": "1500.00",
        "wage": "18.00",
        "rvExempt": true,
        "pvMode": "standard",
        "kvZusatz": "2.90",
        "sachsen": false
      }
    },
    {
      "id": "de-2026-midijob-2000",
      "kind": "official",
      "values": {
        "gross": "2000.00",
        "wage": "20.00",
        "rvExempt": true,
        "pvMode": "standard",
        "kvZusatz": "2.90",
        "sachsen": false
      }
    }
  ],
  "params": {
    "de2026": {
      "taxYear": "2026",
      "minijobLimitCents": "60300",
      "midijobMaxCents": "200000",
      "midijobSpanCents": "139700",
      "minWageCents": "1390",
      "factorFBps": "6619",
      "annualMinijobCapCents": "723600",
      "bbgKvPvCents": "581250",
      "bbgRvAvCents": "845000",
      "rvFloorCents": "17500",
      "kvBaseAn20k": "1460",
      "rvAnRateBps": "930",
      "avAnRateBps": "130",
      "minijobKvAgPct": "13",
      "minijobRvAgPct": "15",
      "minijobRvTotPermille": "186",
      "pvBaseTotPermille": "36",
      "pvBaseAnStandardBps": "180",
      "pvBaseAnSachsenBps": "230",
      "pvAgStandardBps": "180",
      "pvAgSachsenBps": "130",
      "pvDeltasBps": {
        "standard": {
          "delta": "0"
        },
        "childless": {
          "delta": "60"
        },
        "children2": {
          "delta": "-25"
        },
        "children3": {
          "delta": "-50"
        },
        "children4": {
          "delta": "-75"
        }
      },
      "lohnsteuerHintThresholdCents": "130000",
      "maxGrossCents": "1500000",
      "maxWageCents": "30000",
      "maxKvZusatzHundredths": "1000"
    },
    "de2025": {
      "taxYear": "2025",
      "minijobLimitCents": "55600",
      "midijobMaxCents": "200000",
      "midijobSpanCents": "144400",
      "minWageCents": "1282",
      "factorFBps": "6683",
      "annualMinijobCapCents": "667200",
      "bbgKvPvCents": "551250",
      "bbgRvAvCents": "805000",
      "rvFloorCents": "17500",
      "kvBaseAn20k": "1460",
      "rvAnRateBps": "930",
      "avAnRateBps": "130",
      "minijobKvAgPct": "13",
      "minijobRvAgPct": "15",
      "minijobRvTotPermille": "186",
      "pvBaseTotPermille": "36",
      "pvBaseAnStandardBps": "180",
      "pvBaseAnSachsenBps": "230",
      "pvAgStandardBps": "180",
      "pvAgSachsenBps": "130",
      "pvDeltasBps": {
        "standard": {
          "delta": "0"
        },
        "childless": {
          "delta": "60"
        },
        "children2": {
          "delta": "-25"
        },
        "children3": {
          "delta": "-50"
        },
        "children4": {
          "delta": "-75"
        }
      },
      "lohnsteuerHintThresholdCents": "130000",
      "maxGrossCents": "1500000",
      "maxWageCents": "30000",
      "maxKvZusatzHundredths": "1000"
    }
  },
  "nodes": [
    {
      "id": "checkedGross",
      "op": "round.clamp",
      "args": [
        "$in.gross"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossCents"
    },
    {
      "id": "checkedWage",
      "op": "round.clamp",
      "args": [
        "$in.wage"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWageCents"
    },
    {
      "id": "checkedKvZusatz",
      "op": "round.clamp",
      "args": [
        "$in.kvZusatz"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKvZusatzHundredths"
    },
    {
      "id": "taxYearVal",
      "op": "const",
      "value": "$p.taxYear"
    },
    {
      "id": "minijobLimitVal",
      "op": "const",
      "value": "$p.minijobLimitCents"
    },
    {
      "id": "midijobMaxVal",
      "op": "const",
      "value": "$p.midijobMaxCents"
    },
    {
      "id": "annualCapVal",
      "op": "const",
      "value": "$p.annualMinijobCapCents"
    },
    {
      "id": "minWageVal",
      "op": "const",
      "value": "$p.minWageCents"
    },
    {
      "id": "isZeroGross",
      "op": "logic.lte",
      "args": [
        "$n.checkedGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isPosGross",
      "op": "logic.gt",
      "args": [
        "$n.checkedGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isBelowOrAtMini",
      "op": "logic.lte",
      "args": [
        "$n.checkedGross",
        "$p.minijobLimitCents"
      ]
    },
    {
      "id": "isBelowOrAtMidi",
      "op": "logic.lte",
      "args": [
        "$n.checkedGross",
        "$p.midijobMaxCents"
      ]
    },
    {
      "id": "isMinijob",
      "op": "logic.and",
      "args": [
        "$n.isPosGross",
        "$n.isBelowOrAtMini"
      ]
    },
    {
      "id": "notMinijob",
      "op": "logic.not",
      "args": [
        "$n.isBelowOrAtMini"
      ]
    },
    {
      "id": "isMidijob",
      "op": "logic.and",
      "args": [
        "$n.notMinijob",
        "$n.isBelowOrAtMidi"
      ]
    },
    {
      "id": "isRegular",
      "op": "logic.not",
      "args": [
        "$n.isBelowOrAtMidi"
      ]
    },
    {
      "id": "zoneMiniOrMidi",
      "op": "logic.if",
      "args": [
        "$n.isMinijob",
        {
          "literal": "minijob"
        },
        {
          "literal": "midijob"
        }
      ]
    },
    {
      "id": "zoneNonZero",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMidi",
        "$n.zoneMiniOrMidi",
        {
          "literal": "regular"
        }
      ]
    },
    {
      "id": "zone",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "literal": "none"
        },
        "$n.zoneNonZero"
      ]
    },
    {
      "id": "kvAnRate20k",
      "op": "math.add",
      "args": [
        "$p.kvBaseAn20k",
        "$n.checkedKvZusatz"
      ]
    },
    {
      "id": "pvDeltaBps",
      "op": "lookup.exact",
      "args": [
        "$p.pvDeltasBps",
        "$in.pvMode"
      ],
      "field": "delta"
    },
    {
      "id": "pvBaseAnBps",
      "op": "logic.if",
      "args": [
        "$in.sachsen",
        "$p.pvBaseAnSachsenBps",
        "$p.pvBaseAnStandardBps"
      ]
    },
    {
      "id": "pvAnBpsRaw",
      "op": "math.add",
      "args": [
        "$n.pvBaseAnBps",
        "$n.pvDeltaBps"
      ]
    },
    {
      "id": "pvAnBps",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.pvAnBpsRaw"
      ]
    },
    {
      "id": "pvAgBps",
      "op": "logic.if",
      "args": [
        "$in.sachsen",
        "$p.pvAgSachsenBps",
        "$p.pvAgStandardBps"
      ]
    },
    {
      "id": "miniKvAg",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        "$p.minijobKvAgPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "miniRvAg",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        "$p.minijobRvAgPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "miniRvBase",
      "op": "math.max",
      "args": [
        "$n.checkedGross",
        "$p.rvFloorCents"
      ]
    },
    {
      "id": "miniRvTot",
      "op": "math.mulDivRound",
      "args": [
        "$n.miniRvBase",
        "$p.minijobRvTotPermille",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "miniRvAnRaw",
      "op": "math.sub",
      "args": [
        "$n.miniRvTot",
        "$n.miniRvAg"
      ]
    },
    {
      "id": "miniRvAnActive",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.miniRvAnRaw"
      ]
    },
    {
      "id": "miniRvAn",
      "op": "logic.if",
      "args": [
        "$in.rvExempt",
        {
          "int": "0"
        },
        "$n.miniRvAnActive"
      ]
    },
    {
      "id": "midiDiffRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$p.minijobLimitCents"
      ]
    },
    {
      "id": "midiDiff",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.midiDiffRaw"
      ]
    },
    {
      "id": "beAnNum",
      "op": "math.mul",
      "args": [
        "$n.midiDiff",
        "$p.midijobMaxCents"
      ]
    },
    {
      "id": "beAnMidi",
      "op": "math.divRound",
      "args": [
        "$n.beAnNum",
        "$p.midijobSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fTimesG",
      "op": "math.mul",
      "args": [
        "$p.factorFBps",
        "$p.minijobLimitCents"
      ]
    },
    {
      "id": "beTotConst",
      "op": "math.mul",
      "args": [
        "$n.fTimesG",
        "$p.midijobSpanCents"
      ]
    },
    {
      "id": "tenKO",
      "op": "math.mul",
      "args": [
        {
          "int": "10000"
        },
        "$p.midijobMaxCents"
      ]
    },
    {
      "id": "beTotSlope",
      "op": "math.sub",
      "args": [
        "$n.tenKO",
        "$n.fTimesG"
      ]
    },
    {
      "id": "beTotVar",
      "op": "math.mul",
      "args": [
        "$n.beTotSlope",
        "$n.midiDiff"
      ]
    },
    {
      "id": "beTotNum",
      "op": "math.add",
      "args": [
        "$n.beTotConst",
        "$n.beTotVar"
      ]
    },
    {
      "id": "beTotDen",
      "op": "math.mul",
      "args": [
        {
          "int": "10000"
        },
        "$p.midijobSpanCents"
      ]
    },
    {
      "id": "beTotalMidi",
      "op": "math.divRound",
      "args": [
        "$n.beTotNum",
        "$n.beTotDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beAnDen20k",
      "op": "math.mul",
      "args": [
        "$p.midijobSpanCents",
        {
          "int": "20000"
        }
      ]
    },
    {
      "id": "beAnDen10k",
      "op": "math.mul",
      "args": [
        "$p.midijobSpanCents",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "beTotDen20k",
      "op": "math.mul",
      "args": [
        "$n.beTotDen",
        {
          "int": "20000"
        }
      ]
    },
    {
      "id": "beTotDen10k",
      "op": "math.mul",
      "args": [
        "$n.beTotDen",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "beTotDen1k",
      "op": "math.mul",
      "args": [
        "$n.beTotDen",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "midiKvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.beAnNum",
        "$n.kvAnRate20k",
        "$n.beAnDen20k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiRvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.beAnNum",
        "$p.rvAnRateBps",
        "$n.beAnDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiAvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.beAnNum",
        "$p.avAnRateBps",
        "$n.beAnDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiPvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.beAnNum",
        "$n.pvAnBps",
        "$n.beAnDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiKvHalfTot",
      "op": "math.mulDivRound",
      "args": [
        "$n.beTotNum",
        "$n.kvAnRate20k",
        "$n.beTotDen20k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiKvTot",
      "op": "math.mul",
      "args": [
        "$n.midiKvHalfTot",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "midiRvHalfTot",
      "op": "math.mulDivRound",
      "args": [
        "$n.beTotNum",
        "$p.rvAnRateBps",
        "$n.beTotDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiRvTot",
      "op": "math.mul",
      "args": [
        "$n.midiRvHalfTot",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "midiAvHalfTot",
      "op": "math.mulDivRound",
      "args": [
        "$n.beTotNum",
        "$p.avAnRateBps",
        "$n.beTotDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiAvTot",
      "op": "math.mul",
      "args": [
        "$n.midiAvHalfTot",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "midiPvTotBase",
      "op": "math.mulDivRound",
      "args": [
        "$n.beTotNum",
        "$p.pvBaseTotPermille",
        "$n.beTotDen1k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiPvAnBase",
      "op": "math.mulDivRound",
      "args": [
        "$n.beAnNum",
        "$n.pvBaseAnBps",
        "$n.beAnDen10k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "midiKvAgRaw",
      "op": "math.sub",
      "args": [
        "$n.midiKvTot",
        "$n.midiKvAn"
      ]
    },
    {
      "id": "midiKvAg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.midiKvAgRaw"
      ]
    },
    {
      "id": "midiRvAgRaw",
      "op": "math.sub",
      "args": [
        "$n.midiRvTot",
        "$n.midiRvAn"
      ]
    },
    {
      "id": "midiRvAg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.midiRvAgRaw"
      ]
    },
    {
      "id": "midiAvAgRaw",
      "op": "math.sub",
      "args": [
        "$n.midiAvTot",
        "$n.midiAvAn"
      ]
    },
    {
      "id": "midiAvAg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.midiAvAgRaw"
      ]
    },
    {
      "id": "midiPvAgRaw",
      "op": "math.sub",
      "args": [
        "$n.midiPvTotBase",
        "$n.midiPvAnBase"
      ]
    },
    {
      "id": "midiPvAg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.midiPvAgRaw"
      ]
    },
    {
      "id": "baseKvPv",
      "op": "math.min",
      "args": [
        "$n.checkedGross",
        "$p.bbgKvPvCents"
      ]
    },
    {
      "id": "baseRvAv",
      "op": "math.min",
      "args": [
        "$n.checkedGross",
        "$p.bbgRvAvCents"
      ]
    },
    {
      "id": "regKvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseKvPv",
        "$n.kvAnRate20k",
        {
          "int": "20000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regRvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseRvAv",
        "$p.rvAnRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regAvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseRvAv",
        "$p.avAnRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regPvAn",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseKvPv",
        "$n.pvAnBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regPvAg",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseKvPv",
        "$n.pvAgBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beAnCents",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.beAnMidi",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "beTotalCents",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.beTotalMidi",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "kvAnMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiKvAn",
        "$n.regKvAn"
      ]
    },
    {
      "id": "kvAnNonMini",
      "op": "logic.if",
      "args": [
        "$n.isRegular",
        "$n.regKvAn",
        "$n.kvAnMidiOrReg"
      ]
    },
    {
      "id": "kvAnCents",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMini",
        {
          "int": "0"
        },
        "$n.kvAnNonMini"
      ]
    },
    {
      "id": "rvAnMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiRvAn",
        "$n.regRvAn"
      ]
    },
    {
      "id": "rvAnMiniOrOther",
      "op": "logic.if",
      "args": [
        "$n.isMinijob",
        "$n.miniRvAn",
        "$n.rvAnMidiOrReg"
      ]
    },
    {
      "id": "rvAnCents",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "int": "0"
        },
        "$n.rvAnMiniOrOther"
      ]
    },
    {
      "id": "avAnMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiAvAn",
        "$n.regAvAn"
      ]
    },
    {
      "id": "avAnCents",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMini",
        {
          "int": "0"
        },
        "$n.avAnMidiOrReg"
      ]
    },
    {
      "id": "pvAnMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiPvAn",
        "$n.regPvAn"
      ]
    },
    {
      "id": "pvAnCents",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMini",
        {
          "int": "0"
        },
        "$n.pvAnMidiOrReg"
      ]
    },
    {
      "id": "kvAgMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiKvAg",
        "$n.regKvAn"
      ]
    },
    {
      "id": "kvAgNonZero",
      "op": "logic.if",
      "args": [
        "$n.isMinijob",
        "$n.miniKvAg",
        "$n.kvAgMidiOrReg"
      ]
    },
    {
      "id": "kvAgCents",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "int": "0"
        },
        "$n.kvAgNonZero"
      ]
    },
    {
      "id": "rvAgMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiRvAg",
        "$n.regRvAn"
      ]
    },
    {
      "id": "rvAgNonZero",
      "op": "logic.if",
      "args": [
        "$n.isMinijob",
        "$n.miniRvAg",
        "$n.rvAgMidiOrReg"
      ]
    },
    {
      "id": "rvAgCents",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "int": "0"
        },
        "$n.rvAgNonZero"
      ]
    },
    {
      "id": "avAgMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiAvAg",
        "$n.regAvAn"
      ]
    },
    {
      "id": "avAgCents",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMini",
        {
          "int": "0"
        },
        "$n.avAgMidiOrReg"
      ]
    },
    {
      "id": "pvAgMidiOrReg",
      "op": "logic.if",
      "args": [
        "$n.isMidijob",
        "$n.midiPvAg",
        "$n.regPvAg"
      ]
    },
    {
      "id": "pvAgCents",
      "op": "logic.if",
      "args": [
        "$n.isBelowOrAtMini",
        {
          "int": "0"
        },
        "$n.pvAgMidiOrReg"
      ]
    },
    {
      "id": "totAn1",
      "op": "math.add",
      "args": [
        "$n.kvAnCents",
        "$n.rvAnCents"
      ]
    },
    {
      "id": "totAn2",
      "op": "math.add",
      "args": [
        "$n.avAnCents",
        "$n.pvAnCents"
      ]
    },
    {
      "id": "totalAnCents",
      "op": "math.add",
      "args": [
        "$n.totAn1",
        "$n.totAn2"
      ]
    },
    {
      "id": "totAg1",
      "op": "math.add",
      "args": [
        "$n.kvAgCents",
        "$n.rvAgCents"
      ]
    },
    {
      "id": "totAg2",
      "op": "math.add",
      "args": [
        "$n.avAgCents",
        "$n.pvAgCents"
      ]
    },
    {
      "id": "totalAgCents",
      "op": "math.add",
      "args": [
        "$n.totAg1",
        "$n.totAg2"
      ]
    },
    {
      "id": "netCents",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.totalAnCents"
      ]
    },
    {
      "id": "safeGrossDen",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "int": "1"
        },
        "$n.checkedGross"
      ]
    },
    {
      "id": "svRatePctRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalAnCents",
        {
          "int": "10000"
        },
        "$n.safeGrossDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "svRatePct",
      "op": "logic.if",
      "args": [
        "$n.isZeroGross",
        {
          "int": "0"
        },
        "$n.svRatePctRaw"
      ]
    },
    {
      "id": "wagePos",
      "op": "logic.gt",
      "args": [
        "$n.checkedWage",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeWageDen",
      "op": "logic.if",
      "args": [
        "$n.wagePos",
        "$n.checkedWage",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "safeHoursFloorRaw",
      "op": "math.mulDivRound",
      "args": [
        "$p.minijobLimitCents",
        {
          "int": "100"
        },
        "$n.safeWageDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "safeHoursFloor",
      "op": "logic.if",
      "args": [
        "$n.wagePos",
        "$n.safeHoursFloorRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeHoursFloorMinsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$p.minijobLimitCents",
        {
          "int": "60"
        },
        "$n.safeWageDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "safeHoursFloorMins",
      "op": "logic.if",
      "args": [
        "$n.wagePos",
        "$n.safeHoursFloorMinsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "currentHoursRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        {
          "int": "100"
        },
        "$n.safeWageDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "currentHours",
      "op": "logic.if",
      "args": [
        "$n.wagePos",
        "$n.currentHoursRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maxMinijobHoursAtMinWage",
      "op": "math.mulDivRound",
      "args": [
        "$p.minijobLimitCents",
        {
          "int": "100"
        },
        "$p.minWageCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wageBelowMin",
      "op": "logic.lt",
      "args": [
        "$n.checkedWage",
        "$p.minWageCents"
      ]
    },
    {
      "id": "belowMinWage",
      "op": "logic.and",
      "args": [
        "$n.wagePos",
        "$n.wageBelowMin"
      ]
    },
    {
      "id": "lohnsteuerWarning",
      "op": "logic.gte",
      "args": [
        "$n.checkedGross",
        "$p.lohnsteuerHintThresholdCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "zone",
      "ref": "$n.zone",
      "type": "string"
    },
    {
      "id": "taxYear",
      "ref": "$n.taxYearVal",
      "type": "integer"
    },
    {
      "id": "minijobLimitCents",
      "ref": "$n.minijobLimitVal",
      "type": "money"
    },
    {
      "id": "midijobMaxCents",
      "ref": "$n.midijobMaxVal",
      "type": "money"
    },
    {
      "id": "annualMinijobCapCents",
      "ref": "$n.annualCapVal",
      "type": "money"
    },
    {
      "id": "minWageCents",
      "ref": "$n.minWageVal",
      "type": "money"
    },
    {
      "id": "maxMinijobHoursAtMinWage",
      "ref": "$n.maxMinijobHoursAtMinWage",
      "type": "decimal",
      "scale": 2,
      "unit": "h"
    },
    {
      "id": "grossCents",
      "ref": "$n.checkedGross",
      "type": "money"
    },
    {
      "id": "beAnCents",
      "ref": "$n.beAnCents",
      "type": "money"
    },
    {
      "id": "beTotalCents",
      "ref": "$n.beTotalCents",
      "type": "money"
    },
    {
      "id": "kvAnCents",
      "ref": "$n.kvAnCents",
      "type": "money"
    },
    {
      "id": "rvAnCents",
      "ref": "$n.rvAnCents",
      "type": "money"
    },
    {
      "id": "avAnCents",
      "ref": "$n.avAnCents",
      "type": "money"
    },
    {
      "id": "pvAnCents",
      "ref": "$n.pvAnCents",
      "type": "money"
    },
    {
      "id": "totalAnCents",
      "ref": "$n.totalAnCents",
      "type": "money"
    },
    {
      "id": "kvAgCents",
      "ref": "$n.kvAgCents",
      "type": "money"
    },
    {
      "id": "rvAgCents",
      "ref": "$n.rvAgCents",
      "type": "money"
    },
    {
      "id": "avAgCents",
      "ref": "$n.avAgCents",
      "type": "money"
    },
    {
      "id": "pvAgCents",
      "ref": "$n.pvAgCents",
      "type": "money"
    },
    {
      "id": "totalAgCents",
      "ref": "$n.totalAgCents",
      "type": "money"
    },
    {
      "id": "netCents",
      "ref": "$n.netCents",
      "type": "money"
    },
    {
      "id": "svRatePct",
      "ref": "$n.svRatePct",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "safeHoursFloor",
      "ref": "$n.safeHoursFloor",
      "type": "decimal",
      "scale": 2,
      "unit": "h"
    },
    {
      "id": "safeHoursFloorMins",
      "ref": "$n.safeHoursFloorMins",
      "type": "integer",
      "unit": "min"
    },
    {
      "id": "currentHours",
      "ref": "$n.currentHours",
      "type": "decimal",
      "scale": 2,
      "unit": "h"
    },
    {
      "id": "belowMinWage",
      "ref": "$n.belowMinWage",
      "type": "boolean"
    },
    {
      "id": "lohnsteuerWarning",
      "ref": "$n.lohnsteuerWarning",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netCents",
          "svRatePct",
          "totalAnCents",
          "safeHoursFloor"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "gross",
      "wage",
      "rvExempt",
      "pvMode",
      "kvZusatz",
      "sachsen"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "DE-MM-2026-CASE1-MINIJOB-556",
      "DE-MM-2026-CASE2-MINIJOB-603",
      "DE-MM-2026-CASE3-MIDIJOB-60301",
      "DE-MM-2026-CASE4-MIDIJOB-2000",
      "DE-MM-2026-CASE5-REGULAR-2001",
      "DE-MM-2026-MINIJOB-RV-603",
      "DE-MM-2026-MINIJOB-RV-FLOOR-100",
      "DE-MM-2026-MIDIJOB-1200-CHILDLESS",
      "DE-MM-2026-REGULAR-BBG-10000",
      "DE-MM-2026-ZERO-GROSS-WAGE",
      "DE-MM-2025-MINIJOB-556",
      "DE-MM-2025-MIDIJOB-55601"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified via Playwright browser test: legal gross values above slider max (2500.01..15000.00) are preserved without clamping to 2500."
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
