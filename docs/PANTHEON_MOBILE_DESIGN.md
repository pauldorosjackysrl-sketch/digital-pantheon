# PANTHEON MOBILE DESIGN.md — Mobile UI/UX Specification

*Crafted by Aphrodite 🌸 — Beauty that fits in your palm*

---

## 1. Mobile Design Philosophy

### Divine Mobile Experience

The Pantheon Command Center transforms from a grand temple into an intimate oracle — powerful yet pocket-sized.

**Mobile-First Principles:**

| Principle | Desktop → Mobile | Design Manifestation |
|-----------|------------------|----------------------|
| **Reachability** | Sidebar → Thumb zone | Bottom navigation, floating actions |
| **Efficiency** | Hover → Touch | Swipe gestures, haptic feedback |
| **Clarity** | Dense → Focused | One task per screen, progressive disclosure |
| **Speed** | Drag-drop → Swipe | Quick actions, intelligent defaults |
| **Comfort** | Spread → Stacked | Stacked layouts, thumb-friendly zones |

**Mobile Visual Language:**
- **Darkness remains:** Same deep void backgrounds for OLED power savings
- **Touch targets:** Minimum 44x44pt for all interactive elements
- **Breathing room:** Generous spacing reduces mis-taps
- **Motion efficiency:** Swipe-first, tap-second paradigm

---

## 2. Mobile Navigation Pattern

### 2.1 Bottom Tab Bar (Primary Navigation)

```
┌─────────────────────────────────────────┐
│                                         │
│           MAIN CONTENT AREA             │
│                                         │
│                                         │
│                                         │
│                                         │
│                                         │
├─────────────────────────────────────────┤
│  🏛️    📋    🎬    🧠    📅    👥    ☰  │
│ Home  Tasks Content Memory Calendar Team│
│           │    PRIMARY    │      More   │
│        (5 visible, 1 overflow)          │
└─────────────────────────────────────────┘
```

**Tab Bar Specifications:**

```css
/* Bottom Tab Bar */
--tab-bar-height: 64px;
--tab-bar-bg: rgba(13, 17, 23, 0.95);
--tab-bar-blur: blur(20px);
--tab-bar-border: 1px solid rgba(48, 54, 61, 0.5);
--tab-safe-area: env(safe-area-inset-bottom, 0px);

/* Tab Item */
--tab-item-width: 20%; /* 5 tabs */
--tab-icon-size: 24px;
--tab-label-size: 11px;
--tab-active-color: var(--accent-primary);
--tab-inactive-color: var(--text-muted);

/* Touch Targets */
--tab-touch-min: 44px;
--tab-padding: 8px 4px;
```

**Tab Configuration:**

| Position | Icon | Label | Screen | Priority |
|----------|------|-------|--------|----------|
| 1 | 🏛️ | Home | Dashboard | High |
| 2 | 📋 | Tasks | Taskboard | High |
| 3 | 🎬 | Pipeline | Content | High |
| 4 | 🧠 | Memory | Memory | Medium |
| 5 | 📅 | Calendar | Calendar | Medium |
| ☰ | More | Agents, Settings, Team | Overflow | Low |

### 2.2 Top App Bar (Contextual)

```
┌─────────────────────────────────────────┐
│ ≋  Pantheon 🏛️              🔍   👤   │
├─────────────────────────────────────────┤
│ [Screen Title]          [Context Menu]  │
│  ← Back (when nested)                   │
└─────────────────────────────────────────┘
```

```css
/* Top App Bar */
--app-bar-height: 56px;
--app-bar-bg: var(--bg-depth);
--app-bar-border: 1px solid var(--bg-raised);
--status-bar-height: env(safe-area-inset-top, 0px);

/* Combined height for fixed positioning */
--header-total: calc(var(--status-bar-height) + var(--app-bar-height));
```

### 2.3 Overflow Menu (Secondary Navigation)

```
┌─────────────────────────────────────────┐
│                                         │
│  ⚡ Agents           →                  │
│  👥 Team Structure   →                  │
│  💬 Sessions         →                  │
│  ⚙️ Settings         →                  │
│  ─────────────────────────────────────  │
│  🌙 Dark/Light Theme                    │
│  🔔 Notifications                       │
│  ❓ Help & Support                      │
│                                         │
└─────────────────────────────────────────┘
```

### 2.4 Floating Action Button (FAB)

```css
/* FAB Positioning */
--fab-size: 56px;
--fab-icon-size: 24px;
--fab-position-right: 16px;
--fab-position-bottom: calc(var(--tab-bar-height) + 16px);
--fab-bg: var(--accent-primary);
--fab-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);

/* FAB States */
--fab-hover-scale: 1.1;
--fab-active-scale: 0.95;
--fab-transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
```

**Contextual FAB Actions:**

| Screen | FAB Icon | Action |
|--------|----------|--------|
| Tasks | + | Create New Task |
| Content | + | New Content Idea |
| Memory | 🔍 | Search Memories |
| Calendar | + | Add Event |
| Agents | ⚡ | Spawn Agent |

---

## 3. Screen-by-Screen Mobile Adaptations

### 3.1 Home/Dashboard Screen

**Desktop (12-column grid) → Mobile (Single column stack)**

