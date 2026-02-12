// ============================================
// DATA MODELS - THE GORILLA POSITION V2.0
// WWE 2K25 Authentic Data Structures
// ============================================

/**
 * WRESTLER MODEL
 * Complete wrestler data structure with WWE 2K25 power rankings
 */
class WrestlerModel {
    constructor(data = {}) {
        // Core Identity
        this.id = data.id || Date.now();
        this.name = data.name || '';
        this.brand = data.brand || 'raw';
        
        // Attributes
        this.overall = data.overall || 75;
        this.status = data.status || 'active'; // active, injured, suspended
        this.alignment = data.alignment || 'face'; // face, heel, tweener
        this.division = data.division || 'midcard'; // main-event, midcard, tag-team, cruiser, women
        
        // Championship
        this.championship = data.championship || '';
        
        // WWE 2K25 POWER RANKINGS SYSTEM
        this.powerRanking = data.powerRanking || this.overall;
        this.momentum = data.momentum || 'neutral'; // rising, neutral, falling
        this.momentumWeeks = data.momentumWeeks || 0;
        
        // Match History (Last 10 matches)
        this.recentMatches = data.recentMatches || [];
        this.matchHistory = data.matchHistory || [];
        
        // Performance Tracking
        this.wins = data.wins || 0;
        this.losses = data.losses || 0;
        this.consecutiveWins = data.consecutiveWins || 0;
        this.consecutiveLosses = data.consecutiveLosses || 0;
        this.lastMatch = data.lastMatch || null;
        
        // Rivalry & Storyline
        this.activeRivalry = data.activeRivalry || false;
        this.storylineThreads = data.storylineThreads || [];
        
        // Injury System
        this.injuryWeeks = data.injuryWeeks || 0;
        this.returnDate = data.returnDate || null;
        this.injuryCause = data.injuryCause || '';
        
        // Advanced Stats
        this.titleReigns = data.titleReigns || 0;
        this.titleDefenses = data.titleDefenses || 0;
        this.mainEventMatches = data.mainEventMatches || 0;
        this.matchQualityAvg = data.matchQualityAvg || 0;
    }

    // Convert to plain object for storage
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            brand: this.brand,
            overall: this.overall,
            status: this.status,
            alignment: this.alignment,
            division: this.division,
            championship: this.championship,
            powerRanking: this.powerRanking,
            momentum: this.momentum,
            momentumWeeks: this.momentumWeeks,
            recentMatches: this.recentMatches,
            matchHistory: this.matchHistory,
            wins: this.wins,
            losses: this.losses,
            consecutiveWins: this.consecutiveWins,
            consecutiveLosses: this.consecutiveLosses,
            lastMatch: this.lastMatch,
            activeRivalry: this.activeRivalry,
            storylineThreads: this.storylineThreads,
            injuryWeeks: this.injuryWeeks,
            returnDate: this.returnDate,
            injuryCause: this.injuryCause,
            titleReigns: this.titleReigns,
            titleDefenses: this.titleDefenses,
            mainEventMatches: this.mainEventMatches,
            matchQualityAvg: this.matchQualityAvg
        };
    }

    // Create from plain object
    static fromJSON(json) {
        return new WrestlerModel(json);
    }
}

/**
 * RIVALRY MODEL
 * Enhanced rivalry system with auto-escalation
 */
class RivalryModel {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.brand = data.brand || 'raw';
        this.wrestlers = data.wrestlers || []; // [wrestler1Name, wrestler2Name]
        
        // Intensity System (WWE 2K25 authentic)
        this.intensity = data.intensity || 2; // 1-5
        this.currentWeek = data.currentWeek || 1;
        this.totalWeeks = data.totalWeeks || 4;
        this.active = data.active !== undefined ? data.active : true;
        
        // Storyline Tracking
        this.history = data.history || [];
        this.notes = data.notes || '';
        this.type = data.type || 'singles'; // singles, tag-team, faction
        
        // PPV Integration
        this.ppvScheduled = data.ppvScheduled || false;
        this.ppvEvent = data.ppvEvent || null;
        this.ppvMatchType = data.ppvMatchType || 'Singles';
        
        // Auto-Escalation
        this.lastAction = data.lastAction || null;
        this.nextSuggestedAction = data.nextSuggestedAction || null;
        this.escalationTriggers = data.escalationTriggers || [];
        
        // Match Results
        this.matchCount = data.matchCount || 0;
        this.wrestler1Wins = data.wrestler1Wins || 0;
        this.wrestler2Wins = data.wrestler2Wins || 0;
    }

    toJSON() {
        return {
            id: this.id,
            brand: this.brand,
            wrestlers: this.wrestlers,
            intensity: this.intensity,
            currentWeek: this.currentWeek,
            totalWeeks: this.totalWeeks,
            active: this.active,
            history: this.history,
            notes: this.notes,
            type: this.type,
            ppvScheduled: this.ppvScheduled,
            ppvEvent: this.ppvEvent,
            ppvMatchType: this.ppvMatchType,
            lastAction: this.lastAction,
            nextSuggestedAction: this.nextSuggestedAction,
            escalationTriggers: this.escalationTriggers,
            matchCount: this.matchCount,
            wrestler1Wins: this.wrestler1Wins,
            wrestler2Wins: this.wrestler2Wins
        };
    }

    static fromJSON(json) {
        return new RivalryModel(json);
    }
}

/**
 * CHAMPIONSHIP MODEL
 * Enhanced title tracking with reign statistics
 */
