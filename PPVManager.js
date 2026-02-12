// ============================================
// PPV MANAGER - THE GORILLA POSITION V2.0
// Pay-Per-View Event Management System
// ============================================

class PPVManager {
    constructor() {
        this.storage = storage;
        this.rivalryManager = rivalryManager;
        this.powerRankings = powerRankings;
    }

    /**
     * GET PPV CALENDAR
     */
    getCalendar() {
        return this.storage.getPPVCalendar();
    }

    /**
     * SAVE PPV CALENDAR
     */
    saveCalendar(calendar) {
        this.storage.savePPVCalendar(calendar);
    }

    /**
     * GET NEXT PPV FOR BRAND
     */
    getNextPPV(brand) {
        const calendar = this.getCalendar();
        const today = new Date();
        const currentMonth = today.getMonth() + 1;

        // Find next PPV for this brand or 'all' brands
        const upcoming = calendar.filter(ppv => 
            (ppv.brand === brand || ppv.brand === 'all') &&
            ppv.month >= currentMonth
        );

        if (upcoming.length === 0) {
            // Wrap to next year - get first PPV
            return calendar.find(ppv => ppv.brand === brand || ppv.brand === 'all');
        }

        return upcoming[0];
    }

    /**
     * GET WEEKS UNTIL PPV
     */
    getWeeksUntil(ppvName) {
        const calendar = this.getCalendar();
        const ppv = calendar.find(p => p.name === ppvName);
        
        if (!ppv) return null;

        const today = new Date();
        const currentMonth = today.getMonth() + 1;
        
        // Simple estimation: 4 weeks per month difference
        const monthDiff = ppv.month - currentMonth;
        
        if (monthDiff < 0) {
            // PPV is next year
            return (12 - currentMonth + ppv.month) * 4;
        }
        
        return monthDiff * 4; // Rough weeks estimate
    }

    /**
     * CREATE PPV EVENT
     */
    createPPVEvent(name, date, brand = 'all', weeksOut = 4) {
        const ppvEvent = new PPVEventModel({
            name: name,
            date: date,
            brand: brand,
            weeksOut: weeksOut
        });

        const events = this.getPPVEvents();
        events.push(ppvEvent.toJSON());
        this.savePPVEvents(events);

        console.log(`🎯 PPV Event created: ${name} (${brand})`);
        return ppvEvent;
    }

    /**
     * GET ALL PPV EVENTS
     */
    getPPVEvents() {
        return this.storage.get('ppv_events') || [];
    }

    /**
     * SAVE PPV EVENTS
     */
    savePPVEvents(events) {
        this.storage.set('ppv_events', events);
    }

    /**
     * GET PPV EVENT BY ID
     */
    getPPVEvent(eventId) {
        const events = this.getPPVEvents();
        return events.find(e => e.id === eventId);
    }

