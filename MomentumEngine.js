// ============================================
// MOMENTUM ENGINE - THE GORILLA POSITION V2.0
// Automatic Momentum Tracking System
// ============================================

class MomentumEngine {
    constructor() {
        this.storage = storage;
    }

    /**
     * UPDATE MOMENTUM AFTER MATCH
     * Called automatically after every match
     */
    updateMomentum(brand, match) {
        const roster = this.storage.getRoster(brand);
        
        match.participants.forEach(participantName => {
            const wrestler = roster.find(w => w.name === participantName);
            if (!wrestler) return;
            
            const won = participantName === match.winner;
            const opponent = roster.find(w => 
                match.participants.includes(w.name) && w.name !== participantName
            );
            
            this.evaluateMomentum(wrestler, won, opponent);
        });
        
        this.storage.saveRoster(brand, roster);
    }

    /**
     * EVALUATE AND UPDATE WRESTLER MOMENTUM
     * Based on WWE 2K25 logic
     */
    evaluateMomentum(wrestler, won, opponent) {
        // RULE 1: Championship wins = Auto Rising
        if (won && opponent && opponent.championship) {
            wrestler.momentum = WWE2K25.MOMENTUM.RISING;
            wrestler.momentumWeeks = 0;
            console.log(`📈 ${wrestler.name} momentum RISING (Championship win)`);
            return;
        }
        
        // RULE 2: Win against higher-ranked = Rising
        if (won && opponent && opponent.powerRanking > wrestler.powerRanking + 10) {
            wrestler.momentum = WWE2K25.MOMENTUM.RISING;
            wrestler.momentumWeeks = 0;
            console.log(`📈 ${wrestler.name} momentum RISING (Upset victory)`);
            return;
        }
        
        // RULE 3: 3+ consecutive losses = Falling
        if (wrestler.consecutiveLosses >= WWE2K25.BOOKING_RULES.MAX_CONSECUTIVE_LOSSES) {
            wrestler.momentum = WWE2K25.MOMENTUM.FALLING;
            wrestler.momentumWeeks = 0;
            console.log(`📉 ${wrestler.name} momentum FALLING (${wrestler.consecutiveLosses} straight losses)`);
            return;
        }
        
        // RULE 4: Loss to lower-ranked = Falling
        if (!won && opponent && opponent.powerRanking < wrestler.powerRanking - 10) {
            wrestler.momentum = WWE2K25.MOMENTUM.FALLING;
            wrestler.momentumWeeks = 0;
            console.log(`📉 ${wrestler.name} momentum FALLING (Loss to lower-ranked)`);
            return;
        }
        
        // RULE 5: Winning streak (3+) = Rising
        if (wrestler.consecutiveWins >= 3 && wrestler.momentum !== WWE2K25.MOMENTUM.RISING) {
            wrestler.momentum = WWE2K25.MOMENTUM.RISING;
            wrestler.momentumWeeks = 0;
            console.log(`📈 ${wrestler.name} momentum RISING (${wrestler.consecutiveWins} win streak)`);
            return;
        }
        
        // RULE 6: Otherwise maintain current momentum
        wrestler.momentumWeeks++;
        
        // RULE 7: Auto-reset after 6 weeks
        if (wrestler.momentumWeeks >= WWE2K25.BOOKING_RULES.MOMENTUM_RESET_WEEKS) {
            if (wrestler.momentum !== WWE2K25.MOMENTUM.NEUTRAL) {
                wrestler.momentum = WWE2K25.MOMENTUM.NEUTRAL;
                wrestler.momentumWeeks = 0;
                console.log(`➡️ ${wrestler.name} momentum RESET to neutral (6 weeks)`);
            }
        }
    }

    /**
     * MANUAL MOMENTUM CHANGE
     * For storyline purposes
     */
    setMomentum(brand, wrestlerName, newMomentum, reason = '') {
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (!wrestler) {
            console.error(`Wrestler not found: ${wrestlerName}`);
            return false;
        }
        
        const oldMomentum = wrestler.momentum;
        wrestler.momentum = newMomentum;
        wrestler.momentumWeeks = 0;
        
        this.storage.saveRoster(brand, roster);
        
        const icon = newMomentum === 'rising' ? '📈' : 
                    newMomentum === 'falling' ? '📉' : '➡️';
        
        console.log(`${icon} ${wrestlerName}: ${oldMomentum} → ${newMomentum}${reason ? ` (${reason})` : ''}`);
        return true;
    }

