// ============================================
// BUILD TRACKER - THE GORILLA POSITION V2.0
// Multi-Week Storyline Build System
// ============================================

class BuildTracker {
    constructor() {
        this.storage = storage;
        this.ppvManager = ppvManager;
        this.rivalryManager = rivalryManager;
    }

    /**
     * CREATE BUILD PLAN
     * Plan multi-week build to PPV
     */
    createBuildPlan(ppvEventId, weeks = 8) {
        const ppv = this.ppvManager.getPPVEvent(ppvEventId);
        if (!ppv) return null;

        const plan = {
            id: Date.now(),
            ppvEventId: ppvEventId,
            ppvName: ppv.name,
            brand: ppv.brand,
            totalWeeks: weeks,
            currentWeek: 0,
            weeklyPlan: this.generateWeeklyPlan(weeks),
            completedWeeks: [],
            active: true
        };

        const plans = this.getBuildPlans();
        plans.push(plan);
        this.saveBuildPlans(plans);

        console.log(`📋 Build plan created: ${weeks} weeks to ${ppv.name}`);
        return plan;
    }

    /**
     * GENERATE WEEKLY PLAN TEMPLATE
     */
    generateWeeklyPlan(totalWeeks) {
        const plan = [];

        for (let week = 1; week <= totalWeeks; week++) {
            plan.push({
                week: week,
                phase: this.getPhase(week, totalWeeks),
                focus: this.getFocus(week, totalWeeks),
                suggestedSegments: this.getSuggestedSegments(week, totalWeeks),
                completed: false,
                actualSegments: []
            });
        }

        return plan;
    }

    /**
     * GET BUILD PHASE
     */
    getPhase(week, totalWeeks) {
        const weeksRemaining = totalWeeks - week + 1;

        if (weeksRemaining >= 6) {
            return 'Setup'; // Week 1-3 of 8-week build
        } else if (weeksRemaining >= 3) {
            return 'Development'; // Week 4-6
        } else if (weeksRemaining >= 2) {
            return 'Escalation'; // Week 7
        } else {
            return 'Go-Home'; // Week 8
        }
    }

    /**
     * GET WEEK FOCUS
     */
    getFocus(week, totalWeeks) {
        const weeksRemaining = totalWeeks - week + 1;

        const focuses = {
            8: 'Introduce rivalries and stakes',
            7: 'Build tension through promos',
            6: 'First physical confrontations',
            5: 'Tag matches or multi-person segments',
            4: 'Contract signings and stipulations',
            3: 'Intensity escalation',
            2: 'Final confrontations before PPV',
            1: 'Go-home: Maximum heat'
        };

        return focuses[weeksRemaining] || 'Continue building storylines';
    }

    /**
     * GET SUGGESTED SEGMENTS
     */
    getSuggestedSegments(week, totalWeeks) {
        const weeksRemaining = totalWeeks - week + 1;

        if (weeksRemaining === 8) {
            return [
                'Promo: Call-out or challenge',
                'Backstage: Setup confrontation'
            ];
        } else if (weeksRemaining === 7) {
            return [
                'Promo: Heated exchange',
                'Interview interruption'
            ];
        } else if (weeksRemaining === 6) {
            return [
                'Match: First singles encounter',
                'Post-match: Attack or staredown'
            ];
        } else if (weeksRemaining === 5) {
            return [
                'Tag Team Match (rivals as partners)',
                'Backstage: Tension building'
            ];
        } else if (weeksRemaining === 4) {
            return [
                'Contract Signing',
                'Stipulation announced'
            ];
        } else if (weeksRemaining === 3) {
            return [
                'Match: No DQ or Falls Count Anywhere',
                'Escalation: Personal attacks'
            ];
        } else if (weeksRemaining === 2) {
            return [
                'Final promo battle',
                'Brawl or pull-apart'
            ];
        } else {
            return [
                'Go-Home Match (DQ finish)',
                'Final staredown or attack'
            ];
        }
    }

    /**
     * GET BUILD PLANS
     */
    getBuildPlans() {
        return this.storage.get('build_plans') || [];
    }

    /**
     * SAVE BUILD PLANS
     */
    saveBuildPlans(plans) {
        this.storage.set('build_plans', plans);
    }

    /**
     * GET ACTIVE BUILD PLAN FOR BRAND
     */
    getActivePlan(brand) {
        const plans = this.getBuildPlans();
        return plans.find(p => p.active && p.brand === brand);
    }

