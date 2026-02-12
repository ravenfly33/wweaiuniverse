// ============================================
// STORYLINE ENGINE - THE GORILLA POSITION V2.0
// Multi-Wrestler Storyline Continuity System
// ============================================

class StorylineEngine {
    constructor() {
        this.storage = storage;
    }

    /**
     * CREATE STORYLINE THREAD
     * For multi-wrestler storylines beyond 1v1 rivalries
     */
    createStoryline(brand, participants, type, title) {
        const storyline = {
            id: Date.now(),
            brand: brand,
            participants: participants, // Array of wrestler names
            type: type, // 'faction-war', 'title-chase', 'betrayal', 'tournament', 'custom'
            title: title,
            startDate: new Date().toISOString().split('T')[0],
            currentWeek: 1,
            active: true,
            events: [],
            keyMoments: [],
            resolution: null
        };

        const storylines = this.getStorylines();
        storylines.push(storyline);
        this.saveStorylines(storylines);

        // Add storyline to each participant
        participants.forEach(name => {
            this.addToWrestlerStorylines(brand, name, storyline.id);
        });

        console.log(`📖 New storyline created: ${title}`);
        return storyline;
    }

    /**
     * GET ALL STORYLINES
     */
    getStorylines() {
        return this.storage.get('storylines') || [];
    }

    /**
     * SAVE STORYLINES
     */
    saveStorylines(storylines) {
        this.storage.set('storylines', storylines);
    }

    /**
     * GET ACTIVE STORYLINES FOR BRAND
     */
    getActiveStorylines(brand) {
        const storylines = this.getStorylines();
        return storylines.filter(s => s.active && s.brand === brand);
    }

    /**
     * ADD TO WRESTLER'S STORYLINE LIST
     */
    addToWrestlerStorylines(brand, wrestlerName, storylineId) {
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (wrestler) {
            if (!wrestler.storylineThreads) {
                wrestler.storylineThreads = [];
            }
            if (!wrestler.storylineThreads.includes(storylineId)) {
                wrestler.storylineThreads.push(storylineId);
            }
            this.storage.saveRoster(brand, roster);
        }
    }

    /**
     * ADD EVENT TO STORYLINE
     */
    addEvent(storylineId, eventType, description, participants = []) {
        const storylines = this.getStorylines();
        const storyline = storylines.find(s => s.id === storylineId);
        
        if (!storyline) return false;

        const event = {
            week: storyline.currentWeek,
            date: new Date().toISOString().split('T')[0],
            type: eventType,
            description: description,
            participants: participants
        };

        storyline.events.push(event);
        this.saveStorylines(storylines);

        console.log(`📝 Storyline event added: ${eventType}`);
        return true;
    }

    /**
     * ADD KEY MOMENT
     * Major turning points in the storyline
     */
    addKeyMoment(storylineId, moment, description) {
        const storylines = this.getStorylines();
        const storyline = storylines.find(s => s.id === storylineId);
        
        if (!storyline) return false;

        storyline.keyMoments.push({
            week: storyline.currentWeek,
            date: new Date().toISOString().split('T')[0],
            moment: moment,
            description: description
        });

        this.saveStorylines(storylines);
        console.log(`⭐ Key moment added: ${moment}`);
        
        return true;
    }

    /**
     * PROGRESS STORYLINE WEEK
     */
    progressWeek(storylineId) {
        const storylines = this.getStorylines();
        const storyline = storylines.find(s => s.id === storylineId);
        
        if (!storyline) return false;

        storyline.currentWeek++;
        this.saveStorylines(storylines);
        
        return true;
    }

    /**
     * RESOLVE STORYLINE
     */
    resolveStoryline(storylineId, resolution) {
        const storylines = this.getStorylines();
        const storyline = storylines.find(s => s.id === storylineId);
        
        if (!storyline) return false;

        storyline.active = false;
        storyline.resolution = {
            date: new Date().toISOString().split('T')[0],
            week: storyline.currentWeek,
            description: resolution
        };

        // Remove from wrestler storyline threads
        storyline.participants.forEach(name => {
            this.removeFromWrestlerStorylines(storyline.brand, name, storylineId);
        });

        this.saveStorylines(storylines);
        console.log(`✅ Storyline resolved: ${resolution}`);
        
        return true;
    }

    /**
     * REMOVE FROM WRESTLER STORYLINES
     */
    removeFromWrestlerStorylines(brand, wrestlerName, storylineId) {
        const roster = this.storage.getRoster(brand);
        const wrestler = roster.find(w => w.name === wrestlerName);
        
        if (wrestler && wrestler.storylineThreads) {
            wrestler.storylineThreads = wrestler.storylineThreads.filter(id => id !== storylineId);
            this.storage.saveRoster(brand, roster);
        }
    }