    /**
     * GET ALL RISING STARS
     */
    getRisingStars(brand) {
        const roster = this.storage.getRoster(brand);
        return roster
            .filter(w => w.momentum === WWE2K25.MOMENTUM.RISING)
            .sort((a, b) => b.powerRanking - a.powerRanking);
    }

    /**
     * GET ALL FALLING STARS
     */
    getFallingStars(brand) {
        const roster = this.storage.getRoster(brand);
        return roster
            .filter(w => w.momentum === WWE2K25.MOMENTUM.FALLING)
            .sort((a, b) => a.powerRanking - b.powerRanking); // Lowest first
    }

    /**
     * GET MOMENTUM BREAKDOWN FOR BRAND
     */
    getMomentumStats(brand) {
        const roster = this.storage.getRoster(brand);
        
        const stats = {
            rising: roster.filter(w => w.momentum === WWE2K25.MOMENTUM.RISING).length,
            neutral: roster.filter(w => w.momentum === WWE2K25.MOMENTUM.NEUTRAL).length,
            falling: roster.filter(w => w.momentum === WWE2K25.MOMENTUM.FALLING).length,
            total: roster.length
        };
        
        stats.risingPercent = Math.round((stats.rising / stats.total) * 100);
        stats.fallingPercent = Math.round((stats.falling / stats.total) * 100);
        
        return stats;
    }

    /**
     * SUGGEST MOMENTUM-BASED BOOKING
     * Rising stars should get featured spots
     * Falling stars should rebuild on lower card
     */
    suggestBooking(brand) {
        const rising = this.getRisingStars(brand);
        const falling = this.getFallingStars(brand);
        
        const suggestions = [];
        
        // Rising stars suggestions
        rising.slice(0, 3).forEach(wrestler => {
            if (!wrestler.championship) {
                suggestions.push({
                    type: 'push',
                    wrestler: wrestler.name,
                    suggestion: `Feature in main event segment or #1 contender match`,
                    reason: `Rising momentum (${wrestler.consecutiveWins} win streak)`
                });
            }
        });
        
        // Falling stars suggestions
        falling.slice(0, 3).forEach(wrestler => {
            suggestions.push({
                type: 'rebuild',
                wrestler: wrestler.name,
                suggestion: `Move to opening/midcard matches to rebuild credibility`,
                reason: `Falling momentum (${wrestler.consecutiveLosses} losses)`
            });
        });
        
        return suggestions;
    }

    /**
     * BATCH UPDATE ALL MOMENTUM
     * Run weekly to handle momentum decay
     */
    weeklyUpdate(brand) {
        const roster = this.storage.getRoster(brand);
        let updates = 0;
        
        roster.forEach(wrestler => {
            wrestler.momentumWeeks++;
            
            // Auto-reset after 6 weeks
            if (wrestler.momentumWeeks >= WWE2K25.BOOKING_RULES.MOMENTUM_RESET_WEEKS) {
                if (wrestler.momentum !== WWE2K25.MOMENTUM.NEUTRAL) {
                    wrestler.momentum = WWE2K25.MOMENTUM.NEUTRAL;
                    wrestler.momentumWeeks = 0;
                    updates++;
                }
            }
        });
        
        this.storage.saveRoster(brand, roster);
        
        if (updates > 0) {
            console.log(`⏰ Weekly momentum update: ${updates} wrestlers reset to neutral`);
        }
    }

    /**
     * EXPORT MOMENTUM REPORT
     */
    generateReport(brand) {
        const stats = this.getMomentumStats(brand);
        const rising = this.getRisingStars(brand);
        const falling = this.getFallingStars(brand);
        
        let report = `=== ${brand.toUpperCase()} MOMENTUM REPORT ===\n\n`;
        
        report += `OVERVIEW:\n`;
        report += `📈 Rising: ${stats.rising} (${stats.risingPercent}%)\n`;
        report += `➡️ Neutral: ${stats.neutral}\n`;
        report += `📉 Falling: ${stats.falling} (${stats.fallingPercent}%)\n\n`;
        
        if (rising.length > 0) {
            report += `RISING STARS:\n`;
            rising.slice(0, 5).forEach(w => {
                report += `  📈 ${w.name} (${w.powerRanking}) - ${w.consecutiveWins} wins\n`;
            });
            report += `\n`;
        }
        
        if (falling.length > 0) {
            report += `FALLING STARS:\n`;
            falling.slice(0, 5).forEach(w => {
                report += `  📉 ${w.name} (${w.powerRanking}) - ${w.consecutiveLosses} losses\n`;
            });
        }
        
        return report;
    }
}

// Create global momentum engine instance
const momentumEngine = new MomentumEngine();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MomentumEngine;
}
