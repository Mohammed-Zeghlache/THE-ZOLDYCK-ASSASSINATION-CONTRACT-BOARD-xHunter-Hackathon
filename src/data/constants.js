// src/data/constants.js - FIXED
export const STARTING_LOCATION = "Kukuroo";
export const TIME_LIMIT_DAYS = 200;
export const MAX_CONTRACTS = 5;
export const REPUTATION_PENALTY = 0.1;
export const ABANDON_PENALTY = 0.05;
export const COMPLICATION_MULTIPLIER = 1.5;

export const STARTING_SKILLS = {
  Combat: 1,
  Stealth: 1,
  Tracking: 1
};

export const DIFFICULTY_REQUIREMENTS = {
  1: { minSkill: 1, reward: 1.0 },
  2: { minSkill: 2, reward: 1.0 },
  3: { minSkill: 3, reward: 1.0 },
  4: { minSkill: 4, reward: 1.0 },
  5: { minSkill: 5, reward: 1.0 }
};