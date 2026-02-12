// ============================================
// STATISTICS ENGINE - THE GORILLA POSITION V2.0
// Advanced Analytics & Metrics System
// ============================================

class StatisticsEngine {
    constructor() {
        this.storage = storage;
        this.powerRankings = powerRankings;
    }

    /**
     * GET WRESTLER STATISTICS
     * Complete career stats for a wrestler
     */
    getWrestlerStats(brand, wrestlerName) {
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (!wrestler) return null;

        const matchHistory = this.storage.getMatchHistory(brand)
            .filter(m => m.participants.includes(wrestlerName));

        const stats = {
            // Basic Info
            name: wrestlerName,
            brand: brand,
            overall: wrestler.overall,
            division: wrestler.division,
            alignment: wrestler.alignment,
            
            // Current Status
            powerRanking: wrestler.powerRanking,
            momentum: wrestler.momentum,
            championship: wrestler.championship || 'None',
            
            // Record
            wins: wrestler.wins,
            losses: wrestler.losses,
            winRate: this.calculateWinRate(wrestler.wins, wrestler.losses),
            
            // Streaks
            currentStreak: this.getCurrentStreak(wrestler),
            longestWinStreak: this.getLongestStreak(matchHistory, wrestlerName, true),
            longestLosingStreak: this.getLongestStreak(matchHistory, wrestlerName, false),
            
            // Match Breakdown
            totalMatches: matchHistory.length,
            titleMatches: matchHistory.filter(m => m.isTitle).length,
            rivalryMatches: matchHistory.filter(m => m.isRivalry).length,
            mainEventMatches: matchHistory.filter(m => m.position === 'main-event').length,
            
            // Recent Form (Last 10 matches)
            recentForm: this.getRecentForm(matchHistory, wrestlerName, 10),
            last5Matches: this.getLastNMatches(matchHistory, wrestlerName, 5),
            
            // Opponents
            mostFacedOpponent: this.getMostFacedOpponent(matchHistory, wrestlerName),
            bestRival: this.getBestRival(matchHistory, wrestlerName),
            worstRival: this.getWorstRival(matchHistory, wrestlerName),
            
            // Championships
            titleReigns: wrestler.titleReigns || 0,
            currentReignDays: this.getCurrentReignDays(wrestler),
            
            // Advanced Metrics
            averageMatchQuality: this.getAverageMatchQuality(matchHistory),
            bigMatchWinRate: this.getBigMatchWinRate(matchHistory, wrestlerName)
        };

        return stats;
    }

    /**
     * CALCULATE WIN RATE
     */
    calculateWinRate(wins, losses) {
        const total = wins + losses;
        if (total === 0) return 0;
        return Math.round((wins / total) * 100);
    }

    /**
     * GET CURRENT STREAK
     */
    getCurrentStreak(wrestler) {
        if (wrestler.consecutiveWins > 0) {
            return {
                type: 'winning',
                count: wrestler.consecutiveWins
            };
        } else if (wrestler.consecutiveLosses > 0) {
            return {
                type: 'losing',
                count: wrestler.consecutiveLosses
            };
        }
        return {
            type: 'none',
            count: 0
        };
    }