class ChampionshipModel {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.name = data.name || '';
        this.brand = data.brand || 'raw';
        this.division = data.division || 'main-event';
        
        // Current Champion
        this.currentChampion = data.currentChampion || '';
        this.reignStart = data.reignStart || null;
        this.defenses = data.defenses || [];
        
        // Contender System
        this.numberOneContender = data.numberOneContender || '';
        this.contenderDetermined = data.contenderDetermined || null;
        this.nextDefense = data.nextDefense || null;
        
        // History
        this.history = data.history || [];
        
        // Statistics
        this.longestReign = data.longestReign || { champion: '', days: 0 };
        this.mostDefenses = data.mostDefenses || { champion: '', count: 0 };
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            brand: this.brand,
            division: this.division,
            currentChampion: this.currentChampion,
            reignStart: this.reignStart,
            defenses: this.defenses,
            numberOneContender: this.numberOneContender,
            contenderDetermined: this.contenderDetermined,
            nextDefense: this.nextDefense,
            history: this.history,
            longestReign: this.longestReign,
            mostDefenses: this.mostDefenses
        };
    }

    static fromJSON(json) {
        return new ChampionshipModel(json);
    }
}

/**
 * FACTION MODEL
 * Enhanced stable system with warfare mechanics
 */
class FactionModel {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.name = data.name || '';
        this.brand = data.brand || 'raw';
        this.alignment = data.alignment || 'heel'; // face, heel
        
        // Members
        this.leader = data.leader || '';
        this.members = data.members || [];
        
        // Performance
        this.wins = data.wins || 0;
        this.losses = data.losses || 0;
        this.active = data.active !== undefined ? data.active : true;
        
        // Warfare System
        this.rivalFactions = data.rivalFactions || [];
        this.dominance = data.dominance || 0; // 0-100 brand dominance score
        
        // Storylines
        this.storylines = data.storylines || [];
        this.breakupTease = data.breakupTease || false;
        this.memberTensions = data.memberTensions || {};
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            brand: this.brand,
            alignment: this.alignment,
            leader: this.leader,
            members: this.members,
            wins: this.wins,
            losses: this.losses,
            active: this.active,
            rivalFactions: this.rivalFactions,
            dominance: this.dominance,
            storylines: this.storylines,
            breakupTease: this.breakupTease,
            memberTensions: this.memberTensions
        };
    }

    static fromJSON(json) {
        return new FactionModel(json);
    }
}

/**
 * MATCH MODEL
 * Complete match tracking with quality rating
 */
class MatchModel {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.date = data.date || new Date().toISOString().split('T')[0];
        this.show = data.show || '';
        this.brand = data.brand || 'raw';
        
        // Match Details
        this.matchType = data.matchType || 'Singles';
        this.participants = data.participants || [];
        this.winner = data.winner || null;
        this.method = data.method || 'pinfall'; // pinfall, submission, dq, countout, etc.
        
        // Context
        this.isTitle = data.isTitle || false;
        this.championship = data.championship || '';
        this.isRivalry = data.isRivalry || false;
        this.rivalryId = data.rivalryId || null;
        this.position = data.position || 'midcard'; // opener, midcard, co-main, main-event
        
        // Quality & Rating
        this.matchQuality = data.matchQuality || 0; // 0-5 stars
        this.duration = data.duration || 0; // minutes
        this.notes = data.notes || '';
        
        // Post-Match
        this.interference = data.interference || [];
        this.postMatchAttack = data.postMatchAttack || false;
        this.storylineProgression = data.storylineProgression || '';
    }

    toJSON() {
        return {
            id: this.id,
            date: this.date,
            show: this.show,
            brand: this.brand,
            matchType: this.matchType,
            participants: this.participants,
            winner: this.winner,
            method: this.method,
            isTitle: this.isTitle,
            championship: this.championship,
            isRivalry: this.isRivalry,
            rivalryId: this.rivalryId,
            position: this.position,
            matchQuality: this.matchQuality,
            duration: this.duration,
            notes: this.notes,
            interference: this.interference,
            postMatchAttack: this.postMatchAttack,
            storylineProgression: this.storylineProgression
        };
    }

    static fromJSON(json) {
        return new MatchModel(json);
    }
}

/**
 * PPV EVENT MODEL
 * Pay-Per-View event tracking
 */
class PPVEventModel {
    constructor(data = {}) {
        this.id = data.id || Date.now();
        this.name = data.name || '';
        this.date = data.date || null;
        this.weeksOut = data.weeksOut || 4;
        this.brand = data.brand || 'all'; // raw, smackdown, nxt, all
        
        // Card
        this.matches = data.matches || [];
        this.mainEvent = data.mainEvent || null;
        
        // Build Status
        this.buildStarted = data.buildStarted || false;
        this.buildWeek = data.buildWeek || 0;
        this.rivalriesBuilding = data.rivalriesBuilding || [];
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            date: this.date,
            weeksOut: this.weeksOut,
            brand: this.brand,
            matches: this.matches,
            mainEvent: this.mainEvent,
            buildStarted: this.buildStarted,
            buildWeek: this.buildWeek,
            rivalriesBuilding: this.rivalriesBuilding
        };
    }

    static fromJSON(json) {
        return new PPVEventModel(json);
    }
}

// Export models
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        WrestlerModel,
        RivalryModel,
        ChampionshipModel,
        FactionModel,
        MatchModel,
        PPVEventModel
    };
}
