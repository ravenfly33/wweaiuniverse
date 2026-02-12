# WINDSURF CODEX - QUICK REFERENCE GUIDE

## 🎯 COMMON TASKS & PROMPTS

This guide provides ready-to-use prompts for common development tasks.

---

## 📁 WEEK 1: FILE STRUCTURE REFACTOR

### **Task 1: Create Folder Structure**
```
"Based on the transformation plan, help me create the folder structure for The Gorilla Position. I need:
- A gorilla-position/ root folder
- css/ folder with variables, layout, components, animations
- js/ folder with app.js and subfolders for data/, managers/, ai/, ui/
- assets/ folder for images and video

Please provide the exact terminal commands or file explorer steps."
```

### **Task 2: Extract CSS**
```
"Help me extract all CSS from GORILLA-POSITION-FIXED.html into separate files:
1. Extract color variables and fonts → css/variables.css
2. Extract layout rules (grid, flexbox) → css/layout.css  
3. Extract component styles (cards, buttons, tables) → css/components.css
4. Extract animations → css/animations.css

Then update the HTML to link to these files. Show me the exact code for each CSS file."
```

### **Task 3: Extract JavaScript Core**
```
"Help me extract the main app object from GORILLA-POSITION-FIXED.html into js/app.js. Keep:
- The app object definition
- Init method
- Global wrapper functions (startShow, skipIntro, etc.)

Show me the exact code and how to link it in the HTML."
```

### **Task 4: Create RosterManager Module**
```
"Based on the transformation plan, help me create js/managers/RosterManager.js. This should contain:
- getRoster(brand)
- saveRoster(brand, roster)
- addWrestler()
- editWrestler()
- deleteWrestler()
- renderRosterTable()
- All roster-related functions

Show me the complete RosterManager.js code and how to import it into app.js."
```

### **Task 5: Test the Refactor**
```
"I've split the files as planned. Help me verify everything still works:
1. Create a test checklist
2. What should I check to ensure no functionality broke?
3. How do I debug if something doesn't work?

Provide specific things to test (splash screen, roster CRUD, AI booking, etc.)"
```

---

## 📊 WEEK 2: POWER RANKINGS SYSTEM

### **Task 1: Add PowerRanking Field**
```
"Help me add the powerRanking field to the wrestler data structure. I need:
1. Update the wrestler object in js/data/models.js
2. Add powerRanking: number (0-100)
3. Add recentMatches: array
4. Add consecutiveLosses: number

Provide data migration logic so existing wrestlers get default values without breaking."
```

### **Task 2: Implement Calculation Function**
```
"Create the calculatePowerRanking() function using the WWE 2K25 formula from the context. It should:
- Start with overall rating
- Add +5 per win (last 4 weeks)
- Subtract -3 per loss (last 4 weeks)  
- Add +20 if champion
- Add +10 if in active rivalry
- Add +8 if momentum rising
- Subtract -5 if momentum falling
- Cap result between 0-100

Place this in js/ai/PowerRankings.js and show me the complete code."
```

### **Task 3: Create Power Rankings UI Tab**
```
"Help me create a Power Rankings tab in the UI. It should:
1. Display top 10 wrestlers per brand
2. Show: Rank #, Name, Power Score, Recent Form (W-L)
3. Color-code by rank (Gold for top 5, Silver for 6-10)
4. Sort by powerRanking descending
5. Match the existing UI style (dark theme, cards)

Provide the HTML structure and JavaScript to populate it."
```

### **Task 4: Update After Every Match**
```
"When a match result is recorded, power rankings should update automatically. Help me:
1. Hook into the match result save function
2. Call updatePowerRankings(brand) after saving
3. Add the match to recentMatches array (keep only last 10)
4. Recalculate power rankings for affected wrestlers

Show me exactly where to add this code."
```

### **Task 5: Add Power Rank Column to Roster Table**
```
"Add a 'Power Rank' column to the existing roster table. It should:
1. Display the current powerRanking value
2. Be sortable (click header to sort)
3. Color-coded (Green for 80+, Yellow for 50-79, Red for <50)
4. Update when powerRanking changes

Show me the code changes needed for the roster table."
```