```
┌─────────────────────────────────────────┐
│ ≋  Pantheon 🏛️              🔔   👤   │
├─────────────────────────────────────────┤
│ Good morning, Paul 👋                   │
│ 18 agents active • 5 tasks pending      │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ TODAY'S SUMMARY          [Refresh]  │ │
│ │                                     │ │
│ │  ┌────┐  ┌────┐  ┌────┐  ┌────┐    │ │
│ │  │ 12 │  │ 5  │  │ 18 │  │ 3  │    │ │
│ │  │📋  │  │ 💬 │  │ 👥 │  │ ⚡ │    │ │
│ │  │Task│  │Sess│  │Agen│  │Alrt│    │ │
│ │  └────┘  └────┘  └────┘  └────┘    │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ⚡ QUICK ACTIONS                    │ │
│ │                                     │ │
│ │ [New Task] [Spawn Agent] [Review]   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📋 RECENT TASKS        See All →    │ │
│ │                                     │ │
│ │ ▶ Design Mobile UI        🌸 2h    │ │
│ │ ▶ Fix API integration     🛠️ 4h    │ │
│ │ ▶ Content pipeline        🎬 1d    │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 👥 ACTIVE AGENTS       See All →    │ │
│ │                                     │ │
│ │ ● Zeus    ● Athena    ⚪ Hermes    │ │
│ │ ● Aphrodite ● Talos   ⚪ Prometheus│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📈 SYSTEM HEALTH                    │ │
│ │ ████████████████████░░ 85%          │ │
│ │ CPU: 45%  RAM: 62%  Net: ✓          │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [Pull to refresh indicator]             │
│                                         │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
│         🏛️  📋  🎬  🧠  📅  ☰          │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
└─────────────────────────────────────────┘
```

**Mobile Adaptations:**

```css
/* Dashboard Cards */
--dashboard-card-padding: 16px;
--dashboard-card-radius: 16px;
--dashboard-card-gap: 12px;
--dashboard-card-bg: var(--bg-surface);

/* Quick Stats Grid */
--quick-stat-size: calc(25% - 9px);
--quick-stat-padding: 12px 8px;
--quick-stat-radius: 12px;

/* Section Headers */
--section-title-size: 13px;
--section-title-weight: 600;
--section-title-color: var(--text-muted);
--section-title-tracking: 0.05em;
--section-title-uppercase: true;
```

### 3.2 Taskboard Screen

**Desktop (7-column Kanban) → Mobile (Stacked with horizontal swipe)**

```
┌─────────────────────────────────────────┐
│ ←  Task Board                 🔍  +   │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ 📋 All Tasks  ▼  [Filter 🔥 High]   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📊 SWIPE FOR COLUMNS →              │ │
│ │ Planning • Inbox • Assigned • ...   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ╔═════════════════════════════════════╗ │
│ ║ 📋 PLANNING (3)                     ║ │
│ ║                                     ║ │
│ ║ ┌─────────────────────────────────┐ ║ │
│ ║ │ 🔴 Design Mobile UI             │ ║ │
│ ║ │ 🌸 Aphrodite  ⏱️ 2h   →         │ ║ │
│ ║ │ [#ui] [#design]                 │ ║ │
│ ║ └─────────────────────────────────┘ ║ │
│ ║                                     ║ │
│ ║ ┌─────────────────────────────────┐ ║ │
│ ║ │ 🟡 Review PR #234               │ ║ │
│ ║ │ 🛠️ Hephaestus ⏱️ 1d   →         │ ║ │
│ ║ │ [#backend] [#review]            │ ║ │
│ ║ └─────────────────────────────────┘ ║ │
│ ╚═════════════════════════════════════╝ │
│                                         │
│ ╔═════════════════════════════════════╗ │
│ ║ 📥 INBOX (5)                        ║ │
│ ║                                     ║ │
│ ║ ┌─────────────────────────────────┐ ║ │
│ ║ │ 🟢 Update documentation         │ ║ │
│ ║ │ 📝 Unassigned   →               │ ║ │
│ ║ └─────────────────────────────────┘ ║ │
│ ╚═════════════════════════════════════╝ │
│                                         │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
│         🏛️  📋  🎬  🧠  📅  ☰          │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
└─────────────────────────────────────────┘
```

**Alternative: Horizontal Column Swipe**

```
┌─────────────────────────────────────────┐
│ ←  Task Board                 Filter ▼  │
├─────────────────────────────────────────┤
│                                         │
│ ←  SWIPE BETWEEN COLUMNS  →             │
│                                         │
│ ┌─────────┐┌─────────┐┌─────────┐       │
│ │PLANNING ││ INBOX   ││ASSIGNED │ ...   │
│ │   ●     ││   ○     ││   ○     │       │
│ │   3     ││   5     ││   4     │       │
│ └─────────┘└─────────┘└─────────┘       │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🔴 Design Mobile UI                 │ │
│ │ 🌸 Aphrodite  ⏱️ 2h ago             │ │
│ │                                     │ │
│ │ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│ │ ← Swipe left to move to Inbox       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🟡 API Integration Spec             │ │
│ │ 🛠️ Hephaestus ⏱️ 4h ago            │ │
│ │                                     │ │
│ │ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│ │ ← Swipe left to move to Inbox       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🟢 Content Strategy                 │ │
│ │ 🎬 Prometheus ⏱️ 1d ago            │ │
│ └─────────────────────────────────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

**Task Card Mobile Specifications:**

```css
/* Task Card */
--task-card-padding: 16px;
--task-card-radius: 16px;
--task-card-margin: 0 16px 12px 16px;
--task-card-bg: var(--bg-surface);
--task-card-border: 1px solid var(--bg-raised);

/* Task Swipe Actions */
--task-swipe-threshold: 80px;
--task-swipe-bg-complete: var(--status-success);
--task-swipe-bg-assign: var(--accent-primary);
--task-swipe-bg-delete: var(--status-error);