    /**
     * PROGRESS BUILD WEEK
     */
    progressWeek(planId) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan) return false;

        if (plan.currentWeek >= plan.totalWeeks) {
            console.log(`✅ Build complete!`);
            plan.active = false;
            this.saveBuildPlans(plans);
            return 'complete';
        }

        plan.currentWeek++;
        
        // Mark previous week as completed
        if (plan.currentWeek > 1) {
            plan.weeklyPlan[plan.currentWeek - 2].completed = true;
            plan.completedWeeks.push(plan.currentWeek - 1);
        }

        this.saveBuildPlans(plans);
        console.log(`📅 Build Week ${plan.currentWeek}/${plan.totalWeeks}`);

        return plan.currentWeek;
    }

    /**
     * GET CURRENT WEEK PLAN
     */
    getCurrentWeekPlan(planId) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan || plan.currentWeek === 0) return null;

        return plan.weeklyPlan[plan.currentWeek - 1];
    }

    /**
     * ADD SEGMENT TO WEEK
     */
    addSegmentToWeek(planId, week, segment) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan) return false;

        const weekPlan = plan.weeklyPlan.find(w => w.week === week);
        if (!weekPlan) return false;

        weekPlan.actualSegments.push({
            type: segment.type,
            description: segment.description,
            participants: segment.participants,
            date: new Date().toISOString().split('T')[0]
        });

        this.saveBuildPlans(plans);
        return true;
    }

    /**
     * GET BUILD PROGRESS PERCENTAGE
     */
    getProgress(planId) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan) return 0;

        return Math.round((plan.currentWeek / plan.totalWeeks) * 100);
    }

    /**
     * GET BUILD SUMMARY
     */
    getSummary(planId) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan) return null;

        const currentWeekPlan = this.getCurrentWeekPlan(planId);

        return {
            ppvName: plan.ppvName,
            brand: plan.brand,
            currentWeek: plan.currentWeek,
            totalWeeks: plan.totalWeeks,
            progress: this.getProgress(planId),
            phase: currentWeekPlan ? currentWeekPlan.phase : 'Not Started',
            focus: currentWeekPlan ? currentWeekPlan.focus : '',
            suggestedSegments: currentWeekPlan ? currentWeekPlan.suggestedSegments : [],
            weeksCompleted: plan.completedWeeks.length,
            weeksRemaining: plan.totalWeeks - plan.currentWeek
        };
    }

    /**
     * EXPORT BUILD PLAN
     */
    exportBuildPlan(planId) {
        const plans = this.getBuildPlans();
        const plan = plans.find(p => p.id === planId);
        
        if (!plan) return '';

        let text = `═══════════════════════════════════════\n`;
        text += `  BUILD PLAN: ${plan.ppvName}\n`;
        text += `═══════════════════════════════════════\n\n`;
        text += `Brand: ${plan.brand.toUpperCase()}\n`;
        text += `Total Weeks: ${plan.totalWeeks}\n`;
        text += `Current Week: ${plan.currentWeek}\n`;
        text += `Progress: ${this.getProgress(planId)}%\n\n`;

        plan.weeklyPlan.forEach(week => {
            const status = week.completed ? '✅' : 
                          week.week === plan.currentWeek ? '▶️' : '⏳';
            
            text += `${status} WEEK ${week.week} - ${week.phase}\n`;
            text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
            text += `Focus: ${week.focus}\n`;
            text += `Suggested Segments:\n`;
            week.suggestedSegments.forEach(seg => {
                text += `  • ${seg}\n`;
            });

            if (week.actualSegments.length > 0) {
                text += `\nActual Segments:\n`;
                week.actualSegments.forEach(seg => {
                    text += `  ✓ ${seg.description}\n`;
                });
            }

            text += `\n`;
        });

        return text;
    }

    /**
     * SUGGEST NEXT WEEK ACTIONS
     */
    suggestNextWeek(planId) {
        const currentWeekPlan = this.getCurrentWeekPlan(planId);
        if (!currentWeekPlan) return [];

        const suggestions = [];

        // Base suggestions on phase
        if (currentWeekPlan.phase === 'Setup') {
            suggestions.push({
                priority: 10,
                action: 'Create or escalate rivalries',
                reason: 'Setup phase - establish storylines'
            });
            suggestions.push({
                priority: 8,
                action: 'Book initial promos and call-outs',
                reason: 'Build foundations for feuds'
            });
        } else if (currentWeekPlan.phase === 'Development') {
            suggestions.push({
                priority: 10,
                action: 'Book singles or tag matches',
                reason: 'Development phase - physical confrontations'
            });
            suggestions.push({
                priority: 7,
                action: 'Escalate rivalry intensity',
                reason: 'Increase heat and stakes'
            });
        } else if (currentWeekPlan.phase === 'Escalation') {
            suggestions.push({
                priority: 10,
                action: 'Contract signings for PPV matches',
                reason: 'Make matches official'
            });
            suggestions.push({
                priority: 9,
                action: 'Announce stipulations',
                reason: 'Add stakes to matches'
            });
        } else if (currentWeekPlan.phase === 'Go-Home') {
            suggestions.push({
                priority: 10,
                action: 'Final confrontations and brawls',
                reason: 'Maximum heat before PPV'
            });
            suggestions.push({
                priority: 8,
                action: 'Staredowns and pull-aparts',
                reason: 'Build anticipation'
            });
        }

        return suggestions.sort((a, b) => b.priority - a.priority);
    }

    /**
     * DELETE BUILD PLAN
     */
    deletePlan(planId) {
        const plans = this.getBuildPlans();
        const filtered = plans.filter(p => p.id !== planId);
        this.saveBuildPlans(filtered);
        
        console.log(`🗑 Build plan deleted`);
        return true;
    }
}

// Create global build tracker instance
const buildTracker = new BuildTracker();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BuildTracker;
}
