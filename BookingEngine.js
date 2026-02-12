// ============================================
// SMART BOOKING ENGINE - THE GORILLA POSITION V2.0
// WWE 2K25 Authentic Show Generation
// ============================================

class BookingEngine {
    constructor() {
        this.storage = storage;
        this.powerRankings = powerRankings;
    }

    /**
     * BUILD COMPLETE SHOW CARD
     * Uses WWE 2K25 authentic structure and logic
     */
    buildShowCard(brand, showName = '') {
        console.log(`🎬 Building show for ${brand}...`);
        
        // Get ranked roster
        const rankedRoster = this.powerRankings.getRankedRoster(brand);
        const activeWrestlers = rankedRoster.filter(w => w.status === WWE2K25.STATUS.ACTIVE);
        
        // Get rivalries and championships
        const rivalries = this.getActiveRivalries(brand);
        const championships = this.storage.getChampionships().filter(c => c.brand === brand);
        
        // Initialize show
        const show = {
            brand: brand,
            name: showName || `${brand.toUpperCase()} ${new Date().toLocaleDateString()}`,
            date: new Date().toISOString().split('T')[0],
            segments: [],
            usedWrestlers: new Set()
        };
        
        // PRIORITY 1: Rivalry Segments
        rivalries.forEach(rivalry => {
            const segment = this.createRivalrySegment(rivalry, show.usedWrestlers);
            if (segment) {
                show.segments.push(segment);
                segment.participants.forEach(p => show.usedWrestlers.add(p));
            }
        });
        
        // PRIORITY 2: Championship Matches (if needed)
        championships.forEach(championship => {
            if (this.needsTitleDefense(championship)) {
                const segment = this.createTitleMatch(championship, activeWrestlers, show.usedWrestlers);
                if (segment) {
                    show.segments.push(segment);
                    segment.participants.forEach(p => show.usedWrestlers.add(p));
                }
            }
        });
        
        // PRIORITY 3: Fill remaining slots with power-ranking matches
        const remainingSlots = 7 - show.segments.length; // Standard 7-segment show
        
        for (let i = 0; i < remainingSlots; i++) {
            const position = this.determinePosition(i, remainingSlots);
            const segment = this.createPowerRankingMatch(brand, position, activeWrestlers, show.usedWrestlers);
            
            if (segment) {
                show.segments.push(segment);
                segment.participants.forEach(p => show.usedWrestlers.add(p));
            }
        }
        
        // Sort segments by card position
        show.segments = this.orderSegments(show.segments);
        
        console.log(`✅ Show built: ${show.segments.length} segments`);
        return show;
    }

    /**
     * CREATE RIVALRY SEGMENT
     * Alternates between promos and matches based on week
     */
    createRivalrySegment(rivalry, usedWrestlers) {
        const [wrestler1, wrestler2] = rivalry.wrestlers;
        
        // Check if wrestlers are already used
        if (usedWrestlers.has(wrestler1) || usedWrestlers.has(wrestler2)) {
            return null;
        }
        
        // Determine segment type based on current week
        const isMatchWeek = rivalry.currentWeek % 2 === 1;
        
        if (isMatchWeek) {
            // Match week
            return {
                type: 'match',
                position: rivalry.intensity >= 4 ? WWE2K25.MATCH_POSITION.MAIN_EVENT : WWE2K25.MATCH_POSITION.CO_MAIN,
                matchType: this.getRivalryMatchType(rivalry),
                participants: [wrestler1, wrestler2],
                winner: null,
                isRivalry: true,
                rivalryId: rivalry.id,
                notes: `Rivalry Match - Intensity ${rivalry.intensity}/5 - Week ${rivalry.currentWeek}`
            };
        } else {
            // Promo week
            return {
                type: 'promo',
                position: WWE2K25.MATCH_POSITION.MIDCARD,
                participants: [wrestler1, wrestler2],
                isRivalry: true,
                rivalryId: rivalry.id,
                notes: `Rivalry Promo - ${this.getSuggestedRivalryAction(rivalry)}`
            };
        }
    }

    /**
     * GET RIVALRY MATCH TYPE BASED ON INTENSITY
     */
    getRivalryMatchType(rivalry) {
        const intensity = rivalry.intensity;
        
        if (intensity === 5) {
            // Critical - Extreme match
            const extremeMatches = ['Hell in a Cell', 'Steel Cage', 'I Quit', 'Last Man Standing'];
            return extremeMatches[Math.floor(Math.random() * extremeMatches.length)];
        } else if (intensity === 4) {
            // Very High - Stipulation match
            const stipMatches = ['No DQ', 'Falls Count Anywhere', 'Street Fight', 'Ladder Match'];
            return stipMatches[Math.floor(Math.random() * stipMatches.length)];
        } else if (intensity === 3) {
            // High - Standard but important
            return 'Singles';
        } else {
            // Medium/Low - Can be tag or standard
            return Math.random() > 0.5 ? 'Singles' : 'Tag Team';
        }
    }

