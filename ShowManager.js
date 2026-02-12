// ============================================
// SHOW MANAGER - THE GORILLA POSITION V2.0
// Complete Show Management System
// ============================================

class ShowManager {
    constructor() {
        this.storage = storage;
        this.bookingEngine = bookingEngine;
        this.powerRankings = powerRankings;
        this.momentumEngine = momentumEngine;
    }

    /**
     * GENERATE AI SHOW
     * Complete WWE 2K25 authentic show generation
     */
    generateAIShow(brand, showName = '') {
        console.log(`🎬 Generating AI show for ${brand}...`);
        
        // Build the show card
        const show = this.bookingEngine.buildShowCard(brand, showName);
        
        // Save to current show
        this.saveCurrentShow(brand, show);
        
        console.log(`✅ AI Show generated: ${show.segments.length} segments`);
        return show;
    }

    /**
     * SAVE SHOW AS CURRENT SHOW
     */
    saveCurrentShow(brand, show) {
        const key = `current_show_${brand}`;
        this.storage.set(key, show);
    }

    /**
     * GET CURRENT SHOW
     */
    getCurrentShow(brand) {
        const key = `current_show_${brand}`;
        return this.storage.get(key);
    }

    /**
     * CLEAR CURRENT SHOW
     */
    clearCurrentShow(brand) {
        const key = `current_show_${brand}`;
        this.storage.delete(key);
    }

    /**
     * RECORD MATCH RESULT
     * Updates power rankings, momentum, and match history
     */
    recordMatchResult(brand, match) {
        if (!match.winner) {
            console.error('Cannot record match: No winner specified');
            return false;
        }
        
        console.log(`📝 Recording match result: ${match.winner} wins`);
        
        // Create match object for history
        const matchRecord = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            brand: brand,
            matchType: match.matchType,
            participants: match.participants,
            winner: match.winner,
            isTitle: match.isTitle || false,
            championship: match.championship || '',
            isRivalry: match.isRivalry || false,
            rivalryId: match.rivalryId || null,
            position: match.position,
            notes: match.notes || ''
        };
        
        // Save to match history
        this.storage.saveMatch(matchRecord);
        
        // Update power rankings
        this.powerRankings.updateAfterMatch(brand, matchRecord);
        
        // Update momentum
        this.momentumEngine.updateMomentum(brand, matchRecord);
        
        // If title match, update championship
        if (match.isTitle && match.championship) {
            this.updateChampionship(brand, match.championship, match.winner);
        }
        
        // If rivalry match, update rivalry
        if (match.isRivalry && match.rivalryId) {
            this.updateRivalryAfterMatch(match.rivalryId, match.winner);
        }
        
