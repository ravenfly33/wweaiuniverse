// ============================================
// POWER RANKINGS ENGINE - THE GORILLA POSITION V2.0
// WWE 2K25 Authentic Power Ranking System
// ============================================

class PowerRankings {
    constructor() {
        this.storage = storage; // Global storage instance
    }

    /**
     * CALCULATE POWER RANKING FOR A SINGLE WRESTLER
     * Uses authentic WWE 2K25 formula
     */
    calculatePowerRanking(wrestler) {
        let score = wrestler.overall; // Base: Overall rating
        
        // Recent Performance (Last 4 weeks / 4 matches)
        const recentMatches = wrestler.recentMatches.slice(-WWE2K25.POWER_RANKING.RECENT_MATCHES_COUNT);
        const recentWins = recentMatches.filter(m => m.won).length;
        const recentLosses = recentMatches.filter(m => !m.won).length;
        
        score += (recentWins * WWE2K25.POWER_RANKING.WIN_BONUS);
        score += (recentLosses * WWE2K25.POWER_RANKING.LOSS_PENALTY);
        
        // Championship Bonus
        if (wrestler.championship) {
            score += WWE2K25.POWER_RANKING.CHAMPIONSHIP_BONUS;
        }
        
        // Active Rivalry Bonus
        if (wrestler.activeRivalry) {
            score += WWE2K25.POWER_RANKING.RIVALRY_BONUS;
        }
        
        // Momentum Modifiers
        if (wrestler.momentum === WWE2K25.MOMENTUM.RISING) {
            score += WWE2K25.POWER_RANKING.MOMENTUM_RISING_BONUS;
        } else if (wrestler.momentum === WWE2K25.MOMENTUM.FALLING) {
            score += WWE2K25.POWER_RANKING.MOMENTUM_FALLING_PENALTY;
        }
        
        // Cap between 0-100
        return Math.max(
            WWE2K25.POWER_RANKING.MIN_RANK, 
            Math.min(WWE2K25.POWER_RANKING.MAX_RANK, Math.round(score))
        );
    }

    /**
     * UPDATE POWER RANKINGS FOR ENTIRE BRAND
     */
    updateBrandRankings(brand) {
        const roster = this.storage.getRoster(brand);
        
        roster.forEach(wrestler => {
            wrestler.powerRanking = this.calculatePowerRanking(wrestler);
        });
        
        this.storage.saveRoster(brand, roster);
        
        console.log(`✅ Updated power rankings for ${brand}: ${roster.length} wrestlers`);
        return roster;
    }

    /**
     * UPDATE ALL BRANDS
     */
    updateAllRankings() {
        const brands = [
            WWE2K25.BRANDS.RAW,
            WWE2K25.BRANDS.SMACKDOWN,
            WWE2K25.BRANDS.NXT,
            WWE2K25.BRANDS.ECW
        ];
        
        brands.forEach(brand => this.updateBrandRankings(brand));
        
        console.log('✅ All power rankings updated!');
    }

    /**
     * GET RANKED ROSTER (sorted by power ranking)
     */
    getRankedRoster(brand) {
        const roster = this.storage.getRoster(brand);
        
        // Ensure all have power rankings
        roster.forEach(w => {
            if (!w.powerRanking) {
                w.powerRanking = this.calculatePowerRanking(w);
            }
        });
        
        // Sort by power ranking (highest first)
        return roster.sort((a, b) => b.powerRanking - a.powerRanking);
    }

    /**
     * GET TOP N WRESTLERS BY POWER RANKING
     */
    getTopRanked(brand, count = 10) {
        const ranked = this.getRankedRoster(brand);
        return ranked.slice(0, count);
    }

    /**
     * GET RANKINGS BY DIVISION
     */
    getDivisionRankings(brand, division) {
        const ranked = this.getRankedRoster(brand);
        return ranked.filter(w => w.division === division);
    }

    /**
     * GET WRESTLER'S RANK POSITION
     */
    getWrestlerRank(brand, wrestlerName) {
        const ranked = this.getRankedRoster(brand);
        const index = ranked.findIndex(w => w.name === wrestlerName);
        return index !== -1 ? index + 1 : null; // Rank is 1-based
    }

    /**
     * GET POWER RANKING TIERS
     * Main Event: Top 10
     * Upper Midcard: 11-20
     * Midcard: 21-40
     * Lower Card: 41+
     */
    getRankingTiers(brand) {
        const ranked = this.getRankedRoster(brand);
        
        return {
            mainEvent: ranked.slice(0, 10),
            upperMidcard: ranked.slice(10, 20),
            midcard: ranked.slice(20, 40),
            lowerCard: ranked.slice(40)
        };
    }