    /**
     * GET SUGGESTED RIVALRY ACTION
     */
    getSuggestedRivalryAction(rivalry) {
        const week = rivalry.currentWeek;
        const intensity = rivalry.intensity;
        
        const actions = {
            1: ['Call-Out', 'Promo Interrupt', 'Backstage Confrontation'],
            2: ['Contract Signing', 'Interview Interruption', 'Tag Team Setup'],
            3: ['Physical Altercation', 'Ambush', 'Personal Attack'],
            4: ['All-Out Brawl', 'Family Attack', 'Career Threats'],
            5: ['PPV Contract Signing', 'Loser Leaves Town Setup', 'Retirement Match Tease']
        };
        
        const actionList = actions[intensity] || actions[2];
        return actionList[week % actionList.length];
    }

    /**
     * CREATE TITLE MATCH
     */
    createTitleMatch(championship, roster, usedWrestlers) {
        if (!championship.currentChampion) return null;
        
        // Check if champion is already used
        if (usedWrestlers.has(championship.currentChampion)) return null;
        
        // Get #1 contender
        const contender = this.powerRankings.getNumberOneContender(championship.brand, championship);
        
        if (!contender || usedWrestlers.has(contender.name)) return null;
        
        return {
            type: 'match',
            position: championship.division === WWE2K25.DIVISION.MAIN_EVENT ? 
                     WWE2K25.MATCH_POSITION.MAIN_EVENT : 
                     WWE2K25.MATCH_POSITION.CO_MAIN,
            matchType: 'Singles',
            participants: [championship.currentChampion, contender.name],
            winner: null,
            isTitle: true,
            championship: championship.name,
            notes: `${championship.name} Championship Match`
        };
    }

    /**
     * CHECK IF TITLE NEEDS DEFENSE
     */
    needsTitleDefense(championship) {
        if (!championship.currentChampion) return false;
        
        const daysSinceDefense = championship.reignStart ? 
            Math.floor((new Date() - new Date(championship.reignStart)) / (1000 * 60 * 60 * 24)) : 
            999;
        
        // Title should be defended every 28 days (4 weeks)
        return daysSinceDefense >= 28;
    }

    /**
     * CREATE POWER RANKING MATCH
     * Strategic matchmaking based on division and power ranks
     */
    createPowerRankingMatch(brand, position, roster, usedWrestlers) {
        // Determine division based on position
        let targetDivision;
        
        switch(position) {
            case WWE2K25.MATCH_POSITION.MAIN_EVENT:
                targetDivision = WWE2K25.DIVISION.MAIN_EVENT;
                break;
            case WWE2K25.MATCH_POSITION.CO_MAIN:
                targetDivision = [WWE2K25.DIVISION.MAIN_EVENT, WWE2K25.DIVISION.MIDCARD];
                break;
            case WWE2K25.MATCH_POSITION.MIDCARD:
                targetDivision = [WWE2K25.DIVISION.MIDCARD, WWE2K25.DIVISION.WOMEN, WWE2K25.DIVISION.TAG_TEAM];
                break;
            default:
                targetDivision = [WWE2K25.DIVISION.MIDCARD, WWE2K25.DIVISION.CRUISER];
        }
        
        // Get available wrestlers from target division(s)
        const divisions = Array.isArray(targetDivision) ? targetDivision : [targetDivision];
        const available = roster.filter(w => 
            divisions.includes(w.division) && 
            !usedWrestlers.has(w.name)
        );
        
        if (available.length < 2) return null;
        
        // Select opponents using smart matchmaking
        const opponents = this.selectOpponents(available, 2);
        
        if (!opponents || opponents.length < 2) return null;
        
        return {
            type: 'match',
            position: position,
            matchType: divisions.includes(WWE2K25.DIVISION.TAG_TEAM) ? 'Tag Team' : 'Singles',
            participants: opponents.map(w => w.name),
            winner: null,
            notes: `${position} - Division: ${divisions[0]}`
        };
    }

