// ============================================
// RIVALRY AI - THE GORILLA POSITION V2.0
// Automatic Rivalry Generation & Suggestions
// ============================================

class RivalryAI {
    constructor() {
        this.storage = storage;
        this.powerRankings = powerRankings;
        this.rivalryManager = rivalryManager;
    }

    /**
     * SUGGEST NEW RIVALRIES FOR BRAND
     * Analyzes roster and suggests feuds
     */
    suggestRivalries(brand, count = 3) {
        const roster = this.powerRankings.getRankedRoster(brand);
        const activeRivalries = this.rivalryManager.getActiveRivalries(brand);
        const championships = this.storage.getChampionships().filter(c => c.brand === brand);

        const suggestions = [];

        // Get wrestlers not in rivalries
        const available = roster.filter(w => !w.activeRivalry && w.status === 'active');

        // PRIORITY 1: Championship Rivalries
        championships.forEach(championship => {
            if (championship.currentChampion) {
                const champSuggestion = this.suggestChampionshipRivalry(championship, available);
                if (champSuggestion) {
                    suggestions.push(champSuggestion);
                }
            }
        });

        // PRIORITY 2: Face vs Heel Rivalries (Top Stars)
        const topStars = available.slice(0, 20); // Top 20 power rankings
        const faceVsHeelSuggestion = this.suggestFaceVsHeel(topStars);
        if (faceVsHeelSuggestion) {
            suggestions.push(faceVsHeelSuggestion);
        }

        // PRIORITY 3: Rising Stars vs Established Stars
        const risingStars = available.filter(w => w.momentum === 'rising');
        const risingSuggestion = this.suggestRisingStarFeud(risingStars, available);
        if (risingSuggestion) {
            suggestions.push(risingSuggestion);
        }

        // PRIORITY 4: Division-Based Rivalries
        const divisionSuggestion = this.suggestDivisionRivalry(available);
        if (divisionSuggestion) {
            suggestions.push(divisionSuggestion);
        }

        // PRIORITY 5: Rematch/Revenge Rivalries
        const revengeSuggestion = this.suggestRevengeRivalry(brand, available);
        if (revengeSuggestion) {
            suggestions.push(revengeSuggestion);
        }

        // Return top N suggestions
        return suggestions.slice(0, count);
    }

    /**
     * SUGGEST CHAMPIONSHIP RIVALRY
     */
    suggestChampionshipRivalry(championship, available) {
        // Get #1 contender
        const contender = this.powerRankings.getNumberOneContender(championship.brand, championship);
        
        if (!contender || contender.activeRivalry) return null;

        const champion = available.find(w => w.name === championship.currentChampion);
        if (!champion || champion.activeRivalry) return null;

        return {
            type: 'Championship',
            wrestlers: [champion.name, contender.name],
            suggestedIntensity: 3,
            reason: `${contender.name} is #1 contender for ${championship.name}`,
            championship: championship.name,
            priority: 10 // Highest priority
        };
    }

    /**
     * SUGGEST FACE VS HEEL RIVALRY
     */
    suggestFaceVsHeel(roster) {
        // Find top face
        const topFaces = roster.filter(w => 
            w.alignment === 'face' && 
            !w.activeRivalry
        );
        
        // Find top heel
        const topHeels = roster.filter(w => 
            w.alignment === 'heel' && 
            !w.activeRivalry
        );

        if (topFaces.length === 0 || topHeels.length === 0) return null;

        const face = topFaces[0];
        const heel = topHeels[0];

        // Check power ranking similarity
        if (Math.abs(face.powerRanking - heel.powerRanking) > 20) return null;

        return {
            type: 'Face vs Heel',
            wrestlers: [face.name, heel.name],
            suggestedIntensity: 2,
            reason: `Classic face vs heel matchup between top stars`,
            priority: 8
        };
    }

    /**
     * SUGGEST RISING STAR FEUD
     */
    suggestRisingStarFeud(risingStars, allRoster) {
        if (risingStars.length === 0) return null;

        const risingStar = risingStars[0];

        // Find established star to feud with
        const established = allRoster.filter(w => 
            w.powerRanking > risingStar.powerRanking + 10 &&
            w.powerRanking < risingStar.powerRanking + 25 &&
            !w.activeRivalry &&
            w.name !== risingStar.name
        );

        if (established.length === 0) return null;

        return {
            type: 'Rising Star',
            wrestlers: [risingStar.name, established[0].name],
            suggestedIntensity: 2,
            reason: `${risingStar.name} (rising) challenges established ${established[0].name}`,
            priority: 7
        };
    }