---

## 🎮 WEEK 3: SMART BOOKING ALGORITHM

### **Task 1: Modify AI Booking to Use Power Rankings**
```
"Refactor the generateAIShow() function to use power rankings instead of random selection. The new logic should:
1. Get roster and calculate all power rankings
2. Sort by powerRanking descending
3. Divide into tiers: Main Event (top 10), Midcard (11-30), Lower Card (31+)
4. Build show using tier-based matchmaking

Keep the existing show structure but make selections strategic. Show me the complete refactored function."
```

### **Task 2: Implement Division-Based Card Structure**
```
"Create a buildShowCard() function that follows WWE 2K25 show structure:
- Opening: Midcard division match
- Segment 2: Main Event promo
- Match 3: Tag Team or Women's division
- Segment 4: Backstage (rivalry if available)
- Match 5: Midcard championship scene
- Segment 6: Main Event confrontation
- Match 7: Main Event match (top power rankings)

Use division filters and power rankings for participant selection. Show me the complete function."
```

### **Task 3: Create selectOpponents Algorithm**
```
"Implement the selectOpponents() function from the transformation plan. It should:
1. Select highest available power ranking first
2. Find opponent with opposite alignment
3. Ensure similar power ranking (within 15 points)
4. Check no recent match (within 3 weeks)
5. Return array of selected wrestlers

Place in js/ai/BookingEngine.js and show complete code with comments."
```

### **Task 4: Add Match History Tracking**
```
"Implement match history tracking so we can prevent rematches. Add:
1. matchHistory array to wrestler objects
2. Function to log matches: logMatch(wrestler1, wrestler2, result, date)
3. Function to check recent opponents: hasRecentMatch(wrestler, opponent, weeks)
4. Integration with show booking

Show me the data structure and functions needed."
```

### **Task 5: Test Smart Booking**
```
"Create a test scenario to verify smart booking works:
1. Create 20 wrestlers with varying overall ratings
2. Set some with championships
3. Set some with rising/falling momentum
4. Generate 3 shows
5. Verify: Power rankings used, divisions respected, no rematches

Provide a test script I can run and what results to expect."
```

---

## 🔥 WEEK 4: RIVALRY INTELLIGENCE

### **Task 1: Rivalry-Driven Show Generation**
```
"Modify show generation to check active rivalries FIRST. Logic:
1. Get all active rivalries for the brand
2. For each rivalry, allocate a segment (promo or match based on week)
3. Fill remaining slots with power-ranking matches
4. Ensure rivalry participants are marked as 'used' for the show

Update generateAIShow() to include this. Show me the complete updated function."
```

### **Task 2: Auto-Book Rivalry Segments**
```
"Create a function that auto-books rivalry segments based on current week and intensity:
- Week 1: Call-Out promo
- Week 2: Backstage confrontation  
- Week 3: Match (if intensity 3+) or tag match (if <3)
- Week 4: Contract signing for PPV match
- Week 5+: Escalation (attacks, brawls)

Function: generateRivalrySegment(rivalry). Show me the complete code."
```

### **Task 3: Intensity Escalation System**
```
"Implement automatic intensity escalation for rivalries:
- Starts at 2-3 when created
- +1 after attacks, betrayals, or controversial losses
- Maxes at 5 (Critical) before PPV
- Function: escalateRivalry(rivalryId, reason)

Also create UI to show intensity changes with notifications. Show me the code."
```

### **Task 4: PPV Match Auto-Scheduling**
```
"When a rivalry reaches week 4, auto-schedule the PPV match:
1. Check next PPV date from calendar
2. Create match object with rivalry participants
3. Set match type based on intensity (3=Singles, 4=Stipulation, 5=Cage/HIAC)
4. Notify user of scheduled match

Function: schedulePPVMatch(rivalry). Show me the complete implementation."
```

### **Task 5: Rivalry Timeline Viewer**
```
"Create a UI component that displays rivalry history timeline:
- Shows all rivalry actions chronologically
- Displays intensity changes
- Shows upcoming PPV match
- Allows adding custom events

Design it as a card in the Rivalries tab. Show me the HTML/CSS/JS."
```

---