    /**
     * SELECT OPPONENTS USING WWE 2K25 LOGIC
     * 1. Similar power rankings (within 15 points)
     * 2. Opposite alignments preferred
     * 3. No recent matches (3 weeks)
     * 4. Momentum consideration
     */
    selectOpponents(pool, count = 2) {
        if (pool.length < count) return null;
        
        const selected = [];
        
        // First pick: Highest available
        selected.push(pool[0]);
        
        // Second pick: Strategic opponent
        const first = pool[0];
        const candidates = pool.slice(1).filter(w => {
            // Similar power ranking (within 15 points)
            const similarRank = Math.abs(w.powerRanking - first.powerRanking) <= 15;
            
            // No recent match (check last 3 matches)
            const noRematch = !this.hasRecentMatch(first, w);
            
            return similarRank && noRematch;
        });
        
        if (candidates.length === 0) {
            // Fallback: Just take next available
            selected.push(pool[1]);
        } else {
            // Prefer opposite alignment
            const oppositeAlignment = candidates.filter(w => {
                if (first.alignment === WWE2K25.ALIGNMENT.FACE) {
                    return w.alignment === WWE2K25.ALIGNMENT.HEEL;
                } else if (first.alignment === WWE2K25.ALIGNMENT.HEEL) {
                    return w.alignment === WWE2K25.ALIGNMENT.FACE;
                }
                return true;
            });
            
            if (oppositeAlignment.length > 0) {
                selected.push(oppositeAlignment[0]);
            } else {
                selected.push(candidates[0]);
            }
        }
        
        return selected;
    }

    /**
     * CHECK IF TWO WRESTLERS HAVE RECENT MATCH
     */
    hasRecentMatch(wrestler1, wrestler2) {
        const recentMatches = wrestler1.recentMatches.slice(-3); // Last 3 matches
        return recentMatches.some(m => m.opponent === wrestler2.name);
    }

    /**
     * DETERMINE POSITION IN CARD
     */
    determinePosition(index, total) {
        if (index === 0) return WWE2K25.MATCH_POSITION.OPENER;
        if (index === total - 1) return WWE2K25.MATCH_POSITION.MAIN_EVENT;
        if (index === total - 2) return WWE2K25.MATCH_POSITION.CO_MAIN;
        return WWE2K25.MATCH_POSITION.MIDCARD;
    }

    /**
     * ORDER SEGMENTS BY POSITION
     */
    orderSegments(segments) {
        const order = {
            [WWE2K25.MATCH_POSITION.OPENER]: 1,
            [WWE2K25.MATCH_POSITION.MIDCARD]: 2,
            [WWE2K25.MATCH_POSITION.CO_MAIN]: 3,
            [WWE2K25.MATCH_POSITION.MAIN_EVENT]: 4
        };
        
        return segments.sort((a, b) => {
            const aOrder = order[a.position] || 2;
            const bOrder = order[b.position] || 2;
            return aOrder - bOrder;
        });
    }

    /**
     * GET ACTIVE RIVALRIES FOR BRAND
     */
    getActiveRivalries(brand) {
        const rivalries = this.storage.getRivalries();
        return rivalries.filter(r => r.active && r.brand === brand);
    }

    /**
     * SIMULATE MATCH WINNER
     * Based on power rankings and story logic
     */
    simulateWinner(match, roster) {
        if (!match.participants || match.participants.length < 2) return null;
        
        // Get wrestlers
        const wrestler1 = roster.find(w => w.name === match.participants[0]);
        const wrestler2 = roster.find(w => w.name === match.participants[1]);
        
        if (!wrestler1 || !wrestler2) return null;
        
        // Title match: Champion has 70% chance to retain
        if (match.isTitle) {
            const champion = wrestler1.championship ? wrestler1 : wrestler2;
            return Math.random() < 0.7 ? champion.name : 
                   champion.name === wrestler1.name ? wrestler2.name : wrestler1.name;
        }
        
        // Rivalry match: Higher intensity = more unpredictable
        if (match.isRivalry) {
            // 50/50 for high intensity rivalries
            return Math.random() < 0.5 ? wrestler1.name : wrestler2.name;
        }
        
        // Regular match: Power ranking influence
        const rank1 = wrestler1.powerRanking;
        const rank2 = wrestler2.powerRanking;
        const totalRank = rank1 + rank2;
        
        const wrestler1Chance = rank1 / totalRank;
        
        return Math.random() < wrestler1Chance ? wrestler1.name : wrestler2.name;
    }

    /**
     * EXPORT SHOW AS TEXT
     */
    exportShowCard(show) {
        let text = `=== ${show.name} ===\n`;
        text += `Date: ${show.date}\n`;
        text += `Brand: ${show.brand.toUpperCase()}\n\n`;
        
        show.segments.forEach((segment, index) => {
            text += `${index + 1}. `;
            
            if (segment.type === 'match') {
                text += `${segment.matchType} - ${segment.participants.join(' vs ')}\n`;
                if (segment.isTitle) text += `   🏆 ${segment.championship}\n`;
                if (segment.isRivalry) text += `   🔥 Rivalry Match\n`;
            } else if (segment.type === 'promo') {
                text += `PROMO - ${segment.participants.join(' & ')}\n`;
            } else {
                text += `BACKSTAGE - ${segment.participants.join(', ')}\n`;
            }
            
            if (segment.notes) text += `   ${segment.notes}\n`;
            text += `\n`;
        });
        
        return text;
    }
}

// Create global booking engine instance
const bookingEngine = new BookingEngine();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookingEngine;
}