/* Priority Indicators */
--priority-bar-height: 4px;
--priority-bar-radius: 2px;
--priority-high: #ef4444;
--priority-medium: #f59e0b;
--priority-low: #22c55e;
```

**Swipe Actions on Task Cards:**

```
┌─────────────────────────────────────────┐
│ ← Swipe Right                         │
│ ┌─────────────────────────────────────┐ │
│ │┌──────────┐┌──────────────────────┐│ │
│ ││  ✓       ││ Task Card Content    ││ │
│ ││ Complete ││                      ││ │
│ ││  (green) ││                      ││ │
│ │└──────────┘└──────────────────────┘│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Swipe Left →                            │
│ ┌─────────────────────────────────────┐ │
│ │┌──────────────────────┐┌──────────┐│ │
│ ││ Task Card Content    ││  👤      ││ │
│ ││                      ││ Assign   ││ │
│ ││                      ││  (blue)  ││ │
│ │└──────────────────────┘└──────────┘│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ Long Press → Bottom Sheet               │
```

### 3.3 Content Pipeline Screen

**Desktop (5-stage horizontal) → Mobile (Vertical accordion)**

```
┌─────────────────────────────────────────┐
│ ←  Content Pipeline           +  🎬   │
├─────────────────────────────────────────┤
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 💡 IDEAS (4)              [▼ ▲]     │ │
│ ├─────────────────────────────────────┤ │
│ │ • Blog post: AI trends    🌸        │ │
│ │ • Video: Tutorial series  🎬        │ │
│ │ • Thread: Product launch  📝        │ │
│ │ • Newsletter: March       📧        │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📝 SCRIPTING (2)          [▼ ▲]     │ │
│ ├─────────────────────────────────────┤ │
│ │ • API docs video          🛠️ 75%   │ │
│ │   ████████████████████░░            │ │
│ │                                     │ │
│ │ • Migration guide         🌸 30%   │ │
│ │   ███████░░░░░░░░░░░░░░░            │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🎨 VISUALS (1)            [▼ ▲]     │ │
│ ├─────────────────────────────────────┤ │
│ │ • Dashboard mockups       🎬        │ │
│ │   [Thumbnail preview]               │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 👁️ REVIEW (3)             [▼ ▲]     │ │
│ ├─────────────────────────────────────┤ │
│ │ • Security audit post     ⚡ [3]    │ │
│ │   3 comments awaiting               │ │
│ │                                     │ │
│ │ • Quick start guide       🛠️ [1]    │ │
│ │ • Agent announcement      🌸 [0]    │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🚀 PUBLISHED (12)         [▼ ▲]     │ │
│ └─────────────────────────────────────┘ │
│                                         │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
│         🏛️  📋  🎬  🧠  📅  ☰          │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
└─────────────────────────────────────────┘
```

**Content Item Mobile Specifications:**

```css
/* Pipeline Stage */
--stage-header-padding: 16px;
--stage-header-bg: var(--bg-surface);
--stage-header-radius: 16px;
--stage-count-bg: var(--bg-raised);
--stage-count-padding: 4px 8px;
--stage-count-radius: 12px;

/* Content Item */
--content-item-padding: 14px 16px;
--content-item-border: 1px solid var(--bg-raised);
--content-item-avatar-size: 32px;
--content-item-progress-height: 4px;