    /**
     * SUGGEST DIVISION RIVALRY
     */
    suggestDivisionRivalry(roster) {
        // Group by division
        const divisions = {};
        
        roster.forEach(w => {
            if (!divisions[w.division]) {
                divisions[w.division] = [];
            }
            divisions[w.division].push(w);
        });

        // Find division with most wrestlers available
        let bestDivision = null;
        let maxCount = 0;

        Object.keys(divisions).forEach(div => {
            const count = divisions[div].filter(w => !w.activeRivalry).length;
            if (count > maxCount) {
                maxCount = count;
                bestDivision = div;
            }
        });

        if (!bestDivision || maxCount < 2) return null;

        const divWrestlers = divisions[bestDivision].filter(w => !w.activeRivalry);
        
        // Pick top 2 in division
        const sorted = divWrestlers.sort((a, b) => b.powerRanking - a.powerRanking);

        return {
            type: 'Division Feud',
            wrestlers: [sorted[0].name, sorted[1].name],
            suggestedIntensity: 2,
            reason: `Top wrestlers competing in ${bestDivision} division`,
            division: bestDivision,
            priority: 6
        };
    }

    /**
     * SUGGEST REVENGE RIVALRY
     * Based on recent losses
     */
    suggestRevengeRivalry(brand, available) {
        const matchHistory = this.storage.getMatchHistory(brand).slice(-20); // Last 20 matches

        // Find wrestlers who lost controversial matches
        const potentialRevenge = available.filter(w => {
            const recentLosses = matchHistory.filter(m => 
                m.participants.includes(w.name) && 
                m.winner !== w.name
            );

            // Check if lost multiple times to same opponent
            const opponents = {};
            recentLosses.forEach(m => {
                const opponent = m.participants.find(p => p !== w.name);
                opponents[opponent] = (opponents[opponent] || 0) + 1;
            });

            // Find opponent they lost to most
            const maxLosses = Math.max(...Object.values(opponents));
            return maxLosses >= 2;
        });

        if (potentialRevenge.length === 0) return null;

        const wrestler = potentialRevenge[0];
        
        // Find who they lost to most
        const recentLosses = matchHistory.filter(m => 
            m.participants.includes(wrestler.name) && 
            m.winner !== wrestler.name
        );

        const opponents = {};
        recentLosses.forEach(m => {
            const opponent = m.participants.find(p => p !== wrestler.name);
            opponents[opponent] = (opponents[opponent] || 0) + 1;
        });

        const rivalName = Object.keys(opponents).reduce((a, b) => 
            opponents[a] > opponents[b] ? a : b
        );

        const rival = available.find(w => w.name === rivalName);
        if (!rival || rival.activeRivalry) return null;

        return {
            type: 'Revenge',
            wrestlers: [wrestler.name, rivalName],
            suggestedIntensity: 3,
            reason: `${wrestler.name} lost ${opponents[rivalName]} times to ${rivalName} recently`,
            priority: 7
        };
    }

    /**
     * AUTO-CREATE RIVALRY FROM SUGGESTION
     */
    autoCreateRivalry(brand, suggestion) {
        const rivalry = this.rivalryManager.createRivalry(
            brand,
            suggestion.wrestlers[0],
            suggestion.wrestlers[1],
            suggestion.suggestedIntensity
        );

        // Add creation reason to history
        this.rivalryManager.addAction(
            rivalry.id,
            'Rivalry Created',
            suggestion.reason
        );

        return rivalry;
    }

    /**
     * CHECK IF RIVALRY SHOULD ESCALATE
     * Automatic escalation detection
     */
    shouldEscalate(rivalryId) {
        const rivalry = this.rivalryManager.getRivalry(rivalryId);
        if (!rivalry) return false;

        const triggers = [];

        // TRIGGER 1: PPV approaching and intensity < 4
        if (rivalry.currentWeek >= rivalry.totalWeeks - 2 && rivalry.intensity < 4) {
            triggers.push('PPV approaching');
        }

        // TRIGGER 2: Series is tied
        if (rivalry.matchCount >= 2 && rivalry.wrestler1Wins === rivalry.wrestler2Wins) {
            triggers.push('Series tied');
        }

        // TRIGGER 3: Multiple matches (3+) without escalation
        if (rivalry.matchCount >= 3 && rivalry.intensity < 3) {
            triggers.push('Multiple matches, needs heat');
        }

        // TRIGGER 4: Long rivalry without escalation
        if (rivalry.currentWeek >= 6 && rivalry.intensity < 3) {
            triggers.push('Long feud needs intensity');
        }

        return triggers.length > 0 ? triggers : false;
    }

    /**
     * AUTO-ESCALATE IF NEEDED
     */
    autoEscalate(rivalryId) {
        const triggers = this.shouldEscalate(rivalryId);
        
        if (triggers) {
            this.rivalryManager.escalateIntensity(rivalryId, triggers.join(', '));
            return true;
        }

        return false;
    }

