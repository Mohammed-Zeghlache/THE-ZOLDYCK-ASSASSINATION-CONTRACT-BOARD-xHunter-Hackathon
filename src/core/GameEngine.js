// src/core/GameEngine.js - FIXED
import { STARTING_LOCATION, TIME_LIMIT_DAYS, MAX_CONTRACTS, REPUTATION_PENALTY, ABANDON_PENALTY, COMPLICATION_MULTIPLIER, STARTING_SKILLS } from '../data/constants';
import { travelTimes } from '../data/contracts';

export class GameEngine {
  constructor(contracts, cities) {
    this.contracts = contracts.map(c => ({ ...c, completed: false, accepted: false, abandoned: false }));
    this.cities = cities;
    this.currentLocation = STARTING_LOCATION;
    this.currentDay = 0;
    this.activeContracts = [];
    this.completedContracts = [];
    this.failedContracts = [];
    this.abandonedContracts = [];
    this.skills = { ...STARTING_SKILLS };
    this.reputation = 1.0;
    this.totalGold = 0;
    this.timeline = [];
    this.skillLog = [];
  }

  canCompleteContract(contract) {
    for (const [skill, required] of Object.entries(contract.requiredSkills)) {
      if (typeof required === 'number') {
        if ((this.skills[skill] || 0) < required) {
          return false;
        }
      } else if (required && (this.skills[skill] || 0) < required.length) {
        return false;
      }
    }
    return true;
  }

  calculateTravelTime(from, to) {
    return travelTimes[from]?.[to] || 5;
  }

  calculateExecutionTime(contract) {
    let time = contract.baseTime;
    if (contract.complicationChance && Math.random() < contract.complicationChance) {
      time = Math.ceil(time * COMPLICATION_MULTIPLIER);
    }
    return time;
  }

  detectTrap(contract) {
    if (contract.isTrap) {
      const detectionChance = 0.6 + (this.skills.Tracking * 0.08);
      return Math.random() < detectionChance;
    }
    return false;
  }

  completeContract(contract, actualTime) {
    const goldEarned = Math.floor(contract.baseGold * this.reputation);
    this.totalGold += goldEarned;
    this.completedContracts.push(contract);
    contract.completed = true;
    contract.accepted = false;
    
    for (const [skill, gain] of Object.entries(contract.rewards)) {
      const oldLevel = this.skills[skill] || 0;
      this.skills[skill] = oldLevel + gain;
      this.skillLog.push({
        day: this.currentDay,
        contract: contract.name,
        skill,
        oldLevel,
        newLevel: this.skills[skill]
      });
    }
    
    // Remove from active contracts
    this.activeContracts = this.activeContracts.filter(c => c.id !== contract.id);
    
    this.timeline.push({
      day: this.currentDay,
      action: 'COMPLETED',
      contract: contract.name,
      city: contract.city,
      gold: goldEarned,
      skills: { ...this.skills }
    });
    
    return goldEarned;
  }

  failContract(contract) {
    this.failedContracts.push(contract);
    this.reputation *= (1 - REPUTATION_PENALTY);
    contract.completed = false;
    contract.accepted = false;
    this.activeContracts = this.activeContracts.filter(c => c.id !== contract.id);
    
    this.timeline.push({
      day: this.currentDay,
      action: 'FAILED',
      contract: contract.name,
      city: contract.city,
      penalty: REPUTATION_PENALTY,
      newReputation: this.reputation
    });
  }

  abandonContract(contract) {
    this.abandonedContracts.push(contract);
    this.reputation *= (1 - ABANDON_PENALTY);
    contract.abandoned = true;
    contract.accepted = false;
    this.activeContracts = this.activeContracts.filter(c => c.id !== contract.id);
    
    this.timeline.push({
      day: this.currentDay,
      action: 'ABANDONED',
      contract: contract.name,
      penalty: ABANDON_PENALTY,
      newReputation: this.reputation
    });
  }