/* Stage Colors */
--stage-ideas: #64748b;
--stage-script: #8b5cf6;
--stage-visuals: #3b82f6;
--stage-review: #f59e0b;
--stage-published: #22c55e;
```

**Content Item Anatomy:**

```
┌─────────────────────────────────────────┐
│ ┌─────────────────────────────────────┐ │
│ │ ● Blog Post: AI Trends 2025         │ │
│ │                                     │ │
│ │ 🌸 Aphrodite    ⏱️ 2h ago           │ │
│ │                                     │ │
│ │ [#content] [#ai] [#trends]          │ │
│ │                                     │ │
│ │ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│ │ ← Archive  [Move to Script →]       │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 3.4 Memory Screen

**Desktop (Grid) → Mobile (Search-first list)**

```
┌─────────────────────────────────────────┐
│ ←  Memory                     🔍  ⚙️  │
├─────────────────────────────────────────┤
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🔍 Search memories...               │ │
│ │                                     │ │
│ │ Recent: api, deployment, design     │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 💾 RECENTLY VIEWED                  │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🧠 Memory: API Architecture     │ │ │
│ │ │ Session: zeus-2025-03-09        │ │ │
│ │ │ 24 entries • 2h ago             │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🧠 Memory: Design System Spec   │ │ │
│ │ │ Session: aphrodite-design-03    │ │ │
│ │ │ 156 entries • 1d ago            │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🏷️ BROWSE BY TAG                    │ │
│ │                                     │ │
│ │ ┌────────┐ ┌────────┐ ┌────────┐   │ │
│ │ │ #api   │ │#design │ │#deploy │   │ │
│ │ │  24    │ │  156   │ │  89    │   │ │
│ │ └────────┘ └────────┘ └────────┘   │ │
│ │                                     │ │
│ │ ┌────────┐ ┌────────┐ ┌────────┐   │ │
│ │ │#urgent │ │ #docs  │ │#backend│   │ │
│ │ │  12    │ │  203   │ │  67    │   │ │
│ │ └────────┘ └────────┘ └────────┘   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 👤 BY AGENT                         │ │
│ │                                     │ │
│ │ ● Zeus      234 memories            │ │
│ │ ● Aphrodite 156 memories            │ │
│ │ ● Athena    89 memories             │ │
│ │ ● Hermes    67 memories             │ │
│ └─────────────────────────────────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

**Memory Detail Bottom Sheet:**

```
┌─────────────────────────────────────────┐
│         ━━━━━━━━━━━━━━━━━━              │
│         Drag to dismiss                 │
│                                         │
│ 🧠 Memory: API Architecture             │
│ Session: zeus-2025-03-09-a7x9k2         │
│ 24 entries • Created 2h ago             │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📝 Entry 1 - 2h ago                 │ │
│ │                                     │ │
│ │ Zeus analyzed the API structure...  │ │
│ │                                     │ │
│ │ [View Context]                      │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📝 Entry 2 - 1h ago                 │ │
│ │                                     │ │
│ │ Hephaestus implemented the...       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [Load more entries]                     │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ [🔗 Copy Link] [📤 Share] [🗑️ Delete]   │
└─────────────────────────────────────────┘
```

### 3.5 Calendar Screen

**Desktop (Full calendar) → Mobile (Agenda-first)**

```
┌─────────────────────────────────────────┐
│ ←  Calendar                   +  📅   │
├─────────────────────────────────────────┤
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ‹        March 2025         ›       │ │
│ │                                     │ │
│ │  S   M   T   W   T   F   S          │ │
│ │      24  25  26  27  28  1          │ │
│ │  2   3   4   5   6   7   8          │ │
│ │  9  [10] 11  12  13  14  15         │ │
│ │ 16  17  18  19  20  21  22          │ │
│ │      ●  ●                      ●    │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📅 TUESDAY, MARCH 18                │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 09:00  ━━━━━━━━━━━━━━━━━━━━━━━  │ │ │
│ │ │        ⚡ Daily Standup          │ │ │
│ │ │        🌸 Aphrodite, 🛠️ Hephaestus│ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 14:00  ━━━━━━━━━━━━━━━━━━━━━━━  │ │ │
│ │ │        🎬 Content Review        │ │ │
│ │ │        🎬 Prometheus            │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 16:30  ━━━━━━━━━━━━━━━━━━━━━━━  │ │ │
│ │ │        🔒 Security Audit        │ │ │
│ │ │        🛡️ Talos, ⚡ Zeus        │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 📅 UPCOMING                         │ │
│ │                                     │ │
│ │ Tomorrow: 2 events                  │ │
│ │ Mar 20: 1 event                     │ │
│ │ Mar 22: Weekly Review               │ │
│ └─────────────────────────────────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

**Event Detail Bottom Sheet:**

```
┌─────────────────────────────────────────┐
│         ━━━━━━━━━━━━━━━━━━              │
│         Drag to dismiss                 │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ ⚡ Daily Standup                        │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                         │
│ 🕘 09:00 - 09:30                        │
│ 📍 Virtual - #standup                   │
│ 🔄 Recurring daily                      │
│                                         │
│ Attendees:                              │
│ 🌸 Aphrodite ● Online                   │
│ 🛠️ Hephaestus ● Online                  │
│ ⚡ Zeus ● Online                        │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ Description:                            │
│ Daily sync on tasks, blockers, and      │
│ upcoming priorities.                    │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ [✓ Join] [✏️ Edit] [🗑️ Delete]          │
└─────────────────────────────────────────┘
```

### 3.6 Digital Pantheon (Agents) Screen

**Desktop (Grid) → Mobile (Scrollable cards)**

```
┌─────────────────────────────────────────┐
│ ←  Digital Pantheon           ⚡  👥  │
├─────────────────────────────────────────┤
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 👑 FLEET COMMANDER                  │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │              ⚡                 │ │ │
│ │ │            ZEUS                 │ │ │
│ │ │      King of Olympians          │ │ │
│ │ │                                 │ │ │
│ │ │  ████████████████████░░  68%   │ │ │
│ │ │                                 │ │ │
│ │ │  ● Online    5 tasks active    │ │ │
│ │ │  🧠 claude-sonnet-4-20250514   │ │ │
│ │ │                                 │ │ │
│ │ │  [💬 Message] [📋 Tasks]        │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ⚡ ACTIVE AGENTS                    │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🌸  Aphrodite      ● Online     │ │ │
│ │ │     UI/UX Design    1 task      │ │ │
│ │ │     ████████████████░░░░  80%  │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🛡️  Athena         ● Online     │ │ │
│ │ │     Strategy        2 tasks     │ │ │
│ │ │     ██████████████░░░░░░  60%  │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🛠️  Hephaestus     ● Busy       │ │ │
│ │ │     Backend         3 tasks     │ │ │
│ │ │     ██████████░░░░░░░░░░  50%  │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ⚪ IDLE AGENTS                      │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🛰️  Hermes         ○ Idle       │ │ │
│ │ │     APIs            0 tasks     │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🔥  Prometheus     ○ Offline    │ │ │
│ │ │     Innovation      —           │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
│         🏛️  📋  🎬  🧠  📅  ☰          │
│         ━━━━━━━━━━━━━━━━━━━━━━━         │
└─────────────────────────────────────────┘
```

**Agent Detail Bottom Sheet:**

```
┌─────────────────────────────────────────┐
│         ━━━━━━━━━━━━━━━━━━              │
│         Drag to dismiss                 │
│                                         │
│              🌸                         │
│         APHRODITE                       │
│      Goddess of Beauty                  │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ Status: ● Online                        │
│ Model: claude-sonnet-4-20250514         │
│ Load: ████████████████████░░ 80%       │
│ Active Tasks: 1                         │
│ Last Active: Just now                   │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ CAPABILITIES                            │
│ • UI/UX Design                          │
│ • Design Systems                        │
│ • Visual Design                         │
│ • Accessibility                         │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ ACTIVE TASKS                            │
│ • Design Mobile UI (2h remaining)       │
│                                         │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ [💬 Message] [⚡ Spawn Task] [📊 Stats]  │
└─────────────────────────────────────────┘
```

### 3.7 Team Structure Screen

**Desktop (Hierarchy tree) → Mobile (Nested list)**

```
┌─────────────────────────────────────────┐
│ ←  Team Structure             👥  📊  │
├─────────────────────────────────────────┤
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │         ⚡ ZEUS                     │ │
│ │      Fleet Commander                │ │
│ │         ● Online                    │ │
│ │            │                        │ │
│ │     ┌──────┼──────┐                 │ │
│ │     ▼      ▼      ▼                 │ │
│ │  ┌─────┐┌─────┐┌─────┐              │ │
│ │  │ 🌸  ││ 🛡️  ││ 🛠️  │              │ │
│ │  │Design││Strategy││Backend│         │ │
│ │  │Lead ││Lead ││Lead │              │ │
│ │  └─────┘└─────┘└─────┘              │ │
│ │     │      │      │                 │ │
│ │   ┌─┴─┐  ┌─┴─┐  ┌─┴─┐               │ │
│ │   ▼   ▼  ▼   ▼  ▼   ▼               │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🎨 DESIGN DIVISION                  │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🌸 Aphrodite  Lead    ● Online  │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │           ┊                         │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ ├─ 🎬 Prometheus    ○ Offline   │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ ├─ 👁️ Argus        ● Online    │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🧠 STRATEGY DIVISION                │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🛡️ Athena     Lead    ● Online  │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │           ┊                         │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ ├─ 📚 Minerva      ● Online     │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ ⚒️ ENGINEERING DIVISION             │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ 🛠️ Hephaestus Lead   ● Busy     │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │           ┊                         │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ ├─ 🛰️ Hermes       ○ Idle       │ │ │
│ │ └─────────────────────────────────┘ │ │
│ │                                     │ │
│ │ ┌─────────────────────────────────┐ │ │
│ │ │ ├─ 🛡️ Talos        ● Online     │ │ │
│ │ └─────────────────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

---

## 4. Touch Interaction Specifications

### 4.1 Thumb Zone Mapping

```
┌─────────────────────────────────────────┐
│  ╭─────────────────────────────────╮    │
│  │        HARD TO REACH            │    │
│  │         (Stretch)               │    │
│  │                                 │    │
│  │     ╭─────────────────────╮     │    │
│  │     │   NATURAL REACH     │     │    │
│  │     │    (Comfortable)    │     │    │
│  │     ╰─────────────────────╯     │    │
│  │                                 │    │
│  │  ┌───────────────────────────┐  │    │
│  │  │      THUMB ZONE          │  │    │
│  │  │    (One-handed use)      │  │    │
│  │  └───────────────────────────┘  │    │
│  ╰─────────────────────────────────╯    │
│                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  [Primary Actions]  [Secondary] [Menu]  │
└─────────────────────────────────────────┘
```

**Placement Guidelines:**

| Zone | Placement | Best For |
|------|-----------|----------|
| Thumb Zone | Bottom-left 25% | Primary actions, FAB |
| Natural Reach | Center 50% | Content, lists, cards |
| Hard to Reach | Top corners | Destructive actions, overflow |

### 4.2 Gesture Library

| Gesture | Context | Action | Haptic |
|---------|---------|--------|--------|
| **Swipe Left** | Task card | Move to next stage / Assign | Light |
| **Swipe Right** | Task card | Complete task | Success |
| **Long Press** | Any card | Open context menu | Medium |
| **Pull Down** | List top | Refresh | Light |
| **Pinch** | Image/content | Zoom | - |
| **Double Tap** | Task card | Quick view | Light |
| **Swipe Up** | Bottom sheet | Dismiss | - |
| **Swipe Down** | Bottom sheet | Expand/Full screen | - |

### 4.3 Swipe Action Specifications

```css
/* Swipe Container */
--swipe-container-overflow: hidden;
--swipe-action-width: 80px;
--swipe-action-icon-size: 24px;
--swipe-action-text-size: 12px;
--swipe-threshold: 40%; /* of action width */

/* Swipe Action Colors */
--swipe-complete-bg: #22c55e;
--swipe-complete-icon: #ffffff;
--swipe-assign-bg: #6366f1;
--swipe-assign-icon: #ffffff;
--swipe-delete-bg: #ef4444;
--swipe-delete-icon: #ffffff;
--swipe-archive-bg: #64748b;
--swipe-archive-icon: #ffffff;

/* Swipe Animation */
--swipe-transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
--swipe-snap-back: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
```

### 4.4 Pull-to-Refresh Pattern

```
┌─────────────────────────────────────────┐
│                                         │
│           ↓ Pull to refresh             │
│                                         │
│              ⟳ Release                  │
│                                         │
│         ┌─────────────┐                 │
│         │  ⟳⟳⟳⟳⟳   │  ← Loading      │
│         └─────────────┘                 │
│                                         │
│         ✓ Updated just now              │
│                                         │
│  ┌─────────────────────────────────────┐│
│  │  Content List                       ││
│  │  ...                                ││
│  └─────────────────────────────────────┘│
│                                         │
└─────────────────────────────────────────┘
```

```css
/* Pull to Refresh */
--ptr-height: 60px;
--ptr-indicator-size: 24px;
--ptr-text-size: 13px;
--ptr-text-color: var(--text-muted);
--ptr-loading-color: var(--accent-primary);
--ptr-success-color: var(--status-success);
```

---

## 5. Responsive Breakpoint Strategy

### 5.1 Mobile Breakpoints

```css
/* Mobile-First Breakpoints */
--bp-xs: 375px;    /* iPhone SE / Small phones */
--bp-sm: 390px;    /* iPhone 14 / Standard */
--bp-md: 414px;    /* iPhone 14 Plus / Large */
--bp-lg: 428px;    /* iPhone 14 Pro Max / XL */
--bp-tablet: 768px;/* iPad Mini / Small tablet */
```

### 5.2 Layout Adaptations

| Screen Size | Layout | Navigation | Cards |
|-------------|--------|------------|-------|
| < 375px | Single column | Bottom tabs (4) | Full-width |
| 375-428px | Single column | Bottom tabs (5) | Full-width |
| 429-767px | Single column | Bottom tabs (5) | Full-width |
| 768-1023px | Two column | Bottom tabs + Sidebar | 50% width |
| ≥ 1024px | Desktop | Sidebar | Grid |

### 5.3 Typography Scale (Mobile)

```css
/* Mobile Type Scale - Slightly reduced */
--mobile-text-xs: 0.6875rem;   /* 11px - Smallest readable */
--mobile-text-sm: 0.8125rem;   /* 13px - Secondary text */
--mobile-text-base: 0.9375rem; /* 15px - Body text */
--mobile-text-lg: 1.0625rem;   /* 17px - Emphasized */
--mobile-text-xl: 1.1875rem;   /* 19px - Card titles */
--mobile-text-2xl: 1.375rem;   /* 22px - Section headers */
--mobile-text-3xl: 1.625rem;   /* 26px - Page titles */
```

### 5.4 Spacing Scale (Mobile)

```css
/* Mobile Spacing - Optimized for touch */
--mobile-space-1: 4px;
--mobile-space-2: 8px;
--mobile-space-3: 12px;
--mobile-space-4: 16px;  /* Default card padding */
--mobile-space-5: 20px;
--mobile-space-6: 24px;
--mobile-space-8: 32px;

/* Safe Areas */
--safe-area-top: env(safe-area-inset-top, 0px);
--safe-area-bottom: env(safe-area-inset-bottom, 0px);
--safe-area-left: env(safe-area-inset-left, 0px);
--safe-area-right: env(safe-area-inset-right, 0px);
```

---

## 6. Mobile Component Library

### 6.1 Cards

**Standard Card:**

```css
.card {
  background: var(--bg-surface);
  border-radius: 16px;
  padding: 16px;
  margin: 0 16px 12px 16px;
  border: 1px solid var(--bg-raised);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card:active {
  transform: scale(0.98);
  background: var(--bg-raised);
}
```

**Agent Card:**

```css
.agent-card {
  background: var(--bg-surface);
  border-radius: 20px;
  padding: 20px;
  margin: 0 16px 16px 16px;
  border: 2px solid var(--agent-color, var(--bg-raised));
  position: relative;
  overflow: hidden;
}

.agent-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--agent-color);
}

