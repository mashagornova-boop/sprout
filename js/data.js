export const state = {
  player: {
    name: "Alex Green",
    level: 4,
    xp: 620,
    xpForNextLevel: 1000,
    streakDays: 7,
    rank: 4,
    badges: ["Climate Hero", "Water Saver", "Zero Waster"]
  },
  dailyChallenge: {
    id: 'dc-1',
    description: "Unplug three electronic devices in your home that aren't currently in use.",
    sdgId: 'sdg-7',
    xpReward: 30,
    completed: false
  },
  units: [
    {
      id: 'sdg-13',
      title: "Climate Action",
      sdgNum: 13,
      icon: "🌍",
      color: "var(--color-sdg-13)",
      progress: 80,
      totalLessons: 3,
      lessons: [
        {
          id: 'l1',
          title: "The Warming World",
          learn: "The Earth's temperature has risen by 1.1°C since the late 1800s. 2023 was the warmest year on record. Small changes in habits can reduce your carbon footprint significantly.",
          interact: {
            question: "How much has the Earth's temperature risen since the late 1800s?",
            options: ["0.5°C", "1.1°C", "2.5°C"],
            correct: 1
          },
          action: "Check your thermostat and adjust it by 1 degree. (Upload photo)",
          xp: 20
        }
      ],
      quiz: {
        questions: [
          { q: "What is the main greenhouse gas responsible for global warming?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen"], correct: 1 },
          { q: "Which of these absorbs massive amounts of carbon?", options: ["Deserts", "Oceans", "Cities"], correct: 1 },
          { q: "What energy source is considered renewable?", options: ["Coal", "Solar", "Natural Gas"], correct: 1 },
          { q: "True or false: Riding a bike instead of driving reduces emissions.", options: ["True", "False"], correct: 0 },
          { q: "The Paris Agreement aims to limit warming to what level?", options: ["1.5°C", "3.0°C", "5.0°C"], correct: 0 }
        ]
      }
    },
    {
      id: 'sdg-6',
      title: "Clean Water",
      sdgNum: 6,
      icon: "💧",
      color: "var(--color-sdg-6)",
      progress: 50,
      totalLessons: 4,
      lessons: [
        {
          id: 'l2',
          title: "Water Scarcity",
          learn: "Only 1% of the earth's water is easily accessible freshwater. Conserving water protects this vital resource.",
          interact: {
            question: "What percentage of earth's water is accessible freshwater?",
            options: ["1%", "10%", "50%"],
            correct: 0
          },
          action: "Turn off the tap while brushing your teeth.",
          xp: 20
        }
      ],
      quiz: null
    },
    {
      id: 'sdg-7',
      title: "Clean Energy",
      sdgNum: 7,
      icon: "⚡",
      color: "var(--color-sdg-7)",
      progress: 100, // They finished this unit, so clicking it opens the Quiz
      totalLessons: 4,
      lessons: [],
      quiz: {
        questions: [
          { q: "What is the largest source of renewable energy globally?", options: ["Wind", "Hydropower", "Solar"], correct: 1 }
        ]
      }
    },
    {
      id: 'sdg-12',
      title: "Responsible Consumption",
      sdgNum: 12,
      icon: "♻️",
      color: "var(--color-sdg-12)",
      progress: 0,
      totalLessons: 5
    },
    {
      id: 'sdg-15',
      title: "Life on Land",
      sdgNum: 15,
      icon: "🌿",
      color: "var(--color-sdg-15)",
      progress: 0,
      totalLessons: 3
    }
  ]
};
