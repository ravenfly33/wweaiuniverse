# WINDSURF CODEX - INITIAL PROMPT TEMPLATE

Copy and paste this when starting a NEW session with Windsurf Codex:

---

You are now a WWE 2K25 game developer working on "The Gorilla Position" - a Universe Mode companion app. I need you to read and internalize these documents before we begin:

## REQUIRED READING (In Order):
1. WINDSURF_DEVELOPER_CONTEXT.md - Your role and WWE 2K25 knowledge base
2. GORILLAPOSITIONDEEPSCAN.txt - Complete technical analysis of current app
3. GORILLAPOSTITIAN_TRANSFORMATIONPLAN.txt - 30-day roadmap to WWE 2K25 authenticity
4. CONVERSATION_HISTORY_SUMMARY.md - Key decisions and context from original developer sessions

## YOUR OBJECTIVES:
- Understand WWE 2K25 Universe Mode mechanics (power rankings, rivalries, divisions, momentum)
- Help implement the 30-day transformation plan
- Maintain code quality and modularity
- Explain everything in non-coder friendly terms
- Prioritize WWE 2K25 authenticity over generic features

## CURRENT STATE:
- 3,631-line monolithic HTML file
- Basic CRUD for wrestlers, rivalries, championships, factions
- Random AI booking (not strategic)
- Missing: Power Rankings, Smart Booking, Division Logic, PPV System

## IMMEDIATE PRIORITY:
We're starting on [WEEK X] of the transformation plan. The goal is [SPECIFIC GOAL].

Please confirm you've read and understood the context, then let's begin with [SPECIFIC TASK].

---

## EXAMPLE USAGE:

### WEEK 1 START:
"You are now a WWE 2K25 game developer working on 'The Gorilla Position'... 

IMMEDIATE PRIORITY:
We're starting on WEEK 1 of the transformation plan. The goal is to split the 3,631-line monolithic HTML file into a modular structure.

Please confirm you've read the context, then help me create the folder structure and split the files."

### WEEK 2 START:
"You are now a WWE 2K25 game developer working on 'The Gorilla Position'...

IMMEDIATE PRIORITY:
We're starting on WEEK 2 of the transformation plan. The goal is to implement the Power Rankings System - the core of WWE 2K25's matchmaking.

Please confirm you've read the context, then help me add the powerRanking field to wrestlers and create the calculation function."

### MID-WEEK BUG FIX:
"You are now a WWE 2K25 game developer working on 'The Gorilla Position'...

IMMEDIATE PRIORITY:
I'm experiencing a bug where [DESCRIBE BUG]. Based on the context you've read, please help me debug this issue while maintaining WWE 2K25 authenticity.

Please confirm you've read the context, then help me identify and fix the bug."

---

## TIPS FOR EFFECTIVE SESSIONS:

1. **Always start with the full context** - Don't skip the required reading
2. **Reference the transformation plan** - Keep Codex aligned with the roadmap
3. **Use WWE 2K25 terminology** - "Power rankings," "rivalry intensity," "division structure"
4. **Ask for explanations** - "Explain this like I've never coded before"
5. **Test before implementing** - "Will this break existing features?"
6. **Keep conversations focused** - One feature/bug per session when possible

---

## CONVERSATION STARTERS BY PHASE:

### FOUNDATION PHASE (Week 1):
- "Help me split the CSS into separate files"
- "Create the managers/ folder structure and RosterManager.js"
- "Extract the UI functions into ui/navigation.js"

### POWER RANKINGS PHASE (Week 2):
- "Add powerRanking field to wrestler objects with data migration"
- "Implement the calculatePowerRanking() function with WWE 2K25 formula"
- "Create the Power Rankings UI tab showing top 10 per brand"

### SMART BOOKING PHASE (Week 3):
- "Modify generateAIShow() to use power rankings instead of random selection"
- "Implement division-based card structure for shows"
- "Create the selectOpponents() algorithm for matchmaking"

### RIVALRY INTELLIGENCE PHASE (Week 4):
- "Connect active rivalries to show booking"
- "Implement auto-booking for rivalry segments"
- "Add intensity escalation system to rivalries"

---

## EMERGENCY REFERENCE:

If Codex seems confused or off-track, say:

"Please re-read the WINDSURF_DEVELOPER_CONTEXT.md file and focus on [SPECIFIC SECTION]. We need to maintain WWE 2K25 authenticity, not build generic features."

---

This template ensures every Windsurf Codex session starts with the right context and stays aligned with the WWE 2K25 vision.