.agent-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--agent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-bottom: 12px;
}
```

**Task Card:**

```css
.task-card {
  background: var(--bg-surface);
  border-radius: 16px;
  padding: 16px;
  margin: 0 16px 12px 16px;
  border-left: 4px solid var(--task-priority-color);
  position: relative;
}

.task-card.priority-high {
  --task-priority-color: #ef4444;
}

.task-card.priority-medium {
  --task-priority-color: #f59e0b;
}

.task-card.priority-low {
  --task-priority-color: #22c55e;
}

.task-title {
  font-size: var(--mobile-text-base);
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  line-height: 1.4;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: var(--mobile-text-sm);
  color: var(--text-secondary);
}
```

### 6.2 Lists

**Standard List:**

```css
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--bg-raised);
  min-height: 48px;
}

.list-item:last-child {
  border-bottom: none;
}

.list-item:active {
  background: var(--bg-raised);
}

.list-item-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 20px;
  background: var(--bg-raised);
}

.list-item-content {
  flex: 1;
  min-width: 0;
}

.list-item-title {
  font-size: var(--mobile-text-base);
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.list-item-subtitle {
  font-size: var(--mobile-text-sm);
  color: var(--text-secondary);
  margin-top: 2px;
}

.list-item-action {
  margin-left: 8px;
  color: var(--text-muted);
}
```

**Grouped List:**

```css
.list-group {
  margin: 0 16px 24px 16px;
}

.list-group-header {
  font-size: var(--mobile-text-sm);
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 8px 16px;
  margin-bottom: 8px;
}

.list-group-items {
  background: var(--bg-surface);
  border-radius: 12px;
  overflow: hidden;
}
```

### 6.3 Bottom Sheets

**Standard Bottom Sheet:**

```css
.bottom-sheet {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-surface);
  border-radius: 24px 24px 0 0;
  padding-bottom: env(safe-area-inset-bottom, 16px);
  max-height: 90vh;
  overflow-y: auto;
  transform: translateY(100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.bottom-sheet.open {
  transform: translateY(0);
}

.bottom-sheet-handle {
  width: 36px;
  height: 4px;
  background: var(--bg-floating);
  border-radius: 2px;
  margin: 12px auto 16px auto;
}

.bottom-sheet-header {
  padding: 0 20px 16px 20px;
  border-bottom: 1px solid var(--bg-raised);
}

.bottom-sheet-title {
  font-size: var(--mobile-text-xl);
  font-weight: 600;
  color: var(--text-primary);
}

.bottom-sheet-content {
  padding: 16px 20px;
}

.bottom-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity 0.3s;
}

.bottom-sheet-backdrop.open {
  opacity: 1;
}
```

**Action Sheet (iOS-style):**

```css
.action-sheet {
  padding: 0 8px 8px 8px;
}

.action-sheet-group {
  background: var(--bg-raised);
  border-radius: 14px;
  margin-bottom: 8px;
  overflow: hidden;
}

.action-sheet-item {
  padding: 16px;
  text-align: center;
  font-size: var(--mobile-text-lg);
  border-bottom: 1px solid var(--bg-floating);
}

.action-sheet-item:last-child {
  border-bottom: none;
}

.action-sheet-item.destructive {
  color: var(--status-error);
}

.action-sheet-cancel {
  background: var(--bg-raised);
  border-radius: 14px;
  padding: 16px;
  text-align: center;
  font-size: var(--mobile-text-lg);
  font-weight: 600;
  color: var(--accent-primary);
}
```

### 6.4 Swipe Actions

```css
.swipeable {
  position: relative;
  overflow: hidden;
}

.swipeable-content {
  position: relative;
  z-index: 2;
  background: var(--bg-surface);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.swipeable-actions {
  position: absolute;
  inset: 0;
  display: flex;
  z-index: 1;
}

.swipeable-actions-left {
  justify-content: flex-start;
}

.swipeable-actions-right {
  justify-content: flex-end;
}

.swipeable-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  flex-direction: column;
  gap: 4px;
}

.swipeable-action.complete {
  background: var(--status-success);
}

.swipeable-action.assign {
  background: var(--accent-primary);
}

.swipeable-action.delete {
  background: var(--status-error);
}

.swipeable-action-icon {
  font-size: 24px;
  color: white;
}

.swipeable-action-text {
  font-size: 11px;
  color: white;
  font-weight: 600;
}
```

### 6.5 Accordions

```css
.accordion {
  margin: 0 16px 12px 16px;
  background: var(--bg-surface);
  border-radius: 16px;
  overflow: hidden;
}

.accordion-header {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  user-select: none;
}

.accordion-header:active {
  background: var(--bg-raised);
}

.accordion-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  background: var(--bg-raised);
  font-size: 16px;
}