    /**
     * GET LONGEST STREAK
     */
    getLongestStreak(matchHistory, wrestlerName, winning = true) {
        let maxStreak = 0;
        let currentStreak = 0;

        // Sort by date
        const sorted = matchHistory.sort((a, b) => new Date(a.date) - new Date(b.date));

        sorted.forEach(match => {
            const won = match.winner === wrestlerName;
            
            if (winning && won) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            } else if (!winning && !won) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            } else {
                currentStreak = 0;
            }
        });

        return maxStreak;
    }

    /**
     * GET RECENT FORM
     */
    getRecentForm(matchHistory, wrestlerName, count = 10) {
        const recent = matchHistory
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, count);

        const wins = recent.filter(m => m.winner === wrestlerName).length;
        const losses = recent.length - wins;

        return {
            matches: recent.length,
            wins: wins,
            losses: losses,
            winRate: this.calculateWinRate(wins, losses),
            form: recent.map(m => m.winner === wrestlerName ? 'W' : 'L').join('-')
        };
    }

    /**
     * GET LAST N MATCHES
     */
    getLastNMatches(matchHistory, wrestlerName, count = 5) {
        return matchHistory
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, count)
            .map(m => ({
                date: m.date,
                opponent: m.participants.find(p => p !== wrestlerName),
                result: m.winner === wrestlerName ? 'Win' : 'Loss',
                matchType: m.matchType,
                isTitle: m.isTitle,
                position: m.position
            }));
    }

    /**
     * GET MOST FACED OPPONENT
     */
    getMostFacedOpponent(matchHistory, wrestlerName) {
        const opponents = {};

        matchHistory.forEach(match => {
            const opponent = match.participants.find(p => p !== wrestlerName);
            if (opponent) {
                opponents[opponent] = (opponents[opponent] || 0) + 1;
            }
        });

        const mostFaced = Object.keys(opponents).reduce((a, b) => 
            opponents[a] > opponents[b] ? a : b, null
        );

        if (!mostFaced) return null;

        const matches = matchHistory.filter(m => m.participants.includes(mostFaced));
        const wins = matches.filter(m => m.winner === wrestlerName).length;

        return {
            opponent: mostFaced,
            matches: opponents[mostFaced],
            record: `${wins}-${opponents[mostFaced] - wins}`
        };
    }

    /**
     * GET BEST RIVAL (Best win rate against)
     */
    getBestRival(matchHistory, wrestlerName) {
        const opponents = this.getOpponentRecords(matchHistory, wrestlerName);
        
        // Filter opponents with 2+ matches
        const qualified = Object.keys(opponents).filter(opp => 
            opponents[opp].total >= 2
        );

        if (qualified.length === 0) return null;

        const best = qualified.reduce((a, b) => 
            opponents[a].winRate > opponents[b].winRate ? a : b
        );

        return {
            opponent: best,
            ...opponents[best]
        };
    }

    /**
     * GET WORST RIVAL (Worst win rate against)
     */
    getWorstRival(matchHistory, wrestlerName) {
        const opponents = this.getOpponentRecords(matchHistory, wrestlerName);
        
        const qualified = Object.keys(opponents).filter(opp => 
            opponents[opp].total >= 2
        );

        if (qualified.length === 0) return null;

        const worst = qualified.reduce((a, b) => 
            opponents[a].winRate < opponents[b].winRate ? a : b
        );

        return {
            opponent: worst,
            ...opponents[worst]
        };
    }

    /**
     * GET OPPONENT RECORDS
     */
    getOpponentRecords(matchHistory, wrestlerName) {
        const opponents = {};

        matchHistory.forEach(match => {
            const opponent = match.participants.find(p => p !== wrestlerName);
            if (!opponent) return;

            if (!opponents[opponent]) {
                opponents[opponent] = { wins: 0, losses: 0, total: 0, winRate: 0 };
            }

            opponents[opponent].total++;
            if (match.winner === wrestlerName) {
                opponents[opponent].wins++;
            } else {
                opponents[opponent].losses++;
            }

            opponents[opponent].winRate = this.calculateWinRate(
                opponents[opponent].wins,
                opponents[opponent].losses
            );
        });

        return opponents;
    }

    /**
     * GET CURRENT REIGN DAYS
     */
    getCurrentReignDays(wrestler) {
        if (!wrestler.championship) return 0;

        const championships = this.storage.getChampionships();
        const title = championships.find(c => 
            c.currentChampion === wrestler.name
        );

        if (!title || !title.reignStart) return 0;

        const days = Math.floor(
            (new Date() - new Date(title.reignStart)) / (1000 * 60 * 60 * 24)
        );

        return days;
    }

    /**
     * GET AVERAGE MATCH QUALITY
     */
    getAverageMatchQuality(matchHistory) {
        const withQuality = matchHistory.filter(m => m.matchQuality > 0);
        
        if (withQuality.length === 0) return 0;

        const total = withQuality.reduce((sum, m) => sum + m.matchQuality, 0);
        return (total / withQuality.length).toFixed(2);
    }

    /**
     * GET BIG MATCH WIN RATE
     * PPV, Main Event, and Title matches
     */
    getBigMatchWinRate(matchHistory, wrestlerName) {
        const bigMatches = matchHistory.filter(m => 
            m.position === 'main-event' || 
            m.isTitle ||
            m.show?.toLowerCase().includes('ppv')
        );

        if (bigMatches.length === 0) return 0;

        const wins = bigMatches.filter(m => m.winner === wrestlerName).length;
        return this.calculateWinRate(wins, bigMatches.length - wins);
    }

    /**
     * GET BRAND STATISTICS
     */
    getBrandStats(brand) {
        const roster = this.storage.getRoster(brand);
        const matchHistory = this.storage.getMatchHistory(brand);
        const rivalries = this.storage.getRivalries().filter(r => r.brand === brand);
        const championships = this.storage.getChampionships().filter(c => c.brand === brand);

        return {
            brand: brand,
            
            // Roster
            totalWrestlers: roster.length,
            activeWrestlers: roster.filter(w => w.status === 'active').length,
            champions: roster.filter(w => w.championship).length,
            
            // Divisions
            divisionBreakdown: this.getDivisionBreakdown(roster),
            
            // Momentum
            risingStars: roster.filter(w => w.momentum === 'rising').length,
            fallingStars: roster.filter(w => w.momentum === 'falling').length,
            
            // Power Rankings
            averagePowerRanking: Math.round(
                roster.reduce((sum, w) => sum + w.powerRanking, 0) / roster.length
            ),
            top5: this.powerRankings.getTopRanked(brand, 5).map(w => w.name),
            
            // Matches
            totalMatches: matchHistory.length,
            titleMatches: matchHistory.filter(m => m.isTitle).length,
            rivalryMatches: matchHistory.filter(m => m.isRivalry).length,
            
            // Storylines
            activeRivalries: rivalries.filter(r => r.active).length,
            totalChampionships: championships.length,
            
            // Records
            mostWins: this.getMostWins(roster),
            longestReign: this.getLongestReign(championships)
        };
    }

    /**
     * GET DIVISION BREAKDOWN
     */
    getDivisionBreakdown(roster) {
        const breakdown = {};
        
        roster.forEach(wrestler => {
            const div = wrestler.division;
            if (!breakdown[div]) {
                breakdown[div] = 0;
            }
            breakdown[div]++;
        });

        return breakdown;
    }

    /**
     * GET MOST WINS ON BRAND
     */
    getMostWins(roster) {
        if (roster.length === 0) return null;
        
        const sorted = roster.sort((a, b) => b.wins - a.wins);
        return {
            name: sorted[0].name,
            wins: sorted[0].wins
        };
    }

    /**
     * GET LONGEST REIGN
     */
    getLongestReign(championships) {
        let longest = { champion: 'N/A', days: 0, title: 'N/A' };

        championships.forEach(title => {
            title.history.forEach(reign => {
                if (reign.days > longest.days) {
                    longest = {
                        champion: reign.champion,
                        days: reign.days,
                        title: title.name
                    };
                }
            });
        });

        return longest;
    }

    /**
     * GET POWER RANKING HISTORY
     * Track power ranking changes over time
     */
    getPowerRankingHistory(brand, wrestlerName) {
        // This would require storing historical data
        // For now, return current + trend
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (!wrestler) return null;

        return {
            current: wrestler.powerRanking,
            trend: wrestler.momentum === 'rising' ? 'up' : 
                   wrestler.momentum === 'falling' ? 'down' : 'stable',
            recentChange: this.estimatePowerRankChange(wrestler)
        };
    }

    /**
     * ESTIMATE POWER RANK CHANGE
     */
    estimatePowerRankChange(wrestler) {
        // Estimate based on recent matches
        const recentWins = wrestler.recentMatches.filter(m => m.won).length;
        const recentLosses = wrestler.recentMatches.length - recentWins;
        
        const change = (recentWins * 5) - (recentLosses * 3);
        return change;
    }

    /**
     * GET CHAMPIONSHIP STATISTICS
     */
    getChampionshipStats(championshipId) {
        const championships = this.storage.getChampionships();
        const title = championships.find(c => c.id === championshipId);
        
        if (!title) return null;

        const totalReigns = title.history.length;
        const completedReigns = title.history.filter(r => r.end !== null);

        return {
            name: title.name,
            brand: title.brand,
            currentChampion: title.currentChampion || 'Vacant',
            currentReignDays: this.calculateReignDays(title.reignStart),
            
            // All-time stats
            totalReigns: totalReigns,
            totalDefenses: completedReigns.reduce((sum, r) => sum + (r.defenses || 0), 0),
            
            // Records
            longestReign: this.findLongestReign(title.history),
            mostDefenses: this.findMostDefenses(title.history),
            mostReigns: this.findMostReigns(title.history),
            
            // Recent
            last5Champions: this.getLast5Champions(title.history)
        };
    }

    /**
     * CALCULATE REIGN DAYS
     */
    calculateReignDays(startDate) {
        if (!startDate) return 0;
        return Math.floor((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24));
    }

    /**
     * FIND LONGEST REIGN
     */
    findLongestReign(history) {
        if (history.length === 0) return null;
        
        const sorted = history.sort((a, b) => (b.days || 0) - (a.days || 0));
        return {
            champion: sorted[0].champion,
            days: sorted[0].days || 0
        };
    }

    /**
     * FIND MOST DEFENSES
     */
    findMostDefenses(history) {
        if (history.length === 0) return null;
        
        const sorted = history.sort((a, b) => (b.defenses || 0) - (a.defenses || 0));
        return {
            champion: sorted[0].champion,
            defenses: sorted[0].defenses || 0
        };
    }

    /**
     * FIND MOST REIGNS
     */
    findMostReigns(history) {
        const counts = {};
        
        history.forEach(reign => {
            counts[reign.champion] = (counts[reign.champion] || 0) + 1;
        });

        const mostReigns = Object.keys(counts).reduce((a, b) => 
            counts[a] > counts[b] ? a : b, null
        );

        if (!mostReigns) return null;

        return {
            champion: mostReigns,
            reigns: counts[mostReigns]
        };
    }

    /**
     * GET LAST 5 CHAMPIONS
     */
    getLast5Champions(history) {
        return history
            .sort((a, b) => new Date(b.start) - new Date(a.start))
            .slice(0, 5)
            .map(r => ({
                champion: r.champion,
                days: r.days || 0,
                defenses: r.defenses || 0
            }));
    }

    /**
     * EXPORT WRESTLER STATS AS TEXT
     */
    exportWrestlerStats(brand, wrestlerName) {
        const stats = this.getWrestlerStats(brand, wrestlerName);
        if (!stats) return '';

        let text = `═══════════════════════════════════════\n`;
        text += `  ${stats.name.toUpperCase()}\n`;
        text += `═══════════════════════════════════════\n\n`;
        
        text += `OVERVIEW:\n`;
        text += `Brand: ${stats.brand.toUpperCase()}\n`;
        text += `Overall: ${stats.overall}\n`;
        text += `Division: ${stats.division}\n`;
        text += `Alignment: ${stats.alignment}\n`;
        text += `Power Ranking: ${stats.powerRanking}\n`;
        text += `Momentum: ${stats.momentum}\n`;
        text += `Championship: ${stats.championship}\n\n`;
        
        text += `RECORD:\n`;
        text += `${stats.wins}-${stats.losses} (${stats.winRate}%)\n`;
        text += `Current Streak: ${stats.currentStreak.count} ${stats.currentStreak.type}\n`;
        text += `Longest Win Streak: ${stats.longestWinStreak}\n`;
        text += `Longest Losing Streak: ${stats.longestLosingStreak}\n\n`;
        
        text += `RECENT FORM (Last 10):\n`;
        text += `${stats.recentForm.form}\n`;
        text += `${stats.recentForm.wins}-${stats.recentForm.losses} (${stats.recentForm.winRate}%)\n\n`;
        
        if (stats.mostFacedOpponent) {
            text += `MOST FACED OPPONENT:\n`;
            text += `${stats.mostFacedOpponent.opponent} - ${stats.mostFacedOpponent.record}\n\n`;
        }
        
        text += `CAREER STATS:\n`;
        text += `Total Matches: ${stats.totalMatches}\n`;
        text += `Title Matches: ${stats.titleMatches}\n`;
        text += `Main Events: ${stats.mainEventMatches}\n`;
        text += `Title Reigns: ${stats.titleReigns}\n`;
        
        if (stats.currentReignDays > 0) {
            text += `Current Reign: ${stats.currentReignDays} days\n`;
        }

        return text;
    }
}

// Create global statistics engine instance
const statisticsEngine = new StatisticsEngine();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StatisticsEngine;
}