        console.log(`✅ Match result recorded`);
        return true;
    }

    /**
     * UPDATE CHAMPIONSHIP AFTER TITLE MATCH
     */
    updateChampionship(brand, championshipName, newChampion) {
        const championships = this.storage.getChampionships();
        const championship = championships.find(c => c.name === championshipName);
        
        if (!championship) {
            console.error(`Championship not found: ${championshipName}`);
            return false;
        }
        
        const previousChampion = championship.currentChampion;
        
        if (previousChampion === newChampion) {
            // Successful defense
            championship.defenses.push({
                opponent: match.participants.find(p => p !== newChampion),
                date: new Date().toISOString().split('T')[0],
                result: 'Retained'
            });
            
            // Update current reign defense count
            const currentReign = championship.history.find(h => h.end === null);
            if (currentReign) {
                currentReign.defenses++;
            }
            
            console.log(`🏆 ${newChampion} successfully defended ${championshipName}`);
        } else {
            // Title change!
            const today = new Date().toISOString().split('T')[0];
            
            // End previous reign
            const previousReign = championship.history.find(h => h.end === null);
            if (previousReign) {
                previousReign.end = today;
                const days = Math.floor((new Date(today) - new Date(previousReign.start)) / (1000*60*60*24));
                previousReign.days = days;
            }
            
            // Start new reign
            championship.currentChampion = newChampion;
            championship.reignStart = today;
            championship.history.push({
                champion: newChampion,
                start: today,
                end: null,
                days: 0,
                defenses: 0
            });
            championship.defenses = [];
            
            // Update wrestler records
            const roster = this.storage.getRoster(brand);
            roster.forEach(w => {
                if (w.championship === championshipName) {
                    w.championship = '';
                }
                if (w.name === newChampion) {
                    w.championship = championshipName;
                    w.titleReigns++;
                }
            });
            this.storage.saveRoster(brand, roster);
            
            console.log(`🏆 TITLE CHANGE! ${newChampion} wins ${championshipName}!`);
        }
        
        this.storage.saveChampionships(championships);
        return true;
    }

    /**
     * UPDATE RIVALRY AFTER MATCH
     */
    updateRivalryAfterMatch(rivalryId, winner) {
        const rivalries = this.storage.getRivalries();
        const rivalry = rivalries.find(r => r.id === rivalryId);
        
        if (!rivalry) return false;
        
        // Update match count and wins
        rivalry.matchCount++;
        
        if (winner === rivalry.wrestlers[0]) {
            rivalry.wrestler1Wins++;
        } else if (winner === rivalry.wrestlers[1]) {
            rivalry.wrestler2Wins++;
        }
        
        // Add to history
        rivalry.history.push({
            week: rivalry.currentWeek,
            action: 'Match',
            description: `${winner} defeats ${rivalry.wrestlers.find(w => w !== winner)}`
        });
        
        // Progress week
        rivalry.currentWeek++;
        
        this.storage.saveRivalries(rivalries);
        console.log(`🔥 Rivalry updated: Week ${rivalry.currentWeek}`);
        
        return true;
    }

    /**
     * GET SHOW STATISTICS
     */
    getShowStats(brand) {
        const currentShow = this.getCurrentShow(brand);
        
        if (!currentShow) {
            return {
                totalSegments: 0,
                totalMatches: 0,
                totalPromos: 0,
                titleMatches: 0,
                rivalrySegments: 0
            };
        }
        
        const stats = {
            totalSegments: currentShow.segments.length,
            totalMatches: currentShow.segments.filter(s => s.type === 'match').length,
            totalPromos: currentShow.segments.filter(s => s.type === 'promo').length,
            titleMatches: currentShow.segments.filter(s => s.isTitle).length,
            rivalrySegments: currentShow.segments.filter(s => s.isRivalry).length
        };
        
        return stats;
    }

    /**
     * ADD CUSTOM SEGMENT TO SHOW
     */
    addSegment(brand, segment) {
        const show = this.getCurrentShow(brand);
        
        if (!show) {
            console.error('No current show. Generate a show first.');
            return false;
        }
        
        show.segments.push(segment);
        this.saveCurrentShow(brand, show);
        
        console.log(`✅ Segment added to ${brand} show`);
        return true;
    }

    /**
     * REMOVE SEGMENT FROM SHOW
     */
    removeSegment(brand, segmentIndex) {
        const show = this.getCurrentShow(brand);
        
        if (!show || !show.segments[segmentIndex]) {
            console.error('Invalid segment index');
            return false;
        }
        
        show.segments.splice(segmentIndex, 1);
        this.saveCurrentShow(brand, show);
        
        console.log(`✅ Segment removed from ${brand} show`);
        return true;
    }

    /**
     * REORDER SEGMENTS
     */
    reorderSegments(brand, fromIndex, toIndex) {
        const show = this.getCurrentShow(brand);
        
        if (!show) return false;
        
        const segment = show.segments.splice(fromIndex, 1)[0];
        show.segments.splice(toIndex, 0, segment);
        
        this.saveCurrentShow(brand, show);
        return true;
    }

    /**
     * EXPORT SHOW AS BOOKING SHEET
     */
    exportBookingSheet(brand) {
        const show = this.getCurrentShow(brand);
        
        if (!show) {
            alert('No show to export. Generate a show first.');
            return null;
        }
        
        const text = this.bookingEngine.exportShowCard(show);
        
        // Create downloadable file
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${show.name.replace(/\s+/g, '_')}_BookingSheet.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
        console.log(`✅ Booking sheet exported: ${show.name}`);
        return text;
    }
}

// Create global show manager instance
const showManager = new ShowManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShowManager;
}