.accordion-title {
  flex: 1;
  font-size: var(--mobile-text-base);
  font-weight: 600;
  color: var(--text-primary);
}

.accordion-count {
  background: var(--bg-raised);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: var(--mobile-text-sm);
  font-weight: 600;
  color: var(--text-secondary);
  margin-right: 12px;
}

.accordion-chevron {
  transition: transform 0.2s;
  color: var(--text-muted);
}

.accordion.open .accordion-chevron {
  transform: rotate(180deg);
}

.accordion-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.accordion.open .accordion-content {
  max-height: 1000px;
}

.accordion-body {
  padding: 0 16px 16px 16px;
}
```

### 6.6 Search & Filter

```css
.search-bar {
  margin: 8px 16px 16px 16px;
  position: relative;
}

.search-input {
  width: 100%;
  height: 44px;
  background: var(--bg-raised);
  border: 1px solid var(--bg-floating);
  border-radius: 12px;
  padding: 0 44px 0 40px;
  font-size: var(--mobile-text-base);
  color: var(--text-primary);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent-primary);
  background: var(--bg-surface);
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-clear {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--bg-floating);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--text-secondary);
}

.filter-chips {
  display: flex;
  gap: 8px;
  padding: 0 16px 16px 16px;
  overflow-x: auto;
  scrollbar-width: none;
}

