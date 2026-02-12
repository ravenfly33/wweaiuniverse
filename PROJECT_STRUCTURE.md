# THE GORILLA POSITION V2.0 - PROJECT STRUCTURE

```
gorilla-position-v2/
│
├── index.html                          # Main HTML file (minimal, loads modules)
│
├── css/
│   ├── variables.css                   # Color scheme, fonts, spacing
│   ├── layout.css                      # Grid, flexbox, positioning
│   ├── components.css                  # Cards, buttons, tables, badges
│   ├── animations.css                  # Transitions, effects
│   └── main.css                        # Imports all CSS
│
├── js/
│   ├── app.js                          # Main app initialization
│   │
│   ├── data/
│   │   ├── models.js                   # Data structures & schemas
│   │   ├── storage.js                  # LocalStorage wrapper
│   │   └── validation.js               # Data validation rules
│   │
│   ├── managers/
│   │   ├── RosterManager.js            # Wrestler CRUD operations
│   │   ├── RivalryManager.js           # Rivalry system
│   │   ├── ChampionshipManager.js      # Title tracking
│   │   ├── FactionManager.js           # Stable management
│   │   └── ShowManager.js              # Show/segment booking
│   │
│   ├── ai/
│   │   ├── PowerRankings.js            # Power ranking calculations
│   │   ├── BookingEngine.js            # Smart AI booking
│   │   ├── RivalryAI.js                # Auto-rivalry generation
│   │   └── StorylineEngine.js          # Storyline continuity
│   │
│   ├── analytics/
│   │   ├── Statistics.js               # Stats calculations
│   │   ├── MatchHistory.js             # Match tracking
│   │   └── PerformanceMetrics.js       # Analytics engine
│   │
│   ├── ui/
│   │   ├── navigation.js               # Tab/brand switching
│   │   ├── modals.js                   # Popup dialogs
│   │   ├── toasts.js                   # Notifications
│   │   ├── tables.js                   # Sortable tables
│   │   └── charts.js                   # Visual charts
│   │
│   └── utils/
│       ├── helpers.js                  # Utility functions
│       ├── constants.js                # Game constants
│       └── date.js                     # Date handling
│
└── assets/
    ├── intro-video.mp4
    ├── gorilla-background.webp
    ├── splash-background.jpg
    └── logos/
        ├── wwe2k-logo-splash.jpeg
        ├── wwe2k-logo-header.jpeg
        └── wwe2k-logo-bug.avif
```

## MODULE DEPENDENCIES

```
app.js
  ├─→ data/models.js
  ├─→ data/storage.js
  ├─→ managers/*.js
  ├─→ ai/*.js
  ├─→ analytics/*.js
  └─→ ui/*.js
```

## LOAD ORDER (Critical!)

1. utils/constants.js
2. utils/helpers.js
3. data/models.js
4. data/storage.js
5. managers/*.js
6. ai/*.js
7. analytics/*.js
8. ui/*.js
9. app.js (last - initializes everything)
