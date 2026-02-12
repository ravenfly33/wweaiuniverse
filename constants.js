// ============================================
// CONSTANTS - THE GORILLA POSITION V2.0
// WWE 2K25 Game Constants
// ============================================

const WWE2K25 = {
    
    /**
     * BRANDS
     */
    BRANDS: {
        RAW: 'raw',
        SMACKDOWN: 'smackdown',
        NXT: 'nxt',
        ECW: 'ecw'
    },

    BRAND_COLORS: {
        raw: '#e53e3e',
        smackdown: '#3182ce',
        nxt: '#805ad5',
        ecw: '#2d3748'
    },

    /**
     * WRESTLER ATTRIBUTES
     */
    STATUS: {
        ACTIVE: 'active',
        INJURED: 'injured',
        SUSPENDED: 'suspended'
    },

    ALIGNMENT: {
        FACE: 'face',
        HEEL: 'heel',
        TWEENER: 'tweener'
    },

    DIVISION: {
        MAIN_EVENT: 'main-event',
        MIDCARD: 'midcard',
        TAG_TEAM: 'tag-team',
        CRUISER: 'cruiser',
        WOMEN: 'women'
    },

    MOMENTUM: {
        RISING: 'rising',
        NEUTRAL: 'neutral',
        FALLING: 'falling'
    },

    /**
     * MATCH TYPES
     */
    MATCH_TYPES: [
        'Singles',
        'Tag Team',
        'Triple Threat',
        'Fatal 4-Way',
        '6-Man Tag',
        'Battle Royal',
        'Royal Rumble',
        'Ladder Match',
        'TLC',
        'Tables Match',
        'Steel Cage',
        'Hell in a Cell',
        'Elimination Chamber',
        'Iron Man',
        'Last Man Standing',
        'I Quit',
        'Falls Count Anywhere',
        'No DQ',
        'Hardcore',
        'Street Fight',
        'Ambulance Match',
        'Buried Alive',
        'Casket Match',
        'Inferno Match',
        'Gauntlet Match',
        'Money in the Bank',
        'WarGames',
        'Bloodline Rules'
    ],

    /**
     * MATCH POSITIONS
     */
    MATCH_POSITION: {
        OPENER: 'opener',
        MIDCARD: 'midcard',
        CO_MAIN: 'co-main',
        MAIN_EVENT: 'main-event'
    },

    /**
     * RIVALRY SYSTEM
     */
    RIVALRY_INTENSITY: {
        LOW: 1,
        MEDIUM: 2,
        HIGH: 3,
        VERY_HIGH: 4,
        CRITICAL: 5
    },

    RIVALRY_ACTIONS: [
        'Self Promo',
        'Call-Out',
        'Promo Interrupt',
        'Issue Open Challenge',
        'Accept Open Challenge',
        'Backstage Confrontation',
        'Contract Signing',
        'Physical Altercation',
        'Ambush/Attack',
        'Interview Interruption',
        'Tag Team Match',
        'Manager Interference',
        'Family/Personal Attack',
        'Title Challenge'
    ],

    /**
     * POWER RANKINGS FORMULA
     * Base = Overall Rating
     * Recent Wins = +5 per win (last 4 weeks)
     * Recent Losses = -3 per loss (last 4 weeks)
     * Championship = +20
     * Active Rivalry = +10
     * Momentum Rising = +8
     * Momentum Falling = -5
     */
    POWER_RANKING: {
        WIN_BONUS: 5,
        LOSS_PENALTY: -3,
        CHAMPIONSHIP_BONUS: 20,
        RIVALRY_BONUS: 10,
        MOMENTUM_RISING_BONUS: 8,
        MOMENTUM_FALLING_PENALTY: -5,
        RECENT_MATCHES_COUNT: 4,
        MIN_RANK: 0,
        MAX_RANK: 100
    },

    /**
     * SHOW STRUCTURE
     * Standard 2-hour show template
     */
    SHOW_STRUCTURE: [
        { position: 'opener', type: 'match', division: 'midcard' },
        { position: 'segment', type: 'promo', division: 'main-event' },
        { position: 'midcard', type: 'match', division: 'tag-team' },
        { position: 'segment', type: 'backstage', division: 'any' },
        { position: 'midcard', type: 'match', division: 'women' },
        { position: 'co-main', type: 'promo', division: 'main-event' },
        { position: 'main-event', type: 'match', division: 'main-event' }
    ],

    /**
     * BOOKING RULES
     */
    BOOKING_RULES: {
        POWER_RANK_SIMILARITY: 15, // Opponents within 15 points
        REMATCH_COOLDOWN_WEEKS: 3, // No rematches for 3 weeks
        MOMENTUM_RESET_WEEKS: 6, // Momentum resets after 6 weeks
        INJURY_MIN_WEEKS: 2,
        INJURY_MAX_WEEKS: 8,
        TITLE_DEFENSE_FREQUENCY: 4, // Every 4 weeks
        MAX_CONSECUTIVE_LOSSES: 3 // Momentum falls after 3
    },

    /**
     * PPV CALENDAR
     */
    DEFAULT_PPV_CALENDAR: [
        { name: 'Royal Rumble', month: 1, weeksOut: 4, brand: 'all' },
        { name: 'Elimination Chamber', month: 2, weeksOut: 4, brand: 'raw' },
        { name: 'WrestleMania', month: 4, weeksOut: 8, brand: 'all' },
        { name: 'Backlash', month: 5, weeksOut: 4, brand: 'smackdown' },
        { name: 'Money in the Bank', month: 7, weeksOut: 4, brand: 'all' },
        { name: 'SummerSlam', month: 8, weeksOut: 6, brand: 'all' },
        { name: 'Clash at the Castle', month: 9, weeksOut: 4, brand: 'smackdown' },
        { name: 'Survivor Series', month: 11, weeksOut: 4, brand: 'all' },
        { name: 'NXT Takeover', month: 12, weeksOut: 4, brand: 'nxt' }
    ],

    /**
     * MATCH QUALITY FACTORS
     * Used for calculating match ratings
     */
    MATCH_QUALITY: {
        FACTORS: {
            POWER_RANK_DIFF: 0.2, // Similar ranks = better match
            RIVALRY: 0.3, // Rivalry matches are better
            STAKES: 0.2, // Title matches, PPV
            ALIGNMENT: 0.1, // Face vs Heel = better
            MOMENTUM: 0.2 // Both rising = better
        }
    },

    /**
     * STATISTICS CATEGORIES
     */
    STATS_CATEGORIES: {
        OVERALL: 'overall',
        BY_DIVISION: 'by_division',
        BY_BRAND: 'by_brand',
        TITLE_HISTORY: 'title_history',
        RIVALRY_HISTORY: 'rivalry_history',
        MATCH_QUALITY: 'match_quality'
    },

    /**
     * UI CONSTANTS
     */
    UI: {
        TOAST_DURATION: 3000,
        ANIMATION_DURATION: 300,
        MODAL_FADE: 200,
        TABLE_PAGE_SIZE: 25,
        POWER_RANK_UPDATE_INTERVAL: 1000
    }
};

// Export constants
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WWE2K25;
}