    /**
     * SUGGEST STORYLINE PROGRESSION
     * What should happen next in this rivalry
     */
    suggestProgression(rivalryId) {
        const rivalry = this.rivalryManager.getRivalry(rivalryId);
        if (!rivalry) return null;

        const progression = {
            nextWeek: rivalry.currentWeek + 1,
            suggestions: []
        };

        // Check if PPV should be scheduled
        if (rivalry.currentWeek >= rivalry.totalWeeks - 3 && !rivalry.ppvScheduled) {
            progression.suggestions.push({
                type: 'Schedule PPV Match',
                action: 'Schedule a PPV blowoff match',
                priority: 10
            });
        }

        // Check if intensity should escalate
        const escalationTriggers = this.shouldEscalate(rivalryId);
        if (escalationTriggers) {
            progression.suggestions.push({
                type: 'Escalate Intensity',
                action: `Escalate to intensity ${rivalry.intensity + 1}`,
                reason: escalationTriggers.join(', '),
                priority: 8
            });
        }

        // Suggest match types
        if (rivalry.currentWeek % 2 === 1) {
            const matchType = this.suggestMatchType(rivalry);
            progression.suggestions.push({
                type: 'Match',
                action: `Book ${matchType} match`,
                matchType: matchType,
                priority: 6
            });
        } else {
            // Suggest promo
            const promoType = this.suggestPromoType(rivalry);
            progression.suggestions.push({
                type: 'Promo',
                action: promoType,
                priority: 5
            });
        }

        // Sort by priority
        progression.suggestions.sort((a, b) => b.priority - a.priority);

        return progression;
    }

    /**
     * SUGGEST MATCH TYPE BASED ON RIVALRY
     */
    suggestMatchType(rivalry) {
        const intensity = rivalry.intensity;
        const week = rivalry.currentWeek;

        const matchTypes = {
            1: ['Singles', 'Tag Team'],
            2: ['Singles', '2-out-of-3 Falls', 'Ironman (10 min)'],
            3: ['No DQ', 'Falls Count Anywhere', 'Singles'],
            4: ['Street Fight', 'Ladder Match', 'Steel Cage'],
            5: ['Hell in a Cell', 'I Quit', 'Last Man Standing']
        };

        const options = matchTypes[intensity] || matchTypes[2];
        return options[week % options.length];
    }

    /**
     * SUGGEST PROMO TYPE BASED ON RIVALRY
     */
    suggestPromoType(rivalry) {
        const intensity = rivalry.intensity;

        const promoTypes = {
            1: 'Respectful Challenge',
            2: 'Call-Out or Promo Interrupt',
            3: 'Contract Signing',
            4: 'Personal/Family Attack Promo',
            5: 'Career Threats or Retirement Match Setup'
        };

        return promoTypes[intensity] || 'Call-Out';
    }

    /**
     * GENERATE RIVALRY REPORT
     * Summary of all active rivalries
     */
    generateRivalryReport(brand) {
        const rivalries = this.rivalryManager.getActiveRivalries(brand);

        let report = `=== ${brand.toUpperCase()} RIVALRY REPORT ===\n\n`;
        report += `Active Rivalries: ${rivalries.length}\n\n`;

        rivalries.forEach(rivalry => {
            const stats = this.rivalryManager.getStatistics(rivalry.id);
            
            report += `🔥 ${stats.wrestlers[0]} vs ${stats.wrestlers[1]}\n`;
            report += `   Intensity: ${stats.intensity}/5 | Week ${stats.currentWeek}/${stats.totalWeeks}\n`;
            report += `   Series: ${stats.series}\n`;
            
            if (stats.ppvScheduled) {
                report += `   🎯 PPV: ${stats.ppvEvent}\n`;
            }

            // Suggest progression
            const progression = this.suggestProgression(rivalry.id);
            if (progression && progression.suggestions.length > 0) {
                report += `   Next: ${progression.suggestions[0].action}\n`;
            }

            report += `\n`;
        });

        // Add suggestions for new rivalries
        const suggestions = this.suggestRivalries(brand, 3);
        if (suggestions.length > 0) {
            report += `\nSUGGESTED NEW RIVALRIES:\n`;
            suggestions.forEach((s, i) => {
                report += `${i + 1}. ${s.wrestlers[0]} vs ${s.wrestlers[1]}\n`;
                report += `   Type: ${s.type} | Reason: ${s.reason}\n\n`;
            });
        }

        return report;
    }
}

// Create global rivalry AI instance
const rivalryAI = new RivalryAI();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RivalryAI;
}