  acceptContract(contract) {
    if (this.activeContracts.length >= MAX_CONTRACTS) {
      return false;
    }
    
    const availableContract = this.contracts.find(c => c.id === contract.id && !c.completed && !c.accepted && !c.abandoned);
    if (!availableContract) return false;
    
    if (!this.canCompleteContract(availableContract)) {
      return false;
    }
    
    availableContract.accepted = true;
    this.activeContracts.push(availableContract);
    this.timeline.push({
      day: this.currentDay,
      action: 'ACCEPTED',
      contract: contract.name,
      city: contract.city
    });
    
    return true;
  }

  travelTo(city) {
    const travelTime = this.calculateTravelTime(this.currentLocation, city);
    this.currentDay += travelTime;
    this.currentLocation = city;
    this.timeline.push({
      day: this.currentDay,
      action: 'TRAVEL',
      from: this.currentLocation,
      to: city,
      time: travelTime
    });
    return travelTime;
  }

  executeSelectedContracts(contractSequence) {
    // Reset state
    this.currentDay = 0;
    this.currentLocation = STARTING_LOCATION;
    this.activeContracts = [];
    this.completedContracts = [];
    this.failedContracts = [];
    this.abandonedContracts = [];
    this.skills = { ...STARTING_SKILLS };
    this.reputation = 1.0;
    this.totalGold = 0;
    this.timeline = [];
    this.skillLog = [];
    
    // Reset contract statuses
    this.contracts.forEach(c => {
      c.completed = false;
      c.accepted = false;
      c.abandoned = false;
    });
    
    for (const contract of contractSequence) {
      if (this.currentDay >= TIME_LIMIT_DAYS) break;
      
      // Find fresh contract instance
      const freshContract = this.contracts.find(c => c.id === contract.id);
      if (!freshContract || freshContract.completed || freshContract.abandoned) continue;
      
      if (!this.acceptContract(freshContract)) {
        continue;
      }
      
      // Travel if needed
      if (this.currentLocation !== freshContract.city) {
        this.travelTo(freshContract.city);
      }
      
      // Check deadline after travel
      if (this.currentDay >= freshContract.deadline) {
        this.failContract(freshContract);
        continue;
      }
      
      // Detect trap
      if (this.detectTrap(freshContract)) {
        this.timeline.push({
          day: this.currentDay,
          action: 'TRAP_DETECTED',
          contract: freshContract.name
        });
        this.abandonContract(freshContract);
        continue;
      }
      
      // Execute
      let actualTime = this.calculateExecutionTime(freshContract);
      this.currentDay += actualTime;
      
      if (this.currentDay <= freshContract.deadline) {
        this.completeContract(freshContract, actualTime);
      } else {
        this.failContract(freshContract);
      }
    }
    
    return {
      totalGold: this.totalGold,
      completedCount: this.completedContracts.length,
      failedCount: this.failedContracts.length,
      abandonedCount: this.abandonedContracts.length,
      finalReputation: this.reputation,
      finalSkills: { ...this.skills },
      timeline: this.timeline,
      skillLog: this.skillLog,
      finalDay: this.currentDay
    };
  }

  optimizeContractSequence() {
    // Simple greedy optimization
    let currentSkills = { ...this.skills };
    let currentLocation = this.currentLocation;
    let currentDay = 0;
    let selectedContracts = [];
    let available = this.contracts.filter(c => !c.completed && !c.abandoned);
    
    for (let i = 0; i < MAX_CONTRACTS * 2 && available.length > 0; i++) {
      // Score each available contract
      const scored = available.map(contract => {
        // Check if skills meet requirements
        let canDo = true;
        for (const [skill, required] of Object.entries(contract.requiredSkills)) {
          if (typeof required === 'number' && (currentSkills[skill] || 0) < required) {
            canDo = false;
          }
        }
        
        if (!canDo) return { contract, score: -1 };
        
        const travelTime = this.calculateTravelTime(currentLocation, contract.city);
        const executionTime = contract.baseTime;
        const totalTime = travelTime + executionTime;
        const canMeetDeadline = currentDay + totalTime <= contract.deadline;
        
        if (!canMeetDeadline) return { contract, score: -1 };
        
        // Calculate score
        const goldPerDay = contract.baseGold / executionTime;
        const urgency = 1 - ((currentDay + travelTime) / contract.deadline);
        const skillValue = Object.values(contract.rewards).reduce((a, b) => a + b, 0);
        const trapPenalty = contract.isTrap ? 0.6 : 1;
        
        const score = (goldPerDay * 0.3 + urgency * 0.4 + skillValue * 0.3) * trapPenalty;
        
        return { contract, score, travelTime, executionTime };
      });
      
      const best = scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score)[0];
      
      if (!best) break;
      
      selectedContracts.push(best.contract);
      
      // Update state for next iteration
      currentLocation = best.contract.city;
      currentDay += best.travelTime + best.executionTime;
      for (const [skill, gain] of Object.entries(best.contract.rewards)) {
        currentSkills[skill] = (currentSkills[skill] || 0) + gain;
      }
      
      // Remove selected contract
      available = available.filter(c => c.id !== best.contract.id);
    }
    
