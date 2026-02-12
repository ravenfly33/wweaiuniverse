// ============================================
// MATCH ANALYTICS - THE GORILLA POSITION V2.0
// Match History Tracking & Analysis
// ============================================

class MatchAnalytics {
    constructor() {
        this.storage = storage;
    }

    /**
     * GET ALL MATCH HISTORY
     */
    getAllMatches(brand = null) {
        return this.storage.getMatchHistory(brand);
    }

    /**
     * GET MATCHES BY DATE RANGE
     */
    getMatchesByDateRange(brand, startDate, endDate) {
        const matches = this.storage.getMatchHistory(brand);
        
        return matches.filter(m => {
            const matchDate = new Date(m.date);
            return matchDate >= new Date(startDate) && matchDate <= new Date(endDate);
        });
    }

    /**
     * GET MATCHES BY TYPE
     */
    getMatchesByType(brand, matchType) {
        const matches = this.storage.getMatchHistory(brand);
        return matches.filter(m => m.matchType === matchType);
    }

    /**
     * GET TITLE MATCHES
     */
    getTitleMatches(brand) {
        const matches = this.storage.getMatchHistory(brand);
        return matches.filter(m => m.isTitle);
    }

    /**
     * GET RIVALRY MATCHES
     */
    getRivalryMatches(brand) {
        const matches = this.storage.getMatchHistory(brand);
        return matches.filter(m => m.isRivalry);
    }

    /**
     * GET MAIN EVENT MATCHES
     */
    getMainEventMatches(brand) {
        const matches = this.storage.getMatchHistory(brand);
        return matches.filter(m => m.position === 'main-event');
    }

    /**
     * GET MATCH TYPE STATISTICS
     */
    getMatchTypeStats(brand) {
        const matches = this.storage.getMatchHistory(brand);
        const stats = {};

        matches.forEach(match => {
            const type = match.matchType;
            if (!stats[type]) {
                stats[type] = 0;
            }
            stats[type]++;
        });

        // Convert to array and sort
        return Object.keys(stats)
            .map(type => ({
                matchType: type,
                count: stats[type],
                percentage: Math.round((stats[type] / matches.length) * 100)
            }))
            .sort((a, b) => b.count - a.count);
    }

    /**
     * GET MATCH QUALITY DISTRIBUTION
     */
    getQualityDistribution(brand) {
        const matches = this.storage.getMatchHistory(brand)
            .filter(m => m.matchQuality > 0);

        const distribution = {
            '5 Stars': 0,
            '4-4.9 Stars': 0,
            '3-3.9 Stars': 0,
            '2-2.9 Stars': 0,
            '1-1.9 Stars': 0,
            'Below 1 Star': 0
        };

        matches.forEach(match => {
            const quality = match.matchQuality;
            if (quality >= 5) distribution['5 Stars']++;
            else if (quality >= 4) distribution['4-4.9 Stars']++;
            else if (quality >= 3) distribution['3-3.9 Stars']++;
            else if (quality >= 2) distribution['2-2.9 Stars']++;
            else if (quality >= 1) distribution['1-1.9 Stars']++;
            else distribution['Below 1 Star']++;
        });

        return distribution;
    }

