// ============================================
// RIVALRY MANAGER - THE GORILLA POSITION V2.0
// Complete Rivalry System with Auto-Escalation
// ============================================

class RivalryManager {
    constructor() {
        this.storage = storage;
        this.powerRankings = powerRankings;
    }

    /**
     * CREATE NEW RIVALRY
     */
    createRivalry(brand, wrestler1, wrestler2, intensity = 2) {
        const rivalry = new RivalryModel({
            brand: brand,
            wrestlers: [wrestler1, wrestler2],
            intensity: intensity,
            currentWeek: 1,
            totalWeeks: this.calculateOptimalLength(intensity),
            active: true,
            type: 'singles'
        });

        // Add to storage
        const rivalries = this.storage.getRivalries();
        rivalries.push(rivalry.toJSON());
        this.storage.saveRivalries(rivalries);

        // Mark wrestlers as in rivalry
        this.updateWrestlerRivalryStatus(brand, wrestler1, true);
        this.updateWrestlerRivalryStatus(brand, wrestler2, true);

        // Generate first suggested action
        this.suggestNextAction(rivalry.id);

        console.log(`🔥 New rivalry created: ${wrestler1} vs ${wrestler2} (Intensity ${intensity})`);
        return rivalry;
    }

    /**
     * CALCULATE OPTIMAL RIVALRY LENGTH
     * Based on intensity
     */
    calculateOptimalLength(intensity) {
        const lengths = {
            1: 3,  // Low intensity - short feud
            2: 4,  // Medium - standard 4 weeks
            3: 6,  // High - extended feud
            4: 8,  // Very high - long-term storyline
            5: 10  // Critical - epic feud
        };
        return lengths[intensity] || 4;
    }

    /**
     * UPDATE WRESTLER RIVALRY STATUS
     */
    updateWrestlerRivalryStatus(brand, wrestlerName, inRivalry) {
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (wrestler) {
            wrestler.activeRivalry = inRivalry;
            this.storage.saveRoster(brand, roster);
        }
    }

    /**
     * GET RIVALRY BY ID
     */
    getRivalry(rivalryId) {
        const rivalries = this.storage.getRivalries();
        return rivalries.find(r => r.id === rivalryId);
    }

    /**
     * GET ACTIVE RIVALRIES FOR BRAND
     */
    getActiveRivalries(brand) {
        const rivalries = this.storage.getRivalries();
        return rivalries.filter(r => r.active && r.brand === brand);
    }

    /**
     * PROGRESS RIVALRY WEEK
     * Advances to next week and suggests action
     */
    progressWeek(rivalryId) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        rivalry.currentWeek++;

        // Check if should end
        if (rivalry.currentWeek > rivalry.totalWeeks) {
            this.endRivalry(rivalryId, 'Completed full cycle');
            return true;
        }

        // Suggest next action
        this.suggestNextAction(rivalryId);

        this.storage.saveRivalries(rivalries);
        console.log(`📅 Rivalry progressed to Week ${rivalry.currentWeek}`);
        
