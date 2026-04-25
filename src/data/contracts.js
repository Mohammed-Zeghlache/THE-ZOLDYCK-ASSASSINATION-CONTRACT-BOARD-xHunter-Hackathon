// src/data/contracts.js
export const contracts = [
  { id: 1, name: "The Silver Serpent", city: "Yorknew", baseGold: 5000, baseTime: 3, deadline: 15, difficulty: 1, requiredSkills: ["Stealth"], rewards: { Stealth: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 2, name: "Crimson Count", city: "Yorknew", baseGold: 8000, baseTime: 4, deadline: 20, difficulty: 2, requiredSkills: ["Stealth", "Combat"], rewards: { Combat: 2, Stealth: 1 }, isTrap: false, complicationChance: 0.2 },
  { id: 3, name: "The Phantom Duke", city: "Dolfe", baseGold: 12000, baseTime: 5, deadline: 35, difficulty: 3, requiredSkills: ["Combat", "Tracking"], rewards: { Combat: 3, Tracking: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 4, name: "Shadow Broker", city: "Dolfe", baseGold: 10000, baseTime: 3, deadline: 28, difficulty: 2, requiredSkills: ["Stealth", "Tracking"], rewards: { Stealth: 2, Tracking: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 5, name: "The Iron Fist", city: "Padokea", baseGold: 15000, baseTime: 6, deadline: 45, difficulty: 3, requiredSkills: ["Combat"], rewards: { Combat: 3 }, isTrap: false, complicationChance: 0.2 },
  { id: 6, name: "Venom Queen", city: "Padokea", baseGold: 9000, baseTime: 3, deadline: 30, difficulty: 2, requiredSkills: ["Tracking", "Stealth"], rewards: { Tracking: 2, Stealth: 1 }, isTrap: false, complicationChance: 0.2 },
  { id: 7, name: "The Puppet Master", city: "Kukuroo", baseGold: 20000, baseTime: 7, deadline: 60, difficulty: 4, requiredSkills: ["Combat", "Tracking", "Stealth"], rewards: { Combat: 3, Tracking: 3, Stealth: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 8, name: "Blade of Heaven", city: "Kukuroo", baseGold: 18000, baseTime: 5, deadline: 55, difficulty: 4, requiredSkills: ["Combat", "Stealth"], rewards: { Combat: 2, Stealth: 3 }, isTrap: false, complicationChance: 0.2 },
  { id: 9, name: "The Trickster", city: "Swaldani", baseGold: 7000, baseTime: 2, deadline: 18, difficulty: 1, requiredSkills: ["Tracking"], rewards: { Tracking: 2 }, isTrap: true, complicationChance: 0.3 },
  { id: 10, name: "Nightmare King", city: "Swaldani", baseGold: 25000, baseTime: 8, deadline: 80, difficulty: 5, requiredSkills: ["Combat", "Tracking", "Stealth"], rewards: { Combat: 4, Tracking: 4, Stealth: 4 }, isTrap: false, complicationChance: 0.25 },
  { id: 11, name: "The Whisper", city: "HuntersCity", baseGold: 6000, baseTime: 2, deadline: 22, difficulty: 1, requiredSkills: ["Stealth"], rewards: { Stealth: 1 }, isTrap: false, complicationChance: 0.15 },
  { id: 12, name: "Stone Guardian", city: "HuntersCity", baseGold: 11000, baseTime: 4, deadline: 40, difficulty: 2, requiredSkills: ["Combat"], rewards: { Combat: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 13, name: "Wind Walker", city: "Yorknew", baseGold: 8500, baseTime: 3, deadline: 32, difficulty: 2, requiredSkills: ["Tracking", "Stealth"], rewards: { Tracking: 1, Stealth: 2 }, isTrap: false, complicationChance: 0.2 },
  { id: 14, name: "The Reaper", city: "Dolfe", baseGold: 22000, baseTime: 6, deadline: 70, difficulty: 4, requiredSkills: ["Combat", "Tracking"], rewards: { Combat: 3, Tracking: 3 }, isTrap: false, complicationChance: 0.2 },
  { id: 15, name: "Golden Eye", city: "Padokea", baseGold: 9500, baseTime: 3, deadline: 38, difficulty: 2, requiredSkills: ["Tracking"], rewards: { Tracking: 2 }, isTrap: true, complicationChance: 0.25 }
];

export const travelTimes = {
  "Kukuroo": { "Kukuroo": 0, "Yorknew": 3, "Dolfe": 4, "Padokea": 2, "Swaldani": 5, "HuntersCity": 4 },
  "Yorknew": { "Kukuroo": 3, "Yorknew": 0, "Dolfe": 2, "Padokea": 3, "Swaldani": 4, "HuntersCity": 2 },
  "Dolfe": { "Kukuroo": 4, "Yorknew": 2, "Dolfe": 0, "Padokea": 3, "Swaldani": 3, "HuntersCity": 3 },
  "Padokea": { "Kukuroo": 2, "Yorknew": 3, "Dolfe": 3, "Padokea": 0, "Swaldani": 4, "HuntersCity": 3 },
  "Swaldani": { "Kukuroo": 5, "Yorknew": 4, "Dolfe": 3, "Padokea": 4, "Swaldani": 0, "HuntersCity": 2 },
  "HuntersCity": { "Kukuroo": 4, "Yorknew": 2, "Dolfe": 3, "Padokea": 3, "Swaldani": 2, "HuntersCity": 0 }
};

export const cities = ["Kukuroo", "Yorknew", "Dolfe", "Padokea", "Swaldani", "HuntersCity"];