    /**
     * GET UPCOMING PPV EVENTS FOR BRAND
     */
    getUpcomingEvents(brand) {
        const events = this.getPPVEvents();
        const today = new Date().toISOString().split('T')[0];

        return events.filter(e => 
            (e.brand === brand || e.brand === 'all') &&
            e.date >= today
        ).sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    /**
     * START PPV BUILD
     * Initiates multi-week build to PPV
     */
    startBuild(eventId) {
        const events = this.getPPVEvents();
        const ppv = events.find(e => e.id === eventId);
        
        if (!ppv) return false;

        ppv.buildStarted = true;
        ppv.buildWeek = 1;

        // Get active rivalries for this brand
        const rivalries = this.rivalryManager.getActiveRivalries(ppv.brand);
        ppv.rivalriesBuilding = rivalries.map(r => r.id);

        this.savePPVEvents(events);
        console.log(`🎬 PPV Build started: ${ppv.name} (${ppv.weeksOut} weeks)`);

        return true;
    }

    /**
     * PROGRESS BUILD WEEK
     */
    progressBuildWeek(eventId) {
        const events = this.getPPVEvents();
        const ppv = events.find(e => e.id === eventId);
        
        if (!ppv || !ppv.buildStarted) return false;

        ppv.buildWeek++;

        // Check if build is complete
        if (ppv.buildWeek > ppv.weeksOut) {
            console.log(`✅ PPV Build complete: ${ppv.name}`);
            return 'complete';
        }

        this.savePPVEvents(events);
        console.log(`📅 PPV Build Week ${ppv.buildWeek}/${ppv.weeksOut}`);

        return ppv.buildWeek;
    }

    /**
     * GENERATE PPV CARD
     * Auto-generates complete PPV match card
     */
    generatePPVCard(eventId) {
        const ppv = this.getPPVEvent(eventId);
        if (!ppv) return null;

        console.log(`🎯 Generating PPV card for ${ppv.name}...`);

        const card = {
            ppvName: ppv.name,
            date: ppv.date,
            brand: ppv.brand,
            matches: []
        };

        // PRIORITY 1: Rivalry Blowoff Matches
        const rivalries = this.rivalryManager.getActiveRivalries(ppv.brand);
        rivalries.forEach(rivalry => {
            // Schedule all rivalries at intensity 3+ for PPV
            if (rivalry.intensity >= 3) {
                const match = this.createRivalryPPVMatch(rivalry, ppv.name);
                if (match) {
                    card.matches.push(match);
                    ppv.rivalriesBuilding.push(rivalry.id);
                }
            }
        });

        // PRIORITY 2: Championship Matches
        const championships = this.storage.getChampionships().filter(c => 
            c.brand === ppv.brand || ppv.brand === 'all'
        );
        
        championships.forEach(championship => {
            if (championship.currentChampion) {
                const match = this.createChampionshipPPVMatch(championship);
                if (match) {
                    card.matches.push(match);
                }
            }
        });

        // PRIORITY 3: Featured Matches (Top Power Rankings)
        if (card.matches.length < 6) {
            const featuredMatches = this.createFeaturedMatches(ppv.brand, 6 - card.matches.length);
            card.matches.push(...featuredMatches);
        }

        // Determine main event
        if (card.matches.length > 0) {
            // Main event = highest priority match
            const mainEvent = this.selectMainEvent(card.matches);
            if (mainEvent) {
                ppv.mainEvent = mainEvent.id;
            }
        }

        // Save matches to PPV
        ppv.matches = card.matches;
        const events = this.getPPVEvents();
        const index = events.findIndex(e => e.id === eventId);
        events[index] = ppv;
        this.savePPVEvents(events);

        console.log(`✅ PPV card generated: ${card.matches.length} matches`);
        return card;
    }

    /**
     * CREATE RIVALRY PPV MATCH
     */
    createRivalryPPVMatch(rivalry, ppvName) {
        // Check if already scheduled
        if (rivalry.ppvScheduled) {
            return {
                id: Date.now() + Math.random(),
                type: 'rivalry',
                matchType: rivalry.ppvMatchType || this.getRivalryMatchType(rivalry),
                participants: rivalry.wrestlers,
                championship: null,
                isTitle: false,
                isRivalry: true,
                rivalryId: rivalry.id,
                intensity: rivalry.intensity,
                notes: `Rivalry Blowoff - Week ${rivalry.currentWeek}`,
                priority: 8 + rivalry.intensity // Higher intensity = higher priority
            };
        }

        // Auto-schedule for PPV
        this.rivalryManager.schedulePPVMatch(rivalry.id, ppvName);

        return {
            id: Date.now() + Math.random(),
            type: 'rivalry',
            matchType: this.getRivalryMatchType(rivalry),
            participants: rivalry.wrestlers,
            championship: null,
            isTitle: false,
            isRivalry: true,
            rivalryId: rivalry.id,
            intensity: rivalry.intensity,
            notes: `Rivalry Blowoff Match`,
            priority: 8 + rivalry.intensity
        };
    }

    /**
     * GET RIVALRY MATCH TYPE FOR PPV
     */
    getRivalryMatchType(rivalry) {
        const intensity = rivalry.intensity;
        
        const matchTypes = {
            1: 'Singles',
            2: 'Singles',
            3: ['No DQ', 'Falls Count Anywhere'],
            4: ['Steel Cage', 'Ladder Match', 'Street Fight'],
            5: ['Hell in a Cell', 'I Quit', 'Last Man Standing']
        };

        const types = matchTypes[intensity];
        if (Array.isArray(types)) {
            return types[Math.floor(Math.random() * types.length)];
        }
        return types;
    }

    /**
     * CREATE CHAMPIONSHIP PPV MATCH
     */
    createChampionshipPPVMatch(championship) {
        if (!championship.currentChampion) return null;

        // Get #1 contender
        const contender = this.powerRankings.getNumberOneContender(championship.brand, championship);
        
        if (!contender) return null;

        return {
            id: Date.now() + Math.random(),
            type: 'championship',
            matchType: this.getChampionshipMatchType(championship),
            participants: [championship.currentChampion, contender.name],
            championship: championship.name,
            isTitle: true,
            isRivalry: false,
            notes: `${championship.name} Championship Match`,
            priority: championship.division === 'main-event' ? 10 : 7
        };
    }

    /**
     * GET CHAMPIONSHIP MATCH TYPE
     */
    getChampionshipMatchType(championship) {
        // Main event titles = bigger match types
        if (championship.division === 'main-event') {
            return Math.random() > 0.7 ? 'Steel Cage' : 'Singles';
        }
        return 'Singles';
    }

    /**
     * CREATE FEATURED MATCHES
     * For filling out the card
     */
    createFeaturedMatches(brand, count) {
        const matches = [];
        const ranked = this.powerRankings.getRankedRoster(brand);
        const used = new Set();

        for (let i = 0; i < count && matches.length < count; i++) {
            // Get available wrestlers
            const available = ranked.filter(w => 
                !used.has(w.name) && 
                !w.activeRivalry &&
                w.status === 'active'
            );

            if (available.length < 2) break;

            // Pick top 2 available
            const wrestler1 = available[0];
            const wrestler2 = available[1];

            matches.push({
                id: Date.now() + Math.random() + i,
                type: 'featured',
                matchType: this.getFeaturedMatchType(i, count),
                participants: [wrestler1.name, wrestler2.name],
                championship: null,
                isTitle: false,
                isRivalry: false,
                notes: `Featured Match - Top Stars Collide`,
                priority: 5 - i // Earlier matches = higher priority
            });

            used.add(wrestler1.name);
            used.add(wrestler2.name);
        }

        return matches;
    }

    /**
     * GET FEATURED MATCH TYPE
     */
    getFeaturedMatchType(index, total) {
        if (index === 0) {
            // First featured match can be special
            return Math.random() > 0.5 ? 'Triple Threat' : 'Singles';
        }
        return 'Singles';
    }

    /**
     * SELECT MAIN EVENT
     */
    selectMainEvent(matches) {
        // Highest priority match = main event
        const sorted = matches.sort((a, b) => b.priority - a.priority);
        return sorted[0];
    }

    /**
     * EXPORT PPV CARD AS TEXT
     */
    exportPPVCard(eventId) {
        const ppv = this.getPPVEvent(eventId);
        if (!ppv) return '';

        let text = `╔════════════════════════════════════════╗\n`;
        text += `║   ${ppv.name.toUpperCase().padEnd(38)}║\n`;
        text += `╚════════════════════════════════════════╝\n\n`;
        text += `Date: ${ppv.date}\n`;
        text += `Brand: ${ppv.brand.toUpperCase()}\n\n`;

        if (!ppv.matches || ppv.matches.length === 0) {
            text += `No matches scheduled yet.\n`;
            return text;
        }

        // Sort by priority (main event last)
        const sorted = [...ppv.matches].sort((a, b) => a.priority - b.priority);

        sorted.forEach((match, index) => {
            const isMainEvent = match.id === ppv.mainEvent;
            
            if (isMainEvent) {
                text += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
                text += `⭐ MAIN EVENT ⭐\n`;
                text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
            }

            text += `${index + 1}. ${match.matchType}\n`;
            text += `   ${match.participants.join(' vs ')}\n`;

            if (match.isTitle) {
                text += `   🏆 ${match.championship} Championship\n`;
            }

            if (match.isRivalry) {
                text += `   🔥 Rivalry Blowoff (Intensity ${match.intensity}/5)\n`;
            }

            if (match.notes) {
                text += `   ${match.notes}\n`;
            }

            text += `\n`;
        });

        return text;
    }

    /**
     * GET BUILD PROGRESS
     */
    getBuildProgress(eventId) {
        const ppv = this.getPPVEvent(eventId);
        if (!ppv) return null;

        return {
            name: ppv.name,
            date: ppv.date,
            buildStarted: ppv.buildStarted,
            currentWeek: ppv.buildWeek,
            totalWeeks: ppv.weeksOut,
            progress: ppv.buildStarted ? Math.round((ppv.buildWeek / ppv.weeksOut) * 100) : 0,
            rivalriesBuilding: ppv.rivalriesBuilding.length,
            matchesScheduled: ppv.matches ? ppv.matches.length : 0
        };
    }

    /**
     * GET BUILD SUGGESTIONS
     * What to do this week for the build
     */
    getBuildSuggestions(eventId) {
        const ppv = this.getPPVEvent(eventId);
        if (!ppv || !ppv.buildStarted) return [];

        const suggestions = [];
        const weeksRemaining = ppv.weeksOut - ppv.buildWeek;

        // Week 8-6: Start rivalries
        if (weeksRemaining >= 6 && weeksRemaining <= 8) {
            suggestions.push({
                type: 'rivalry',
                action: 'Start new rivalries for PPV',
                priority: 10
            });
        }

        // Week 5-4: Escalate existing rivalries
        if (weeksRemaining >= 4 && weeksRemaining <= 5) {
            suggestions.push({
                type: 'escalate',
                action: 'Escalate rivalry intensity',
                priority: 8
            });
        }

        // Week 3-2: Schedule PPV matches
        if (weeksRemaining >= 2 && weeksRemaining <= 3) {
            suggestions.push({
                type: 'schedule',
                action: 'Schedule PPV matches (contract signings)',
                priority: 9
            });
        }

        // Week 1: Go-home show
        if (weeksRemaining === 1) {
            suggestions.push({
                type: 'gohome',
                action: 'Final hype - go-home show (brawls, staredowns)',
                priority: 10
            });
        }

        return suggestions;
    }

    /**
     * DELETE PPV EVENT
     */
    deletePPVEvent(eventId) {
        const events = this.getPPVEvents();
        const filtered = events.filter(e => e.id !== eventId);
        this.savePPVEvents(filtered);
        
        console.log(`🗑 PPV Event deleted`);
        return true;
    }
}

// Create global PPV manager instance
const ppvManager = new PPVManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPVManager;
}
