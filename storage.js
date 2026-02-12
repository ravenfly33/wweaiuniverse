// ============================================
// STORAGE MANAGER - THE GORILLA POSITION V2.0
// LocalStorage wrapper with data validation
// ============================================

class StorageManager {
    constructor() {
        this.version = '2.0.0';
        this.storagePrefix = 'wwe2k_v2_';
        
        // Initialize and migrate if needed
        this.initialize();
    }

    /**
     * Initialize storage and handle data migration
     */
    initialize() {
        const currentVersion = this.get('version');
        
        if (!currentVersion) {
            // First time - check for V1 data
            this.migrateFromV1();
        } else if (currentVersion !== this.version) {
            // Version mismatch - migrate
            this.migrateData(currentVersion, this.version);
        }
        
        this.set('version', this.version);
    }

    /**
     * Migrate data from V1 (original app) to V2
     */
    migrateFromV1() {
        console.log('Checking for V1 data to migrate...');
        
        const brands = ['raw', 'smackdown', 'nxt', 'ecw'];
        let migrated = false;
        
        brands.forEach(brand => {
            // Check for V1 roster data
            const v1Roster = localStorage.getItem(`wwe2k_roster_${brand}`);
            if (v1Roster) {
                try {
                    const oldRoster = JSON.parse(v1Roster);
                    const newRoster = oldRoster.map(w => this.upgradeWrestler(w));
                    this.saveRoster(brand, newRoster);
                    migrated = true;
                    console.log(`Migrated ${brand} roster: ${newRoster.length} wrestlers`);
                } catch (error) {
                    console.error(`Failed to migrate ${brand} roster:`, error);
                }
            }
        });
        
        // Migrate other data types
        this.migrateRivalries();
        this.migrateChampionships();
        this.migrateFactions();
        
        if (migrated) {
            console.log('✅ V1 data migration complete!');
        }
    }

    /**
     * Upgrade wrestler object from V1 to V2
     */
    upgradeWrestler(oldWrestler) {
        return {
            // Preserve existing data
            ...oldWrestler,
            
            // Add new V2 fields with defaults
            powerRanking: oldWrestler.powerRanking || oldWrestler.overall || 75,
            momentum: oldWrestler.momentum || 'neutral',
            momentumWeeks: 0,
            recentMatches: oldWrestler.recentMatches || [],
            matchHistory: [],
            consecutiveWins: 0,
            consecutiveLosses: 0,
            activeRivalry: false,
            storylineThreads: [],
            injuryWeeks: 0,
            returnDate: null,
            injuryCause: '',
            titleReigns: 0,
            titleDefenses: 0,
            mainEventMatches: 0,
            matchQualityAvg: 0
        };
    }

    /**
     * Migrate rivalries
     */
    migrateRivalries() {
        const v1Rivalries = localStorage.getItem('wwe2k_rivalries');
        if (v1Rivalries) {
            try {
                const oldRivalries = JSON.parse(v1Rivalries);
                const newRivalries = oldRivalries.map(r => ({
                    ...r,
                    type: 'singles',
                    ppvScheduled: false,
                    ppvEvent: null,
                    ppvMatchType: 'Singles',
                    lastAction: null,
                    nextSuggestedAction: null,
                    escalationTriggers: [],
                    matchCount: 0,
                    wrestler1Wins: 0,
                    wrestler2Wins: 0
                }));
                this.set('rivalries', newRivalries);
                console.log(`Migrated ${newRivalries.length} rivalries`);
            } catch (error) {
                console.error('Failed to migrate rivalries:', error);
            }
        }
    }

    /**
     * Migrate championships
     */
    migrateChampionships() {
        const v1Champs = localStorage.getItem('championships');
        if (v1Champs) {
            try {
                const oldChampionships = JSON.parse(v1Champs);
                const newChampionships = oldChampionships.map(c => ({
                    ...c,
                    division: c.division || 'main-event',
                    numberOneContender: '',
                    contenderDetermined: null,
                    nextDefense: null,
                    longestReign: { champion: '', days: 0 },
                    mostDefenses: { champion: '', count: 0 }
                }));
                this.set('championships', newChampionships);
                console.log(`Migrated ${newChampionships.length} championships`);
            } catch (error) {
                console.error('Failed to migrate championships:', error);
            }
        }
    }

    /**
     * Migrate factions
     */
    migrateFactions() {
        const v1Factions = localStorage.getItem('factions');
        if (v1Factions) {
            try {
                const oldFactions = JSON.parse(v1Factions);
                const newFactions = oldFactions.map(f => ({
                    ...f,
                    rivalFactions: [],
                    dominance: 0,
                    storylines: [],
                    breakupTease: false,
                    memberTensions: {}
                }));
                this.set('factions', newFactions);
                console.log(`Migrated ${newFactions.length} factions`);
            } catch (error) {
                console.error('Failed to migrate factions:', error);
            }
        }
    }