    /**
     * FIND SIMILAR RANKED OPPONENTS
     * For strategic matchmaking
     */
    findSimilarRanked(wrestler, roster, range = 15) {
        return roster.filter(w => 
            w.name !== wrestler.name &&
            Math.abs(w.powerRanking - wrestler.powerRanking) <= range
        );
    }

    /**
     * GET #1 CONTENDER FOR CHAMPIONSHIP
     * Highest ranked wrestler in division without title
     */
    getNumberOneContender(brand, championship) {
        const divisionRankings = this.getDivisionRankings(brand, championship.division);
        
        // Filter out current champion
        const contenders = divisionRankings.filter(w => 
            w.name !== championship.currentChampion
        );
        
        return contenders.length > 0 ? contenders[0] : null;
    }

    /**
     * UPDATE AFTER MATCH RESULT
     * Automatically updates power ranking and momentum
     */
    updateAfterMatch(brand, match) {
        const roster = this.storage.getRoster(brand);
        
        match.participants.forEach(participantName => {
            const wrestler = roster.find(w => w.name === participantName);
            if (!wrestler) return;
            
            const won = participantName === match.winner;
            
            // Add to recent matches
            wrestler.recentMatches.push({
                opponent: match.participants.find(p => p !== participantName),
                won: won,
                date: match.date,
                matchType: match.matchType
            });
            
            // Keep only last 10
            if (wrestler.recentMatches.length > 10) {
                wrestler.recentMatches.shift();
            }
            
            // Update win/loss record
            if (won) {
                wrestler.wins++;
                wrestler.consecutiveWins++;
                wrestler.consecutiveLosses = 0;
            } else {
                wrestler.losses++;
                wrestler.consecutiveLosses++;
                wrestler.consecutiveWins = 0;
            }
            
            // Update last match date
            wrestler.lastMatch = match.date;
            
            // Recalculate power ranking
            wrestler.powerRanking = this.calculatePowerRanking(wrestler);
        });
        
        this.storage.saveRoster(brand, roster);
        console.log(`✅ Power rankings updated after match: ${match.matchType}`);
    }

    /**
     * GENERATE POWER RANKINGS REPORT
     * For UI display
     */
    generateReport(brand) {
        const ranked = this.getRankedRoster(brand);
        
        const report = {
            brand: brand,
            totalWrestlers: ranked.length,
            averageRank: Math.round(ranked.reduce((sum, w) => sum + w.powerRanking, 0) / ranked.length),
            top10: ranked.slice(0, 10).map((w, i) => ({
                rank: i + 1,
                name: w.name,
                powerRanking: w.powerRanking,
                division: w.division,
                momentum: w.momentum,
                recentForm: this.getRecentForm(w),
                championship: w.championship || 'None'
            })),
            risingStars: ranked.filter(w => w.momentum === WWE2K25.MOMENTUM.RISING).slice(0, 5),
            fallingStars: ranked.filter(w => w.momentum === WWE2K25.MOMENTUM.FALLING).slice(0, 5)
        };
        
        return report;
    }

    /**
     * GET RECENT FORM (W-L-W-W format)
     */
    getRecentForm(wrestler) {
        const recent = wrestler.recentMatches.slice(-5);
        return recent.map(m => m.won ? 'W' : 'L').join('-') || 'N/A';
    }

    /**
     * EXPORT POWER RANKINGS AS TEXT
     */
    exportAsText(brand) {
        const ranked = this.getRankedRoster(brand);
        
        let text = `=== ${brand.toUpperCase()} POWER RANKINGS ===\n\n`;
        
        ranked.forEach((wrestler, index) => {
            const rank = index + 1;
            const form = this.getRecentForm(wrestler);
            const momentum = wrestler.momentum === 'rising' ? '📈' : 
                           wrestler.momentum === 'falling' ? '📉' : '➡️';
            
            text += `${rank}. ${wrestler.name} - ${wrestler.powerRanking} ${momentum}\n`;
            text += `   ${wrestler.division} | Form: ${form}\n`;
            if (wrestler.championship) {
                text += `   🏆 ${wrestler.championship}\n`;
            }
            text += `\n`;
        });
        
        return text;
    }
}

// Create global power rankings instance
const powerRankings = new PowerRankings();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PowerRankings;
}