    /**
     * GET HEAD TO HEAD RECORD
     */
    getHeadToHead(brand, wrestler1, wrestler2) {
        const matches = this.storage.getMatchHistory(brand);
        
        const h2h = matches.filter(m => 
            m.participants.includes(wrestler1) &&
            m.participants.includes(wrestler2)
        );

        const wrestler1Wins = h2h.filter(m => m.winner === wrestler1).length;
        const wrestler2Wins = h2h.filter(m => m.winner === wrestler2).length;

        return {
            totalMatches: h2h.length,
            wrestler1: {
                name: wrestler1,
                wins: wrestler1Wins,
                winRate: this.calculateWinRate(wrestler1Wins, wrestler2Wins)
            },
            wrestler2: {
                name: wrestler2,
                wins: wrestler2Wins,
                winRate: this.calculateWinRate(wrestler2Wins, wrestler1Wins)
            },
            matches: h2h.sort((a, b) => new Date(b.date) - new Date(a.date))
        };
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
     * GET MOST COMMON MATCHUPS
     */
    getMostCommonMatchups(brand, limit = 10) {
        const matches = this.storage.getMatchHistory(brand);
        const matchups = {};

        matches.forEach(match => {
            if (match.participants.length !== 2) return; // Only singles matches
            
            // Create matchup key (alphabetically sorted)
            const key = match.participants.sort().join(' vs ');
            
            if (!matchups[key]) {
                matchups[key] = {
                    wrestlers: match.participants,
                    count: 0,
                    wins: {}
                };
                match.participants.forEach(w => {
                    matchups[key].wins[w] = 0;
                });
            }
            
            matchups[key].count++;
            if (match.winner) {
                matchups[key].wins[match.winner]++;
            }
        });

        // Convert to array and sort
        return Object.keys(matchups)
            .map(key => ({
                matchup: key,
                ...matchups[key],
                record: `${matchups[key].wins[matchups[key].wrestlers[0]]}-${matchups[key].wins[matchups[key].wrestlers[1]]}`
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    }

    /**
     * GET WEEKLY ACTIVITY
     */
    getWeeklyActivity(brand, weeks = 12) {
        const matches = this.storage.getMatchHistory(brand);
        const today = new Date();
        const weeklyData = [];

        for (let i = weeks - 1; i >= 0; i--) {
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - (i * 7));
            
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 7);

            const weekMatches = matches.filter(m => {
                const matchDate = new Date(m.date);
                return matchDate >= weekStart && matchDate < weekEnd;
            });

            weeklyData.push({
                week: `Week ${weeks - i}`,
                matches: weekMatches.length,
                titleMatches: weekMatches.filter(m => m.isTitle).length,
                rivalryMatches: weekMatches.filter(m => m.isRivalry).length
            });
        }

        return weeklyData;
    }

    /**
     * GET MATCH POSITION BREAKDOWN
     */
    getPositionBreakdown(brand) {
        const matches = this.storage.getMatchHistory(brand);
        const breakdown = {
            'opener': 0,
            'midcard': 0,
            'co-main': 0,
            'main-event': 0
        };

        matches.forEach(match => {
            if (breakdown[match.position] !== undefined) {
                breakdown[match.position]++;
            }
        });

        return breakdown;
    }

    /**
     * GET AVERAGE MATCH QUALITY BY POSITION
     */
    getQualityByPosition(brand) {
        const matches = this.storage.getMatchHistory(brand)
            .filter(m => m.matchQuality > 0);

        const positions = {};

        matches.forEach(match => {
            const pos = match.position;
            if (!positions[pos]) {
                positions[pos] = { total: 0, count: 0 };
            }
            positions[pos].total += match.matchQuality;
            positions[pos].count++;
        });

        return Object.keys(positions).map(pos => ({
            position: pos,
            averageQuality: (positions[pos].total / positions[pos].count).toFixed(2),
            matchCount: positions[pos].count
        }));
    }

    /**
     * GET TOP PERFORMERS
     * Based on win rate and match count
     */
    getTopPerformers(brand, minMatches = 5) {
        const roster = this.storage.getRoster(brand);
        const matches = this.storage.getMatchHistory(brand);

        const performers = roster.map(wrestler => {
            const wrestlerMatches = matches.filter(m => 
                m.participants.includes(wrestler.name)
            );

            if (wrestlerMatches.length < minMatches) return null;

            const wins = wrestlerMatches.filter(m => m.winner === wrestler.name).length;
            const winRate = this.calculateWinRate(wins, wrestlerMatches.length - wins);

            return {
                name: wrestler.name,
                matches: wrestlerMatches.length,
                wins: wins,
                losses: wrestlerMatches.length - wins,
                winRate: winRate,
                powerRanking: wrestler.powerRanking
            };
        }).filter(Boolean);

        return performers.sort((a, b) => b.winRate - a.winRate).slice(0, 10);
    }

    /**
     * GET RIVALRY STATISTICS
     */
    getRivalryStats(rivalryId) {
        const rivalry = this.storage.getRivalries().find(r => r.id === rivalryId);
        if (!rivalry) return null;

        const matches = this.storage.getMatchHistory(rivalry.brand)
            .filter(m => m.rivalryId === rivalryId);

        return {
            rivalry: `${rivalry.wrestlers[0]} vs ${rivalry.wrestlers[1]}`,
            intensity: rivalry.intensity,
            totalMatches: matches.length,
            wrestler1Wins: matches.filter(m => m.winner === rivalry.wrestlers[0]).length,
            wrestler2Wins: matches.filter(m => m.winner === rivalry.wrestlers[1]).length,
            averageQuality: this.getAverageQuality(matches),
            matchTypes: this.getMatchTypes(matches)
        };
    }

    /**
     * GET AVERAGE QUALITY
     */
    getAverageQuality(matches) {
        const withQuality = matches.filter(m => m.matchQuality > 0);
        if (withQuality.length === 0) return 0;
        
        const total = withQuality.reduce((sum, m) => sum + m.matchQuality, 0);
        return (total / withQuality.length).toFixed(2);
    }

    /**
     * GET MATCH TYPES IN COLLECTION
     */
    getMatchTypes(matches) {
        const types = {};
        matches.forEach(m => {
            types[m.matchType] = (types[m.matchType] || 0) + 1;
        });
        return types;
    }

    /**
     * EXPORT MATCH HISTORY AS TEXT
     */
    exportMatchHistory(brand, limit = 50) {
        const matches = this.storage.getMatchHistory(brand)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);

        let text = `═══════════════════════════════════════\n`;
        text += `  ${brand.toUpperCase()} MATCH HISTORY\n`;
        text += `═══════════════════════════════════════\n\n`;

        matches.forEach((match, index) => {
            text += `${index + 1}. ${match.date} - ${match.matchType}\n`;
            text += `   ${match.participants.join(' vs ')}\n`;
            text += `   Winner: ${match.winner || 'N/A'}\n`;
            
            if (match.isTitle) {
                text += `   🏆 ${match.championship} Championship\n`;
            }
            
            if (match.isRivalry) {
                text += `   🔥 Rivalry Match\n`;
            }
            
            if (match.matchQuality > 0) {
                text += `   ⭐ Quality: ${match.matchQuality}/5\n`;
            }
            
            text += `\n`;
        });

        return text;
    }

    /**
     * GENERATE ANALYTICS DASHBOARD DATA
     */
    generateDashboard(brand) {
        const matches = this.storage.getMatchHistory(brand);
        
        return {
            overview: {
                totalMatches: matches.length,
                titleMatches: matches.filter(m => m.isTitle).length,
                rivalryMatches: matches.filter(m => m.isRivalry).length,
                mainEvents: matches.filter(m => m.position === 'main-event').length
            },
            matchTypes: this.getMatchTypeStats(brand),
            qualityDistribution: this.getQualityDistribution(brand),
            weeklyActivity: this.getWeeklyActivity(brand, 12),
            topPerformers: this.getTopPerformers(brand, 5),
            commonMatchups: this.getMostCommonMatchups(brand, 5),
            positionBreakdown: this.getPositionBreakdown(brand),
            qualityByPosition: this.getQualityByPosition(brand)
        };
    }
}

// Create global match analytics instance
const matchAnalytics = new MatchAnalytics();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MatchAnalytics;
}