    /**
     * Generic get from localStorage
     */
    get(key) {
        try {
            const data = localStorage.getItem(this.storagePrefix + key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return null;
        }
    }

    /**
     * Generic set to localStorage
     */
    set(key, value) {
        try {
            localStorage.setItem(this.storagePrefix + key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            
            // Check if quota exceeded
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Please export your data and clear old data.');
            }
            
            return false;
        }
    }

    /**
     * Delete from localStorage
     */
    delete(key) {
        try {
            localStorage.removeItem(this.storagePrefix + key);
            return true;
        } catch (error) {
            console.error(`Error deleting ${key}:`, error);
            return false;
        }
    }

    /**
     * ROSTER OPERATIONS
     */
    getRoster(brand) {
        const key = `roster_${brand.toLowerCase()}`;
        return this.get(key) || [];
    }

    saveRoster(brand, roster) {
        const key = `roster_${brand.toLowerCase()}`;
        return this.set(key, roster);
    }

    /**
     * RIVALRY OPERATIONS
     */
    getRivalries() {
        return this.get('rivalries') || [];
    }

    saveRivalries(rivalries) {
        return this.set('rivalries', rivalries);
    }

    /**
     * CHAMPIONSHIP OPERATIONS
     */
    getChampionships() {
        return this.get('championships') || [];
    }

    saveChampionships(championships) {
        return this.set('championships', championships);
    }

    /**
     * FACTION OPERATIONS
     */
    getFactions() {
        return this.get('factions') || [];
    }

    saveFactions(factions) {
        return this.set('factions', factions);
    }

    /**
     * MATCH HISTORY OPERATIONS
     */
    getMatchHistory(brand = null) {
        const allMatches = this.get('match_history') || [];
        if (brand) {
            return allMatches.filter(m => m.brand.toLowerCase() === brand.toLowerCase());
        }
        return allMatches;
    }

    saveMatch(match) {
        const matches = this.getMatchHistory();
        matches.push(match);
        
        // Keep only last 500 matches to prevent bloat
        if (matches.length > 500) {
            matches.shift();
        }
        
        return this.set('match_history', matches);
    }

    /**
     * PPV OPERATIONS
     */
    getPPVCalendar() {
        return this.get('ppv_calendar') || this.getDefaultPPVCalendar();
    }

    savePPVCalendar(calendar) {
        return this.set('ppv_calendar', calendar);
    }

    getDefaultPPVCalendar() {
        return [
            { name: 'Royal Rumble', month: 1, weeksOut: 4, brand: 'all' },
            { name: 'Elimination Chamber', month: 2, weeksOut: 4, brand: 'raw' },
            { name: 'WrestleMania', month: 4, weeksOut: 8, brand: 'all' },
            { name: 'Backlash', month: 5, weeksOut: 4, brand: 'smackdown' },
            { name: 'Money in the Bank', month: 7, weeksOut: 4, brand: 'all' },
            { name: 'SummerSlam', month: 8, weeksOut: 6, brand: 'all' },
            { name: 'Clash at the Castle', month: 9, weeksOut: 4, brand: 'smackdown' },
            { name: 'Survivor Series', month: 11, weeksOut: 4, brand: 'all' },
            { name: 'NXT Takeover', month: 12, weeksOut: 4, brand: 'nxt' }
        ];
    }

    /**
     * STATISTICS OPERATIONS
     */
    getStatistics() {
        return this.get('statistics') || {
            totalShows: 0,
            totalMatches: 0,
            totalRivalries: 0,
            totalTitleChanges: 0
        };
    }

    updateStatistics(updates) {
        const stats = this.getStatistics();
        const newStats = { ...stats, ...updates };
        return this.set('statistics', newStats);
    }

    /**
     * EXPORT ALL DATA
     */
    exportAll() {
        const data = {
            version: this.version,
            exported: new Date().toISOString(),
            rosters: {
                raw: this.getRoster('raw'),
                smackdown: this.getRoster('smackdown'),
                nxt: this.getRoster('nxt'),
                ecw: this.getRoster('ecw')
            },
            rivalries: this.getRivalries(),
            championships: this.getChampionships(),
            factions: this.getFactions(),
            matchHistory: this.getMatchHistory(),
            ppvCalendar: this.getPPVCalendar(),
            statistics: this.getStatistics()
        };
        
        return JSON.stringify(data, null, 2);
    }

    /**
     * IMPORT DATA
     */
    importAll(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            
            // Validate basic structure
            if (!data.version || !data.rosters) {
                throw new Error('Invalid data format');
            }
            
            // Confirm with user
            if (!confirm('This will replace ALL current data. Are you sure?')) {
                return false;
            }
            
            // Import rosters
            Object.keys(data.rosters).forEach(brand => {
                this.saveRoster(brand, data.rosters[brand]);
            });
            
            // Import other data
            if (data.rivalries) this.saveRivalries(data.rivalries);
            if (data.championships) this.saveChampionships(data.championships);
            if (data.factions) this.saveFactions(data.factions);
            if (data.matchHistory) this.set('match_history', data.matchHistory);
            if (data.ppvCalendar) this.savePPVCalendar(data.ppvCalendar);
            if (data.statistics) this.set('statistics', data.statistics);
            
            console.log('✅ Import successful!');
            return true;
            
        } catch (error) {
            console.error('Import failed:', error);
            alert('Import failed: ' + error.message);
            return false;
        }
    }

    /**
     * CLEAR ALL DATA (with confirmation)
     */
    clearAll() {
        if (!confirm('⚠️ This will DELETE ALL DATA. Are you sure?')) {
            return false;
        }
        
        if (!confirm('⚠️ FINAL WARNING: This cannot be undone! Continue?')) {
            return false;
        }
        
        // Clear all V2 data
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(this.storagePrefix)) {
                localStorage.removeItem(key);
            }
        });
        
        console.log('🗑️ All data cleared');
        return true;
    }
}

// Create global storage instance
const storage = new StorageManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