## 🐛 DEBUGGING COMMON ISSUES

### **Issue: LocalStorage Not Saving**
```
"My data isn't persisting in LocalStorage. Help me debug:
1. Check if localStorage is available
2. Verify data format (must be JSON)
3. Check for quota exceeded errors
4. Verify save functions are being called

Show me a diagnostic script to identify the issue."
```

### **Issue: UI Not Updating After Data Change**
```
"When I update data, the UI doesn't refresh. Help me:
1. Identify where data changes happen
2. Ensure render functions are called after changes
3. Check for DOM element existence
4. Verify event listeners are attached

Show me a pattern for proper data → UI updates."
```

### **Issue: Performance Lag with Large Roster**
```
"The app slows down with 50+ wrestlers. Help me optimize:
1. Identify performance bottlenecks
2. Implement virtual scrolling for tables
3. Debounce search/filter functions
4. Optimize DOM manipulation

Show me specific optimizations for the roster table."
```

### **Issue: Module Import Not Working**
```
"My modular JS files aren't loading. Help me debug:
1. Check file paths are correct
2. Verify script tags are in right order
3. Check for CORS issues (if running locally)
4. Verify module syntax (import/export)

Show me the correct way to structure module imports."
```

---

## 🎨 UI COMPONENT REQUESTS

### **Create New Card Component**
```
"Help me create a [COMPONENT NAME] card that matches the existing design system:
- Dark background with subtle border
- Rounded corners (8px)
- Hover effect (slight elevation)
- Internal padding (16px)
- Uses existing color variables

Show me the HTML structure and CSS classes needed."
```

### **Add Modal Dialog**
```
"Create a modal dialog for [PURPOSE] that:
- Overlays the screen with backdrop blur
- Centers content in viewport
- Has close button (X in corner)
- Closes on Escape key or backdrop click
- Matches existing modal style

Provide complete HTML, CSS, and JavaScript for open/close functionality."
```

### **Create Data Table**
```
"Build a sortable data table for [DATA TYPE] that:
- Has sticky headers
- Sortable columns (click header to sort)
- Zebra striping for rows
- Hover highlighting
- Responsive (horizontal scroll on small screens)

Show me the complete table implementation with sort logic."
```

---

## 📤 DATA OPERATIONS

### **Export All Data**
```
"Create an export function that:
1. Gathers all data (rosters, rivalries, championships, factions)
2. Formats as JSON
3. Downloads as .json file
4. Includes timestamp and version number

Function: exportAllData(). Show me the complete code."
```

### **Import Data with Validation**
```
"Create an import function that:
1. Accepts JSON file upload
2. Validates structure (check required fields)
3. Confirms with user before overwriting
4. Handles errors gracefully
5. Shows success/failure toast

Function: importData(file). Show me the complete implementation with validation."
```

### **Data Migration Helper**
```
"I need to add new fields to existing wrestler objects. Create a migration function that:
1. Reads existing data
2. Adds new fields with default values
3. Preserves existing data
4. Saves updated structure
5. Logs changes

Show me a migration pattern I can reuse for future updates."
```

---

## 🚀 DEPLOYMENT & OPTIMIZATION

### **Minify & Bundle**
```
"Help me prepare the app for deployment:
1. Minify CSS files
2. Bundle JavaScript modules
3. Optimize images
4. Generate production build

What tools should I use and what's the process?"
```

### **Performance Audit**
```
"Run a performance audit on the app:
1. Check load time
2. Identify large files
3. Find unused code
4. Check for memory leaks
5. Optimize critical render path

Show me how to measure and improve performance."
```

---

## 💡 TIPS FOR EFFECTIVE PROMPTS

1. **Be Specific:** "Add power ranking column to roster table" not "improve roster"
2. **Reference Context:** "Using the WWE 2K25 formula from the context document..."
3. **Request Explanations:** "Show me the code AND explain why it works this way"
4. **Ask for Tests:** "How can I verify this works correctly?"
5. **Check Side Effects:** "Will this break any existing features?"

---

This quick reference makes it easy to get started with common tasks without crafting prompts from scratch every time.

Copy, paste, customize, and build! 🎮🔥