.filter-chip {
  flex-shrink: 0;
  padding: 8px 14px;
  background: var(--bg-raised);
  border-radius: 20px;
  font-size: var(--mobile-text-sm);
  color: var(--text-secondary);
  white-space: nowrap;
}

.filter-chip.active {
  background: var(--accent-primary);
  color: white;
}
```

---

## 7. Accessibility Considerations for Mobile

### 7.1 Touch Targets

```css
/* Minimum touch target sizes */
--touch-target-min: 44px;  /* iOS HIG */
--touch-target-recommended: 48px;  /* Material Design */

/* Apply to all interactive elements */
button, .button,
a, .link,
[role="button"],
input, select, textarea,
.tab-item,
.list-item,
.card[clickable] {
  min-height: 44px;
  min-width: 44px;
}

/* Larger targets for primary actions */
.fab, .primary-action {
  min-height: 56px;
  min-width: 56px;
}
```

### 7.2 Screen Reader Support

```html
<!-- Semantic structure -->
<nav aria-label="Main navigation">
  <ul role="tablist">
    <li role="none">
      <button role="tab" aria-selected="true" aria-label="Home">
        🏛️ Home
      </button>
    </li>
  </ul>
</nav>

<!-- Task card with full context -->
<article aria-labelledby="task-title-1">
  <h3 id="task-title-1">Design Mobile UI</h3>
  <p>Assigned to <span aria-label="Aphrodite">🌸</span></p>
  <p>Priority: High</p>
  <p>Created 2 hours ago</p>
  <span aria-label="Swipe right to complete, swipe left to assign"></span>
</article>

<!-- Agent status -->
<div role="status" aria-live="polite" aria-atomic="true">
  Zeus is now online
</div>
```

### 7.3 Color & Contrast

```css
/* Maintain WCAG AA compliance even on mobile */
--contrast-minimum: 4.5;  /* Normal text */
--contrast-large: 3;      /* Large text (18px+) */

/* Text colors validated against backgrounds */
--text-primary-on-dark: #e6edf3;  /* 15.3:1 on #0a0a0f */
--text-secondary-on-dark: #8b949e; /* 7.5:1 on #0a0a0f */

/* Agent colors with sufficient contrast */
--agent-zeus: #8b5cf6;      /* 4.6:1 on dark */
--agent-aphrodite: #ec4899; /* 5.2:1 on dark */
--agent-athena: #f59e0b;    /* 8.1:1 on dark */

/* Status indicators - don't rely on color alone */
.task-complete::before {
  content: '✓';
  margin-right: 4px;
}

.agent-online::before {
  content: '●';
  margin-right: 4px;
}
```

### 7.4 Motion & Animation

```css
/* Respect reduced motion preferences */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Essential motion for UX (reduced but present) */
@media (prefers-reduced-motion: reduce) {
  .swipeable-content {
    transition-duration: 0.1s;
  }
  
  .bottom-sheet {
    transition-duration: 0.1s;
  }
}