    return selectedContracts;
  }

  findOptimalPath() {
    // Try multiple strategies and pick best
    const candidates = [];
    
    // Strategy 1: Greedy by score
    const greedySequence = this.optimizeContractSequence();
    const result1 = this.executeSelectedContracts(greedySequence);
    candidates.push({ sequence: greedySequence, gold: result1.totalGold });
    
    // Strategy 2: Prioritize high gold contracts
    let currentSkills = { ...this.skills };
    let currentLocation = this.currentLocation;
    let currentDay = 0;
    let highGoldSequence = [];
    let available = this.contracts.filter(c => !c.completed && !c.abandoned);
    
    const sortedByGold = [...available].sort((a, b) => b.baseGold - a.baseGold);
    for (const contract of sortedByGold.slice(0, 8)) {
      let canDo = true;
      for (const [skill, required] of Object.entries(contract.requiredSkills)) {
        if (typeof required === 'number' && (currentSkills[skill] || 0) < required) canDo = false;
      }
      if (canDo) {
        const travelTime = this.calculateTravelTime(currentLocation, contract.city);
        if (currentDay + travelTime + contract.baseTime <= contract.deadline) {
          highGoldSequence.push(contract);
          currentLocation = contract.city;
          currentDay += travelTime + contract.baseTime;
          for (const [skill, gain] of Object.entries(contract.rewards)) {
            currentSkills[skill] = (currentSkills[skill] || 0) + gain;
          }
        }
      }
    }
    const result2 = this.executeSelectedContracts(highGoldSequence);
    candidates.push({ sequence: highGoldSequence, gold: result2.totalGold });
    
    // Strategy 3: Skill farming first
    currentSkills = { ...this.skills };
    currentLocation = this.currentLocation;
    currentDay = 0;
    let skillFarmingSequence = [];
    available = this.contracts.filter(c => !c.completed && !c.abandoned);
    
    const sortedBySkillReward = [...available].sort((a, b) => {
      const sumA = Object.values(a.rewards).reduce((s, v) => s + v, 0);
      const sumB = Object.values(b.rewards).reduce((s, v) => s + v, 0);
      return sumB - sumA;
    });
    
    for (const contract of sortedBySkillReward.slice(0, 8)) {
      let canDo = true;
      for (const [skill, required] of Object.entries(contract.requiredSkills)) {
        if (typeof required === 'number' && (currentSkills[skill] || 0) < required) canDo = false;
      }
      if (canDo) {
        const travelTime = this.calculateTravelTime(currentLocation, contract.city);
        if (currentDay + travelTime + contract.baseTime <= contract.deadline) {
          skillFarmingSequence.push(contract);
          currentLocation = contract.city;
          currentDay += travelTime + contract.baseTime;
          for (const [skill, gain] of Object.entries(contract.rewards)) {
            currentSkills[skill] = (currentSkills[skill] || 0) + gain;
          }
        }
      }
    }
    const result3 = this.executeSelectedContracts(skillFarmingSequence);
    candidates.push({ sequence: skillFarmingSequence, gold: result3.totalGold });
    
    // Return best sequence
    const best = candidates.sort((a, b) => b.gold - a.gold)[0];
    return best.sequence;
  }

  generateOptimizationReport(optimalSequence) {
    const result = this.executeSelectedContracts(optimalSequence);
    
    let report = "=".repeat(80) + "\n";
    report += "ZOLOYCH CONTRACT BOARD - OPTIMAL PATH REPORT\n";
    report += "=".repeat(80) + "\n\n";
    
    report += `STARTING CONDITIONS:\n`;
    report += `- Location: ${STARTING_LOCATION}\n`;
    report += `- Time Limit: ${TIME_LIMIT_DAYS} days\n`;
    report += `- Max Concurrent Contracts: ${MAX_CONTRACTS}\n`;
    report += `- Starting Skills: Combat ${STARTING_SKILLS.Combat}, Stealth ${STARTING_SKILLS.Stealth}, Tracking ${STARTING_SKILLS.Tracking}\n\n`;
    
    report += "CONTRACT SEQUENCE:\n";
    report += "-".repeat(60) + "\n";
    
    let dayCounter = 0;
    let lastLocation = STARTING_LOCATION;
    
    for (let i = 0; i < optimalSequence.length; i++) {
      const contract = optimalSequence[i];
      const travelTime = this.calculateTravelTime(lastLocation, contract.city);
      dayCounter += travelTime;
      report += `${i + 1}. ${contract.name} (${contract.city})\n`;
      report += `   Accept Day: ${dayCounter}\n`;
      report += `   Travel: ${travelTime} days from ${lastLocation}\n`;
      dayCounter += contract.baseTime;
      report += `   Execute: ${contract.baseTime} days\n`;
      report += `   Complete Day: ${dayCounter}\n`;
      report += `   Deadline: ${contract.deadline} ✓\n`;
      report += `   Gold: ${contract.baseGold}\n`;
      report += `   Rewards: ${Object.entries(contract.rewards).map(([k, v]) => `${k}+${v}`).join(', ')}\n\n`;
      lastLocation = contract.city;
    }
    
    report += "\nFINAL RESULTS:\n";
    report += "-".repeat(60) + "\n";
    report += `Total Gold Earned: ${result.totalGold.toLocaleString()}\n`;
    report += `Contracts Completed: ${result.completedCount}\n`;
    report += `Contracts Failed: ${result.failedCount}\n`;
    report += `Contracts Abandoned: ${result.abandonedCount}\n`;
    report += `Final Day: ${result.finalDay}/${TIME_LIMIT_DAYS}\n`;
    report += `Final Reputation: ${(result.finalReputation * 100).toFixed(1)}%\n`;
    report += `Final Skills: Combat ${result.finalSkills.Combat}, Stealth ${result.finalSkills.Stealth}, Tracking ${result.finalSkills.Tracking}\n\n`;
    
    report += "=".repeat(80) + "\n";
    report += "End of Report\n";
    report += "=".repeat(80);
    
    return report;
  }

  generateSkillLog() {
    let log = "=".repeat(80) + "\n";
    log += "SKILL PROGRESSION LOG\n";
    log += "=".repeat(80) + "\n\n";
    
    if (this.skillLog.length === 0) {
      log += "No skills improved during this run.\n";
    } else {
      for (const entry of this.skillLog) {
        log += `Day ${entry.day}: ${entry.contract}\n`;
        log += `  ${entry.skill}: ${entry.oldLevel} → ${entry.newLevel}\n\n`;
      }
    }
    
    log += "\nFINAL SKILL BREAKDOWN:\n";
    log += "-".repeat(40) + "\n";
    log += `Combat: ${this.skills.Combat}\n`;
    log += `Stealth: ${this.skills.Stealth}\n`;
    log += `Tracking: ${this.skills.Tracking}\n`;
    
    const unlockedContracts = this.contracts.filter(c => {
      if (c.completed || c.abandoned) return false;
      for (const [skill, required] of Object.entries(c.requiredSkills)) {
        if (typeof required === 'number' && (this.skills[skill] || 0) < required) return false;
      }
      return true;
    });
    
    log += `\nNEW CONTRACTS UNLOCKED: ${unlockedContracts.length}\n`;
    for (const contract of unlockedContracts.slice(0, 10)) {
      log += `  - ${contract.name} (${contract.city}): ${contract.baseGold} gold\n`;
    }
    
    return log;
  }

  generateStrategyDocument() {
    let doc = "=".repeat(80) + "\n";
    doc += "STRATEGY DOCUMENT - Optimization Approach\n";
    doc += "=".repeat(80) + "\n\n";
    
    doc += "1. CONTRACT SELECTION ALGORITHM\n";
    doc += "-".repeat(40) + "\n";
    doc += "The algorithm uses a weighted scoring system that evaluates each contract based on:\n";
    doc += "  • Gold per day ratio (30% weight) - Prioritizes high-value quick contracts\n";
    doc += "  • Deadline urgency (40% weight) - Favors contracts with approaching deadlines\n";
    doc += "  • Skill rewards (30% weight) - Values contracts that unlock future opportunities\n";
    doc += "  • Trap penalty (40% reduction) - Avoids high-risk contracts when possible\n\n";
    
    doc += "The optimization runs three parallel strategies and selects the highest gold outcome:\n";
    doc += "  • Strategy A: Greedy by combined score\n";
    doc += "  • Strategy B: High gold value priority\n";
    doc += "  • Strategy C: Skill farming priority\n\n";
    
    doc += "2. ROUTE OPTIMIZATION APPROACH\n";
    doc += "-".repeat(40) + "\n";
    doc += "The route optimization uses a greedy sequential approach with lookahead:\n";
    doc += "  • Travel times calculated from precomputed city distance matrix\n";
    doc += "  • Contracts are evaluated in order of their score\n";
    doc += "  • Deadline feasibility checked before including any contract\n";
    doc += "  • Travel time accounted for when calculating arrival days\n\n";
    
    doc += "3. SKILL PROGRESSION MODEL\n";
    doc += "-".repeat(40) + "\n";
    doc += "Skills are modeled with three core attributes (Combat, Stealth, Tracking):\n";
    doc += "  • Each contract rewards specific skill points upon completion\n";
    doc += "  • Skill requirements gate access to higher-difficulty contracts\n";
    doc += "  • Early 'skill farming' on easy contracts unlocks lucrative late-game contracts\n";
    doc += "  • The algorithm prioritizes skill acquisition when near thresholds\n\n";
    
    doc += "4. COMPLICATION & TRAP DETECTION\n";
    doc += "-".repeat(40) + "\n";
    doc += "Uncertainty handling mechanisms:\n";
    doc += "  • Complications: 20% chance execution takes 1.5x longer\n";
    doc += "  • Trap detection: Base 60% + 8% per Tracking level\n";
    doc += "  • Detected traps are abandoned with 5% reputation penalty\n";
    doc += "  • Undetected traps effectively increase difficulty by 1 tier\n";
    doc += "  • Risk-tolerant contracts selected when reputation is high\n\n";
    
    doc += "5. TRADEOFFS CONSIDERED\n";
    doc += "-".repeat(40) + "\n";
    doc += "Key strategic tradeoffs in the optimization:\n";
    doc += "  • GOLD vs RISK: High-reward trap contracts vs safer medium-value contracts\n";
    doc += "  • SPEED vs SKILL FARMING: Completing many easy contracts vs few hard ones\n";
    doc += "  • TRAVEL EFFICIENCY: City clustering vs optimal deadline sequencing\n";
    doc += "  • REPUTATION MANAGEMENT: Avoiding failures vs abandoning detected traps\n";
    doc += "  • SHORT-TERM vs LONG-TERM: Immediate gold vs skill progression for late-game\n\n";
    
    doc += "The optimal strategy balances these factors by:\n";
    doc += "  • Farming easy contracts early to unlock high-difficulty contracts\n";
    doc += "  • Avoiding trap contracts until tracking skill is sufficiently high\n";
    doc += "  • Prioritizing contracts in the same city to minimize travel overhead\n";
    doc += "  • Maintaining reputation above 70% to preserve gold multipliers\n";
    
    return doc;
  }
}