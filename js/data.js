const SUPABASE_URL = 'https://YOUR_PROJECT_ID_HERE.supabase.co'; // TODO: Replace with your actual Supabase URL
const SUPABASE_KEY = 'sb_publishable_Mpga1zpoXkzSo3E0xpZQpw_0zRRB505';

export const supabase = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// Get or create persistent local player ID
let playerId = localStorage.getItem('sprout_player_id');
if (!playerId) {
  playerId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
  localStorage.setItem('sprout_player_id', playerId);
}

export const LEVEL_THRESHOLDS = [
  { xp: 0, title: "Seedling" },
  { xp: 100, title: "Sprout" },
  { xp: 300, title: "Sapling" },
  { xp: 600, title: "Explorer" },
  { xp: 1000, title: "Eco Warrior" },
  { xp: 2000, title: "Planet Guardian" }
];

export const state = {
  player: {
    id: playerId,
    name: "Alex Green",
    xp: 620,
    streakDays: 7,
    rank: 4,
    badges: ["Climate Hero", "Water Saver", "Energy Star"],
    impact: {
      co2Saved: 12.5,
      waterSaved: 45,
      actionsCompleted: 14,
      photosUploaded: 3
    }
  },
  dailyChallenges: [
    {
      id: 'dc-1',
      description: "Unplug three electronic devices in your home that aren't currently in use.",
      sdgId: 'sdg-7',
      xpReward: 30,
      completed: false
    },
    {
      id: 'dc-2',
      description: "Eat a fully plant-based meal today.",
      sdgId: 'sdg-13',
      xpReward: 30,
      completed: false
    },
    {
      id: 'dc-3',
      description: "Take a shower under 5 minutes.",
      sdgId: 'sdg-6',
      xpReward: 30,
      completed: false
    }
  ],
  locationChallenge: {
    active: true,
    locationName: "Local Community Garden",
    description: "You're near a community garden! Help out by spending 10 minutes weeding or picking up litter.",
    xpReward: 40,
    badgeTemplate: "Local Steward"
  },
  activeDailyChallengeId: 'dc-1',
  
  units: [
    {
      id: 'sdg-13',
      title: "Climate Action",
      sdgNum: 13,
      image: "assets/img/sdg_13.png",
      color: "var(--color-sdg-13)",
      progress: 80,
      totalLessons: 5,
      lessons: [
        {
          id: '13-l1',
          title: "The Warming World",
          status: "completed",
          learn: [
            "The Earth's temperature has risen by 1.1°C since the late 1800s.",
            "2023 was the warmest year on record.",
            "Atmospheric CO₂ levels are currently at 422ppm."
          ],
          citation: "Source: IPCC 2023 AR6 Report",
          interact: {
            question: "Given the unprecedented rise in temperature (1.1°C) and CO₂ levels (422ppm), what is the most critical systemic consequence triggering feedback loops?",
            options: [
              "Rapid expansion of atmospheric ozone layers",
              "Melting permafrost releasing stored methane",
              "Increased albedo effect from expanding sea ice",
              "Decreased acidification in global ocean currents"
            ],
            correct: 1
          },
          action: {
            text: "Check your thermostat and adjust it down by 1 degree. (Optional: Upload a photo of your thermostat)",
            xpReward: 20,
            simulatedPhoto: true
          }
        },
        {
          id: '13-l2',
          title: "The Decade of Extremes",
          status: "available",
          learn: [
            "The last decade was the hottest on record.",
            "Ocean heat content is at a record high, affecting marine ecosystems and fueling extreme weather."
          ],
          citation: "Source: UN WMO State of the Global Climate 2023",
          interact: {
            question: "Why does record-high ocean heat content directly fuel more extreme weather events?",
            options: [
              "It forces colder air into the upper stratosphere",
              "It reduces the salinity of the oceans, stopping wind currents",
              "It evaporates enormous amounts of mass and energy into the atmosphere",
              "It increases the density of water, causing landmass shifts"
            ],
            correct: 2
          },
          action: {
            text: "Identify a drafty window at home and plan to seal it. (Optional: Photo)",
            xpReward: 20,
            simulatedPhoto: true
          }
        }
      ]
    },
    {
      id: 'sdg-6',
      title: "Clean Water",
      sdgNum: 6,
      image: "assets/img/sdg_6.png",
      color: "var(--color-sdg-6)",
      progress: 50,
      totalLessons: 4,
      lessons: [
        {
          id: '6-l1',
          title: "Water Scarcity",
          status: "available",
          learn: [
            "In 2024, 2.2 billion people still lack safely managed drinking water.",
            "Current progress needs to roughly triple to achieve universal access by 2030."
          ],
          citation: "Source: UN DESA Water Data 2024",
          interact: {
            question: "If 2.2 billion people lack safely managed drinking water, which socio-economic factor is most immediately impacted in developing nations?",
            options: [
              "Telecommunication infrastructure delays",
              "Girls' education and women's workforce participation",
              "Urban public transportation usage",
              "Industrial deforestation rates"
            ],
            correct: 1
          },
          action: {
            text: "Turn off the tap while brushing your teeth tonight. (Optional: Photo of your sink)",
            xpReward: 20,
            simulatedPhoto: true
          }
        }
      ]
    },
    {
      id: 'sdg-7',
      title: "Clean Energy",
      sdgNum: 7,
      image: "assets/img/sdg_7.png",
      color: "var(--color-sdg-7)",
      progress: 100,
      totalLessons: 4,
      lessons: [
        {
          id: '7-l1',
          title: "The Energy Transition",
          status: "completed",
          learn: [
            "The cost of solar energy has dropped by nearly 90% since 2010.",
            "However, 685 million people still live without basic electricity access."
          ],
          citation: "Source: UN SDG 7 Tracking Report",
          interact: {
            question: "Despite solar costs dropping 90%, 685 million remain without electricity. What is the primary barrier to closing this gap?",
            options: [
              "Raw material shortages for basic coal plants",
              "Lack of demand in off-grid rural regions",
              "Deficient financing and infrastructure in the Global South",
              "Legal restrictions on solar panel manufacturing"
            ],
            correct: 2
          },
          action: {
            text: "Switch one traditional bulb to an LED. (Optional: Photo of the bulb)",
            xpReward: 20,
            simulatedPhoto: true
          }
        }
      ]
    },
    {
      id: 'sdg-12',
      title: "Responsible Consumption",
      sdgNum: 12,
      image: "assets/img/sdg_12.png",
      color: "var(--color-sdg-12)",
      progress: 0,
      totalLessons: 4,
      lessons: [
         {
          id: '12-l1',
          title: "The Cost of Waste",
          status: "available",
          learn: [
            "Globally, more than 1 billion meals are wasted every single day.",
            "Electronic waste surpassed 7.8kg per person globally in 2022."
          ],
          citation: "Source: UN Environment Programme 2024",
          interact: {
            question: "Considering that 1 billion meals are wasted daily, what hidden secondary harm does this cause beyond food insecurity?",
            options: [
              "It forces immediate deflation of currency markets",
              "It generates massive amounts of methane as it rots in landfills",
              "It accelerates global soil calcification",
              "It completely halts the nitrogen cycle"
            ],
            correct: 1
          },
          action: {
            text: "Plan your meals to ensure zero food waste today. (Optional: Photo of your clean plate)",
            xpReward: 20,
            simulatedPhoto: true
          }
        }
      ]
    },
    {
      id: 'sdg-15',
      title: "Life on Land",
      sdgNum: 15,
      image: "assets/img/sdg_15.png",
      color: "var(--color-sdg-15)",
      progress: 0,
      totalLessons: 3,
      lessons: [
        {
          id: '15-l1',
          title: "Threatened Ecosystems",
          status: "available",
          learn: [
            "Over 1 million plant and animal species are currently threatened with extinction.",
            "SDG 15 remains one of the most off-track goals globally moving into 2025."
          ],
          citation: "Source: UN DESA SDG Report 2025",
          interact: {
            question: "Why is the loss of 1 million species considered an existential threat even to human survival?",
            options: [
              "Because fewer species mean cities inherently become colder",
              "Because it destabilizes the biodiversity needed for food security and medicine",
              "Because humans rely on specific endangered species for basic transport",
              "Because it directly reduces the amount of breathable oxygen by 99%"
            ],
            correct: 1
          },
          action: {
            text: "Plant a seed, start a small herb garden, or water a local plant. (Optional: Photo of the plant)",
            xpReward: 20,
            simulatedPhoto: true
          }
        }
      ]
    }
  ]
};