/* Haptic feedback for supported devices */
@media (hover: none) and (pointer: coarse) {
  .button:active,
  .card:active {
    /* Triggers device haptic if available */
    -webkit-tap-highlight-color: transparent;
  }
}
```

### 7.5 Dynamic Type Support (iOS)

```css
/* Support iOS Dynamic Type */
html {
  -webkit-text-size-adjust: 100%;
}

body {
  font: -apple-system-body;
}

/* Scale with accessibility settings */
@supports (font: -apple-system-body) {
  :root {
    --mobile-text-base: 1rem; /* Will scale with settings */
  }
}

/* Ensure layouts don't break */
.card-title {
  font-size: var(--mobile-text-xl);
  line-height: 1.3;
  /* Allow wrapping for larger text */
  overflow-wrap: break-word;
}
```

### 7.6 Keyboard Navigation

```css
/* Visible focus indicators */
:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}

/* Don't show focus on touch */
@media (hover: none) and (pointer: coarse) {
  :focus {
    outline: none;
  }
}

/* Skip link for screen readers */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--accent-primary);
  color: white;
  padding: 8px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

### 7.7 Voice Control Support

```html
<!-- Labels for voice control -->
<button aria-label="Create new task" data-voice-label="new task, add task">
  <span aria-hidden="true">+</span>
</button>

<!-- Content descriptions -->
<div role="img" aria-label="Aphrodite avatar, online, 80% load">
  🌸
</div>

<!-- Alternative interaction methods -->
<div role="listitem" 
     aria-label="Task: Design Mobile UI"
     data-swipe-left-label="Assign task"
     data-swipe-right-label="Complete task"
     data-long-press-label="More options">
  <!-- Content -->
</div>
```

---

## 8. Dark Mode Implementation

### 8.1 Color Tokens (Same as Desktop)

```css
:root {
  /* Core Backgrounds */
  --bg-void: #0a0a0f;
  --bg-depth: #0d1117;
  --bg-surface: #161b22;
  --bg-raised: #21262d;
  --bg-floating: #30363d;

  /* Text Colors */
  --text-primary: #e6edf3;
  --text-secondary: #8b949e;
  --text-muted: #6e7681;
  --text-placeholder: #484f58;

  /* Accent */
  --accent-primary: #6366f1;
  --accent-primary-hover: #818cf8;
  --accent-primary-active: #4f46e5;

  /* Status */
  --status-success: #22c55e;
  --status-warning: #f59e0b;
  --status-error: #ef4444;
  --status-info: #3b82f6;
}

/* System preference detection */
@media (prefers-color-scheme: light) {
  :root {
    --bg-void: #fafafa;
    --bg-depth: #ffffff;
    --bg-surface: #f4f4f5;
    --bg-raised: #e4e4e7;
    --bg-floating: #d4d4d8;

    --text-primary: #18181b;
    --text-secondary: #71717a;
    --text-muted: #a1a1aa;
    --text-placeholder: #c4c4c7;
  }
}
```

### 8.2 OLED Optimizations

```css
/* Pure black for OLED screens */
@media (prefers-color-scheme: dark) and (dynamic-range: high) {
  :root {
    --bg-void: #000000;
    --bg-depth: #050505;
  }
}

/* Prevent burn-in with subtle variation */
.card {
  /* Subtle gradient prevents pixel uniformity */
  background: linear-gradient(
    180deg,
    var(--bg-surface) 0%,
    rgba(22, 27, 34, 0.98) 100%
  );
}
```

---

## 9. Performance Guidelines

### 9.1 Touch Response

```css
/* GPU acceleration for smooth scrolling */
.scroll-container {
  -webkit-overflow-scrolling: touch;
  transform: translateZ(0);
}

/* Immediate tap feedback */
.tappable {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.tappable:active {
  opacity: 0.7;
  transition: opacity 0.1s;
}

/* Prevent text selection on UI elements */
.no-select {
  user-select: none;
  -webkit-user-select: none;
}
```

### 9.2 Animation Performance

```css
/* Use transform and opacity only */
.animate {
  will-change: transform, opacity;
  transform: translateZ(0);
}

/* Remove will-change after animation */
.animate-complete {
  will-change: auto;
}

/* 60fps target */
@keyframes slideIn {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
```

---

## 10. Implementation Checklist

### Phase 1: Navigation & Layout
- [ ] Implement bottom tab bar with 5 primary tabs
- [ ] Add overflow menu for secondary screens
- [ ] Create responsive header component
- [ ] Implement FAB with contextual actions
- [ ] Add safe area insets for notched devices

### Phase 2: Screen Adaptations
- [ ] Dashboard: Convert grid to vertical stack
- [ ] Taskboard: Implement accordion or swipe columns
- [ ] Content Pipeline: Create accordion stages
- [ ] Memory: Build search-first layout
- [ ] Calendar: Implement agenda-first view
- [ ] Agents: Create scrollable card list

### Phase 3: Interactions
- [ ] Implement swipe actions on task cards
- [ ] Add pull-to-refresh on all lists
- [ ] Create bottom sheet component
- [ ] Add haptic feedback for actions
- [ ] Implement long-press context menus

### Phase 4: Polish
- [ ] Test all touch targets (min 44px)
- [ ] Verify color contrast ratios
- [ ] Add screen reader labels
- [ ] Test with VoiceOver/TalkBack
- [ ] Optimize animations for 60fps
- [ ] Test on various screen sizes

---

*Crafted with divine precision by Aphrodite 🌸*

*Version 1.0.0 | Mobile-First | Touch-Optimized | Accessible*