    /**
     * GET STORYLINE TIMELINE
     */
    getTimeline(storylineId) {
        const storyline = this.getStorylines().find(s => s.id === storylineId);
        if (!storyline) return [];

        // Combine events and key moments, sort by week
        const timeline = [
            ...storyline.events.map(e => ({ ...e, isKeyMoment: false })),
            ...storyline.keyMoments.map(k => ({ ...k, isKeyMoment: true }))
        ].sort((a, b) => a.week - b.week);

        return timeline;
    }

    /**
     * SUGGEST FACTION WAR STORYLINE
     */
    suggestFactionWar(brand) {
        const factions = this.storage.getFactions().filter(f => f.brand === brand && f.active);
        
        if (factions.length < 2) return null;

        // Find two opposing factions
        const faces = factions.filter(f => f.alignment === 'face');
        const heels = factions.filter(f => f.alignment === 'heel');

        if (faces.length === 0 || heels.length === 0) return null;

        return {
            type: 'faction-war',
            participants: [...faces[0].members, ...heels[0].members],
            title: `${faces[0].name} vs ${heels[0].name}`,
            description: `All-out war between ${faces[0].name} and ${heels[0].name}`,
            suggestedLength: 8,
            keyMatches: [
                'Tag Team Match',
                '6-Man Tag',
                'WarGames'
            ]
        };
    }

    /**
     * SUGGEST TITLE CHASE STORYLINE
     */
    suggestTitleChase(brand, championship) {
        const roster = this.storage.getRoster(brand);
        const divisionWrestlers = roster.filter(w => 
            w.division === championship.division && 
            w.name !== championship.currentChampion &&
            w.status === 'active'
        );

        if (divisionWrestlers.length < 3) return null;

        // Get top 3 contenders
        const contenders = divisionWrestlers
            .sort((a, b) => b.powerRanking - a.powerRanking)
            .slice(0, 3)
            .map(w => w.name);

        return {
            type: 'title-chase',
            participants: [championship.currentChampion, ...contenders],
            title: `${championship.name} Title Chase`,
            description: `Multiple contenders vie for ${championship.name}`,
            suggestedLength: 6,
            keyMatches: [
                'Triple Threat #1 Contender',
                'Fatal 4-Way',
                'Championship Match'
            ]
        };
    }

    /**
     * TRACK STORYLINE CONTINUITY
     * Ensures segments reference past events
     */
    getRecentEvents(storylineId, count = 5) {
        const storyline = this.getStorylines().find(s => s.id === storylineId);
        if (!storyline) return [];

        return storyline.events.slice(-count);
    }

    /**
     * EXPORT STORYLINE SUMMARY
     */
    exportStoryline(storylineId) {
        const storyline = this.getStorylines().find(s => s.id === storylineId);
        if (!storyline) return '';

        let text = `=== STORYLINE: ${storyline.title} ===\n\n`;
        text += `Type: ${storyline.type}\n`;
        text += `Participants: ${storyline.participants.join(', ')}\n`;
        text += `Week: ${storyline.currentWeek}\n`;
        text += `Status: ${storyline.active ? 'Active' : 'Resolved'}\n\n`;

        if (storyline.keyMoments.length > 0) {
            text += `KEY MOMENTS:\n`;
            storyline.keyMoments.forEach(k => {
                text += `⭐ Week ${k.week}: ${k.moment}\n`;
                text += `   ${k.description}\n`;
            });
            text += `\n`;
        }

        text += `TIMELINE:\n`;
        const timeline = this.getTimeline(storylineId);
        timeline.forEach(e => {
            const marker = e.isKeyMoment ? '⭐' : '•';
            text += `${marker} Week ${e.week}: ${e.description || e.moment}\n`;
        });

        if (storyline.resolution) {
            text += `\nRESOLUTION:\n`;
            text += `${storyline.resolution.description}\n`;
        }

        return text;
    }

    /**
     * DELETE STORYLINE
     */
    deleteStoryline(storylineId) {
        const storylines = this.getStorylines();
        const storyline = storylines.find(s => s.id === storylineId);
        
        if (!storyline) return false;

        // Remove from wrestlers
        storyline.participants.forEach(name => {
            this.removeFromWrestlerStorylines(storyline.brand, name, storylineId);
        });

        // Remove from storage
        const filtered = storylines.filter(s => s.id !== storylineId);
        this.saveStorylines(filtered);

        console.log(`🗑 Storyline deleted: ${storyline.title}`);
        return true;
    }
}

// Create global storyline engine instance
const storylineEngine = new StorylineEngine();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorylineEngine;
}