export function getPlayerLevelInfo(xp) {
  let currentTitle = LEVEL_THRESHOLDS[0].title;
  let nextXp = LEVEL_THRESHOLDS[1].xp;
  let levelIndex = 1;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) {
      currentTitle = LEVEL_THRESHOLDS[i].title;
      levelIndex = i + 1;
      nextXp = LEVEL_THRESHOLDS[i + 1] ? LEVEL_THRESHOLDS[i + 1].xp : xp;
    }
  }

  return { level: levelIndex, title: currentTitle, currentXp: xp, nextLevelXp: nextXp };
}

export async function fetchLeaderboard() {
  if (!supabase || SUPABASE_URL.includes('YOUR_PROJECT_ID')) return null;
  const { data, error } = await supabase.from('players').select('*').order('xp', { ascending: false }).limit(10);
  if (error) { 
    console.warn("Could not fetch leaderboard (table might not exist):", error); 
    return null; 
  }
  return data;
}

export async function syncPlayerProgress() {
  if (!supabase || SUPABASE_URL.includes('YOUR_PROJECT_ID')) return;
  const { error } = await supabase.from('players').upsert({
    id: state.player.id,
    name: state.player.name,
    xp: state.player.xp,
    streak_days: state.player.streakDays,
    impact_stats: state.player.impact,
    updated_at: new Date().toISOString()
  });
  if (error) console.warn("Could not sync progress (table might not exist):", error);
}
