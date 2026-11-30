import type { Exercise, Plan } from "../types";

export const KETTLEBELL_EXERCISES: Record<string, Exercise> = {
  "kb-goblet-squat": {
    "id": "kb-goblet-squat",
    "name": "Kettlebell Goblet Squat",
    "primaryMuscle": "quads",
    "muscles": [
      "quads",
      "glutes",
      "abs"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Hold one bell at your chest. Squat within a comfortable range; keep feet planted.",
      "de": "Eine Kugel vor der Brust halten. Kontrolliert beugen, Füße am Boden lassen."
    }
  },
  "kb-deadlift": {
    "id": "kb-deadlift",
    "name": "Kettlebell Deadlift",
    "primaryMuscle": "hamstrings",
    "muscles": [
      "hamstrings",
      "glutes",
      "lower-back"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Hold one bell in both hands. Hinge at the hips, brace, and stand tall without leaning back.",
      "de": "Eine Kugel mit beiden Händen halten. Hüfte beugen, Rumpf anspannen und aufrichten."
    }
  },
  "kb-row": {
    "id": "kb-row",
    "name": "Kettlebell One-arm Row",
    "primaryMuscle": "lats",
    "muscles": [
      "lats",
      "rhomboids",
      "biceps"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Reps are per side; complete both sides before marking a set done. Brace your free hand on your thigh and avoid twisting. Log the weight of one bell.",
      "de": "Wdh. pro Seite; beide Seiten vor dem Abhaken absolvieren. Freie Hand am Oberschenkel abstützen, nicht verdrehen. Gewicht einer Kugel eintragen."
    }
  },
  "kb-floor-press": {
    "id": "kb-floor-press",
    "name": "Kettlebell One-arm Floor Press",
    "primaryMuscle": "mid-chest",
    "muscles": [
      "mid-chest",
      "triceps",
      "front-delts"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Reps are per side; complete both sides per set. Lie on the floor, wrist straight, lower the upper arm gently. Log one bell.",
      "de": "Wdh. pro Seite; beide Seiten pro Satz. Auf dem Boden liegen, Handgelenk gerade, Oberarm sanft absetzen. Eine Kugel eintragen."
    }
  },
  "kb-overhead-press": {
    "id": "kb-overhead-press",
    "name": "Kettlebell One-arm Overhead Press",
    "primaryMuscle": "front-delts",
    "muscles": [
      "front-delts",
      "triceps",
      "abs"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 8,
    "restSecs": 90,
    "tip": {
      "en": "Reps are per side; complete both sides per set. Press from the rack without leaning back. Use a bell you can control overhead.",
      "de": "Wdh. pro Seite; beide Seiten pro Satz. Aus der Rack-Position ohne Rücklage drücken. Nur kontrollierbares Gewicht verwenden."
    }
  },
  "kb-reverse-lunge": {
    "id": "kb-reverse-lunge",
    "name": "Kettlebell Goblet Reverse Lunge",
    "primaryMuscle": "quads",
    "muscles": [
      "quads",
      "glutes",
      "hamstrings"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 8,
    "restSecs": 90,
    "tip": {
      "en": "Reps are per leg; complete both legs per set. Hold one bell at the chest and step back under control.",
      "de": "Wdh. pro Bein; beide Beine pro Satz. Eine Kugel vor der Brust halten und kontrolliert zurücktreten."
    }
  },
  "kb-romanian-deadlift": {
    "id": "kb-romanian-deadlift",
    "name": "Kettlebell Romanian Deadlift",
    "primaryMuscle": "hamstrings",
    "muscles": [
      "hamstrings",
      "glutes",
      "lower-back"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Hold one bell in both hands, soften your knees and move your hips back. Stop before your back rounds.",
      "de": "Eine Kugel mit beiden Händen halten, Knie leicht beugen und Hüfte zurückschieben. Vor dem Rundrücken stoppen."
    }
  },
  "kb-swing": {
    "id": "kb-swing",
    "name": "Kettlebell Two-hand Swing",
    "primaryMuscle": "glutes",
    "muscles": [
      "glutes",
      "hamstrings",
      "abs"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 10,
    "restSecs": 90,
    "tip": {
      "en": "Use only after learning the hip hinge and swing technique. Drive with your hips, not your arms; stop when form slows. Log one bell.",
      "de": "Erst nach Erlernen von Hüftbeuge und Swing-Technik nutzen. Aus der Hüfte antreiben, nicht aus den Armen; bei Technikverlust stoppen."
    }
  },
  "kb-curl": {
    "id": "kb-curl",
    "name": "Kettlebell Two-hand Curl",
    "primaryMuscle": "biceps",
    "muscles": [
      "biceps",
      "forearms"
    ],
    "equipment": "kettlebell",
    "repType": "reps",
    "defaultSets": 3,
    "defaultReps": 12,
    "restSecs": 90,
    "tip": {
      "en": "Hold one bell by the horns with both hands. Keep elbows still and lower slowly.",
      "de": "Eine Kugel mit beiden Händen an den Hörnern halten. Ellbogen ruhig halten und langsam absenken."
    }
  },
  "kb-suitcase-hold": {
    "id": "kb-suitcase-hold",
    "name": "Kettlebell Suitcase Hold",
    "primaryMuscle": "obliques",
    "muscles": [
      "obliques",
      "abs",
      "forearms"
    ],
    "equipment": "kettlebell",
    "repType": "seconds",
    "defaultSets": 3,
    "defaultReps": 30,
    "restSecs": 90,
    "tip": {
      "en": "Seconds are per side; complete both sides per set. Hold one bell beside you and stand tall without leaning.",
      "de": "Sekunden pro Seite; beide Seiten pro Satz. Eine Kugel seitlich halten und ohne Seitneigung aufrecht stehen."
    }
  }
};

export const KETTLEBELL_PLANS: Record<string, Plan> = {
  "kettlebell-foundations": {
    "id": "kettlebell-foundations",
    "name": "Kettlebell Foundations",
    "tagline": {
      "en": "One kettlebell · two full-body days. Controlled basics; no swings. Reps/time on one-sided exercises are per side.",
      "de": "Eine Kettlebell · zwei Ganzkörpertage. Kontrollierte Grundlagen ohne Swings. Einseitige Wdh./Zeit gelten pro Seite."
    },
    "difficulty": "beginner",
    "daysPerWeek": 2,
    "estimatedMins": 30,
    "goal": "strength",
    "schedule": {
      "cycleLength": 7,
      "rotation": [
        {
          "type": "workout",
          "dayId": "a"
        },
        {
          "type": "rest"
        },
        {
          "type": "workout",
          "dayId": "b"
        },
        {
          "type": "rest"
        },
        {
          "type": "rest"
        },
        {
          "type": "rest"
        },
        {
          "type": "rest"
        }
      ]
    },
    "days": [
      {
        "id": "a",
        "name": {
          "en": "Full Body A",
          "de": "Ganzkörper A"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-goblet-squat",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-floor-press",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-deadlift",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-suitcase-hold",
            "sets": 2,
            "reps": 30,
            "restSecs": 90
          }
        ]
      },
      {
        "id": "b",
        "name": {
          "en": "Full Body B",
          "de": "Ganzkörper B"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-reverse-lunge",
            "sets": 2,
            "reps": 8,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-floor-press",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-romanian-deadlift",
            "sets": 2,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-suitcase-hold",
            "sets": 2,
            "reps": 30,
            "restSecs": 90
          }
        ]
      }
    ]
  },
  "kettlebell-strength": {
    "id": "kettlebell-strength",
    "name": "Kettlebell Strength",
    "tagline": {
      "en": "One kettlebell · alternate A/B across three weekly sessions. Includes swings and overhead work. One-sided reps/time are per side.",
      "de": "Eine Kettlebell · A/B über drei Einheiten pro Woche abwechseln. Mit Swings und Überkopfdrücken. Einseitige Wdh./Zeit gelten pro Seite."
    },
    "difficulty": "intermediate",
    "daysPerWeek": 3,
    "estimatedMins": 45,
    "goal": "strength",
    "schedule": {
      "cycleLength": 7,
      "rotation": [
        {
          "type": "workout",
          "dayId": "a"
        },
        {
          "type": "rest"
        },
        {
          "type": "workout",
          "dayId": "b"
        },
        {
          "type": "rest"
        },
        {
          "type": "workout",
          "dayId": "a"
        },
        {
          "type": "rest"
        },
        {
          "type": "rest"
        }
      ]
    },
    "days": [
      {
        "id": "a",
        "name": {
          "en": "Full Body A",
          "de": "Ganzkörper A"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-goblet-squat",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-overhead-press",
            "sets": 3,
            "reps": 8,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-romanian-deadlift",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-suitcase-hold",
            "sets": 3,
            "reps": 30,
            "restSecs": 90
          }
        ]
      },
      {
        "id": "b",
        "name": {
          "en": "Full Body B",
          "de": "Ganzkörper B"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-swing",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-reverse-lunge",
            "sets": 3,
            "reps": 8,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-floor-press",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-curl",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          }
        ]
      }
    ]
  },
  "kettlebell-variety": {
    "id": "kettlebell-variety",
    "name": "Kettlebell Full-Body Variety",
    "tagline": {
      "en": "Intermediate · three distinct full-body workouts (A/B/C), 3×/week. One kettlebell at a time; choose a suitable weight for each move. One-sided reps/time are per side.",
      "de": "Fortgeschritten · drei verschiedene Ganzkörpereinheiten (A/B/C), 3×/Woche. Jeweils eine Kettlebell; passendes Gewicht pro Übung wählen. Einseitige Wdh./Zeit gelten pro Seite."
    },
    "difficulty": "intermediate",
    "daysPerWeek": 3,
    "estimatedMins": 45,
    "goal": "strength",
    "schedule": {
      "cycleLength": 7,
      "rotation": [
        {
          "type": "workout",
          "dayId": "a"
        },
        {
          "type": "rest"
        },
        {
          "type": "workout",
          "dayId": "b"
        },
        {
          "type": "rest"
        },
        {
          "type": "workout",
          "dayId": "c"
        },
        {
          "type": "rest"
        },
        {
          "type": "rest"
        }
      ]
    },
    "days": [
      {
        "id": "a",
        "name": {
          "en": "A · Squat & Press",
          "de": "A · Kniebeuge & Drücken"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-goblet-squat",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-floor-press",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-romanian-deadlift",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-suitcase-hold",
            "sets": 3,
            "reps": 30,
            "restSecs": 60
          }
        ]
      },
      {
        "id": "b",
        "name": {
          "en": "B · Hinge & Overhead",
          "de": "B · Hüftbeuge & Überkopf"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-swing",
            "sets": 3,
            "reps": 10,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-overhead-press",
            "sets": 3,
            "reps": 8,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-reverse-lunge",
            "sets": 3,
            "reps": 8,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-suitcase-hold",
            "sets": 3,
            "reps": 30,
            "restSecs": 60
          }
        ]
      },
      {
        "id": "c",
        "name": {
          "en": "C · Controlled Full Body",
          "de": "C · Kontrollierter Ganzkörper"
        },
        "warmup": [],
        "exercises": [
          {
            "exerciseId": "kb-deadlift",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-goblet-squat",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-floor-press",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-row",
            "sets": 3,
            "reps": 12,
            "restSecs": 90
          },
          {
            "exerciseId": "kb-curl",
            "sets": 3,
            "reps": 12,
            "restSecs": 60
          }
        ]
      }
    ]
  }
};