        return true;
    }

    /**
     * ESCALATE RIVALRY INTENSITY
     * Auto-escalates based on triggers
     */
    escalateIntensity(rivalryId, trigger = '') {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        const oldIntensity = rivalry.intensity;
        
        // Can't go above 5 (Critical)
        if (rivalry.intensity >= 5) {
            console.log(`🔥 Rivalry already at maximum intensity (5)`);
            return false;
        }

        rivalry.intensity++;
        
        // Track escalation trigger
        rivalry.escalationTriggers.push({
            week: rivalry.currentWeek,
            trigger: trigger,
            oldIntensity: oldIntensity,
            newIntensity: rivalry.intensity
        });

        // Add to history
        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'Intensity Escalation',
            description: `Intensity increased to ${rivalry.intensity}/5 - ${trigger}`
        });

        // Extend total weeks if escalated
        if (rivalry.intensity >= 4 && rivalry.totalWeeks < 8) {
            rivalry.totalWeeks = 8;
        }

        this.storage.saveRivalries(rivalries);
        
        console.log(`🔥 Rivalry intensity escalated: ${oldIntensity} → ${rivalry.intensity} (${trigger})`);
        return true;
    }

    /**
     * AUTO-ESCALATE BASED ON EVENTS
     * Checks for escalation triggers
     */
    checkEscalationTriggers(rivalryId, event) {
        const triggers = {
            'interference': 'Interference in match',
            'attack': 'Post-match attack',
            'personal': 'Personal attack',
            'family': 'Family mentioned',
            'title': 'Title shot denied',
            'injury': 'Injury caused',
            'betrayal': 'Betrayal/Turn'
        };

        if (triggers[event]) {
            this.escalateIntensity(rivalryId, triggers[event]);
        }
    }

    /**
     * SUGGEST NEXT ACTION
     * Based on week and intensity
     */
    suggestNextAction(rivalryId) {
        const rivalry = this.getRivalry(rivalryId);
        if (!rivalry) return null;

        const week = rivalry.currentWeek;
        const intensity = rivalry.intensity;

        // Action suggestions by intensity
        const actions = {
            1: {
                promo: ['Respectful Challenge', 'Friendly Competition Promo', 'Handshake Refusal'],
                match: ['Standard Singles', 'Tag Team (w/ Partners)']
            },
            2: {
                promo: ['Call-Out', 'Promo Interrupt', 'Interview Interruption'],
                match: ['Singles', 'Tag Team', '2-out-of-3 Falls']
            },
            3: {
                promo: ['Heated Confrontation', 'Contract Signing', 'Backstage Brawl'],
                match: ['No DQ', 'Falls Count Anywhere', 'Singles (Stipulation Tease)']
            },
            4: {
                promo: ['Personal Attack', 'Family Mentioned', 'Career Threats'],
                match: ['Steel Cage', 'Ladder Match', 'Street Fight']
            },
            5: {
                promo: ['Career vs Career Setup', 'Loser Leaves Town', 'Retirement Match Tease'],
                match: ['Hell in a Cell', 'I Quit', 'Last Man Standing']
            }
        };

        const intensityActions = actions[intensity] || actions[2];
        
        // Alternate between promo and match
        const isMatchWeek = week % 2 === 1;
        const actionType = isMatchWeek ? 'match' : 'promo';
        const actionList = intensityActions[actionType];
        
        const suggested = actionList[week % actionList.length];

        rivalry.nextSuggestedAction = {
            type: actionType,
            action: suggested,
            week: week
        };

        const rivalries = this.storage.getRivalries();
        const index = rivalries.findIndex(r => r.id === rivalryId);
        rivalries[index] = rivalry;
        this.storage.saveRivalries(rivalries);

        return suggested;
    }

    /**
     * ADD RIVALRY ACTION
     * Records what happened this week
     */
    addAction(rivalryId, actionType, description) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        rivalry.history.push({
            week: rivalry.currentWeek,
            action: actionType,
            description: description
        });

        rivalry.lastAction = {
            type: actionType,
            description: description,
            week: rivalry.currentWeek
        };

        this.storage.saveRivalries(rivalries);
        console.log(`📝 Rivalry action added: ${actionType} - ${description}`);
        
        return true;
    }

    /**
     * RECORD MATCH RESULT IN RIVALRY
     */
    recordMatchResult(rivalryId, winner) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        rivalry.matchCount++;

        // Update win counts
        if (winner === rivalry.wrestlers[0]) {
            rivalry.wrestler1Wins++;
        } else if (winner === rivalry.wrestlers[1]) {
            rivalry.wrestler2Wins++;
        }

        // Add to history
        const loser = rivalry.wrestlers.find(w => w !== winner);
        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'Match',
            description: `${winner} defeats ${loser}`
        });

        this.storage.saveRivalries(rivalries);
        console.log(`🔥 Rivalry match recorded: ${winner} wins (${rivalry.wrestler1Wins}-${rivalry.wrestler2Wins})`);
        
        return true;
    }

    /**
     * SCHEDULE PPV MATCH
     * Auto-schedules when rivalry reaches final weeks
     */
    schedulePPVMatch(rivalryId, ppvName) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        // Determine match type based on intensity
        let matchType = 'Singles';
        
        if (rivalry.intensity === 5) {
            // Critical - Hell in a Cell, I Quit, Last Man Standing
            matchType = ['Hell in a Cell', 'I Quit', 'Last Man Standing'][Math.floor(Math.random() * 3)];
        } else if (rivalry.intensity === 4) {
            // Very High - Steel Cage, Ladder, Street Fight
            matchType = ['Steel Cage', 'Ladder Match', 'Street Fight'][Math.floor(Math.random() * 3)];
        } else if (rivalry.intensity === 3) {
            // High - No DQ or standard with stakes
            matchType = Math.random() > 0.5 ? 'No DQ' : 'Singles';
        }

        rivalry.ppvScheduled = true;
        rivalry.ppvEvent = ppvName;
        rivalry.ppvMatchType = matchType;

        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'PPV Match Scheduled',
            description: `${rivalry.wrestlers[0]} vs ${rivalry.wrestlers[1]} - ${matchType} at ${ppvName}`
        });

        this.storage.saveRivalries(rivalries);
        
        console.log(`🎯 PPV match scheduled: ${matchType} at ${ppvName}`);
        return true;
    }

    /**
     * END RIVALRY
     */
    endRivalry(rivalryId, reason = '') {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        rivalry.active = false;

        // Mark wrestlers as no longer in rivalry
        this.updateWrestlerRivalryStatus(rivalry.brand, rivalry.wrestlers[0], false);
        this.updateWrestlerRivalryStatus(rivalry.brand, rivalry.wrestlers[1], false);

        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'Rivalry Ended',
            description: reason || 'Rivalry concluded'
        });

        this.storage.saveRivalries(rivalries);
        
        console.log(`✅ Rivalry ended: ${rivalry.wrestlers[0]} vs ${rivalry.wrestlers[1]} (${reason})`);
        return true;
    }

    /**
     * EXTEND RIVALRY
     */
    extendRivalry(rivalryId, additionalWeeks = 4) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        rivalry.totalWeeks += additionalWeeks;

        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'Rivalry Extended',
            description: `Extended by ${additionalWeeks} weeks (new total: ${rivalry.totalWeeks})`
        });

        this.storage.saveRivalries(rivalries);
        
        console.log(`📅 Rivalry extended: +${additionalWeeks} weeks (Total: ${rivalry.totalWeeks})`);
        return true;
    }

    /**
     * GET RIVALRY TIMELINE
     * Full chronological history
     */
    getTimeline(rivalryId) {
        const rivalry = this.getRivalry(rivalryId);
        if (!rivalry) return [];

        return rivalry.history.sort((a, b) => a.week - b.week);
    }

    /**
     * GET RIVALRY STATISTICS
     */
    getStatistics(rivalryId) {
        const rivalry = this.getRivalry(rivalryId);
        if (!rivalry) return null;

        return {
            wrestlers: rivalry.wrestlers,
            intensity: rivalry.intensity,
            currentWeek: rivalry.currentWeek,
            totalWeeks: rivalry.totalWeeks,
            matchCount: rivalry.matchCount,
            series: `${rivalry.wrestler1Wins}-${rivalry.wrestler2Wins}`,
            winner: rivalry.wrestler1Wins > rivalry.wrestler2Wins ? rivalry.wrestlers[0] :
                    rivalry.wrestler2Wins > rivalry.wrestler1Wins ? rivalry.wrestlers[1] :
                    'Tied',
            escalations: rivalry.escalationTriggers.length,
            ppvScheduled: rivalry.ppvScheduled,
            ppvEvent: rivalry.ppvEvent
        };
    }

    /**
     * EXPORT RIVALRY AS TEXT
     */
    exportRivalryCard(rivalryId) {
        const rivalry = this.getRivalry(rivalryId);
        if (!rivalry) return '';

        let text = `=== RIVALRY: ${rivalry.wrestlers[0]} vs ${rivalry.wrestlers[1]} ===\n\n`;
        text += `Intensity: ${rivalry.intensity}/5\n`;
        text += `Week: ${rivalry.currentWeek}/${rivalry.totalWeeks}\n`;
        text += `Series: ${rivalry.wrestler1Wins}-${rivalry.wrestler2Wins}\n`;
        text += `Brand: ${rivalry.brand.toUpperCase()}\n\n`;

        if (rivalry.ppvScheduled) {
            text += `🎯 PPV MATCH SCHEDULED:\n`;
            text += `${rivalry.ppvEvent} - ${rivalry.ppvMatchType}\n\n`;
        }

        text += `TIMELINE:\n`;
        rivalry.history.forEach(h => {
            text += `Week ${h.week}: ${h.action} - ${h.description}\n`;
        });

        if (rivalry.nextSuggestedAction) {
            text += `\nNEXT SUGGESTED ACTION:\n`;
            text += `${rivalry.nextSuggestedAction.action} (${rivalry.nextSuggestedAction.type})\n`;
        }

        return text;
    }

    /**
     * DELETE RIVALRY
     */
    deleteRivalry(rivalryId) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;

        // Mark wrestlers as no longer in rivalry
        this.updateWrestlerRivalryStatus(rivalry.brand, rivalry.wrestlers[0], false);
        this.updateWrestlerRivalryStatus(rivalry.brand, rivalry.wrestlers[1], false);

        // Remove from storage
        const filtered = rivalries.filter(r => r.id !== rivalryId);
        this.storage.saveRivalries(filtered);

        console.log(`🗑 Rivalry deleted: ${rivalry.wrestlers[0]} vs ${rivalry.wrestlers[1]}`);
        return true;
    }
}

// Create global rivalry manager instance
const rivalryManager = new RivalryManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RivalryManager;
}
