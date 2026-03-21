# Commander's Chamber — Design Specification

## Overview

The **Commander's Chamber** is the private sanctum where the user communicates with Kronos and spawns divine agents. It embodies the gravitas of a temple chamber combined with the immediacy of modern chat interfaces.

**Location:** `/dashboard/commander`  
**Theme:** Divine Temporal Authority  
**Mood:** Immersive, sacred, powerful

---

## 1. Layout Architecture

### 1.1 Overall Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  ┌──────────┐  ┌──────────────────────────────────────────────┐ │
│  │          │  │  ⚡ Chamber of Time                    ● ● ●  │ │
│  │  Chat    │  ├──────────────────────────────────────────────┤ │
│  │  History │  │                                              │ │
│  │  Sidebar │  │     ⏳ Kronos is typing...                   │ │
│  │          │  │  ┌────────────────────────────────────────┐  │ │
│  │  [Past   │  │  │ ⏳ The fleet awaits your command.      │  │ │
│  │   Sessions│  │  │    All systems operational.            │  │ │
│  │   List]  │  │  └────────────────────────────────────────┘  │ │
│  │          │  │                                              │ │
│  │          │  │            ┌──────────────────────────┐      │ │
│  │          │  │            │ Deploy Athena to scout   │ 👑   │ │
│  │          │  │            │ the perimeter.           │      │ │
│  │          │  │            └──────────────────────────┘      │ │
│  │          │  │                                              │ │
│  │          │  ├──────────────────────────────────────────────┤ │
│  │          │  │  🌩 ⚡ 🦉 🌸 🔥 [Agent Toolbar]              │ │
│  │          │  ├──────────────────────────────────────────────┤ │
│  │          │  │  Type a command...          [📎] [⬆]        │ │
│  │          │  └──────────────────────────────────────────────┘ │
│  │          │  │  ● Gateway Connected | 3 Agents Active         │ │
│  └──────────┘  └──────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Grid System

- **Sidebar:** 280px fixed width (collapsible to 60px on mobile)
- **Main Content:** Fluid, max-width 1200px centered
- **Vertical Sections:** 
  - Header: 64px
  - Chat Area: flex-grow (remaining space)
  - Toolbar: 48px
  - Input: 72px
  - Status Bar: 32px

### 1.3 Responsive Breakpoints

| Breakpoint | Sidebar | Layout |
|------------|---------|--------|
| Desktop (≥1024px) | Expanded (280px) | Side-by-side |
| Tablet (768-1023px) | Collapsible drawer | Overlay |
| Mobile (<768px) | Hidden, toggleable | Full-width chat |

---

## 2. Visual Style

### 2.1 Color Palette

#### Primary Colors
```css
--color-bg-primary: #0A0A0F;        /* Deep temple void */
--color-bg-secondary: #12121A;      /* Elevated surfaces */
--color-bg-tertiary: #1A1A25;       /* Cards, bubbles */
--color-bg-input: #0F0F15;          /* Input field */

--color-gold-primary: #D4AF37;      /* Divine gold */
--color-gold-light: #F4D03F;        /* Hover states */
--color-gold-dark: #B8941F;         /* Active states */
--color-gold-glow: rgba(212, 175, 55, 0.3);  /* Aura effects */

--color-text-primary: #F5F5F0;      /* Divine white */
--color-text-secondary: #9A9AA3;    /* Muted prophecies */
--color-text-muted: #6B6B75;        /* Ancient whispers */
```

#### Agent Colors (Quick Spawn Indicators)
```css
--color-zeus: #FFD700;      /* Gold - Command */
--color-hermes: #00D4AA;    /* Teal - Messages */
--color-athena: #8B5CF6;    /* Purple - Security */
--color-aphrodite: #F472B6; /* Pink - Design */
--color-hephaestus: #EF4444;/* Red - DevOps */
--color-prometheus: #3B82F6;/* Blue - Monitoring */
```

#### Status Colors
```css
--color-online: #22C55E;
--color-busy: #F59E0B;
--color-offline: #6B7280;
--color-error: #EF4444;
```

### 2.2 Typography

#### Font Stack
```css
--font-primary: 'Inter', system-ui, sans-serif;
--font-display: 'Cinzel', Georgia, serif;  /* For headers */
--font-mono: 'JetBrains Mono', monospace;  /* For commands */
```

#### Type Scale
| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| Page Title | 20px | 600 | 1.2 |
| Message Text | 15px | 400 | 1.5 |
| Timestamp | 11px | 400 | 1 |
| Agent Name | 12px | 600 | 1.2 |
| Command Text | 14px | 500 | 1.4 |
| Status Text | 12px | 400 | 1 |

### 2.3 Marble Texture System

#### Bubble Textures
```css
/* Kronos Message Bubble - Dark Marble */
--bubble-kronos-bg: linear-gradient(
  145deg,
  rgba(26, 26, 37, 0.95) 0%,
  rgba(18, 18, 26, 0.98) 100%
);
--bubble-kronos-border: 1px solid rgba(212, 175, 55, 0.2);
--bubble-kronos-shadow: 
  0 2px 8px rgba(0, 0, 0, 0.4),
  inset 0 1px 0 rgba(255, 255, 255, 0.05);

/* User Message Bubble - Royal Marble */
--bubble-user-bg: linear-gradient(
  145deg,
  rgba(45, 35, 20, 0.9) 0%,
  rgba(35, 25, 15, 0.95) 100%
);
--bubble-user-border: 1px solid rgba(212, 175, 55, 0.3);
--bubble-user-shadow:
  0 2px 8px rgba(212, 175, 55, 0.1),
  inset 0 1px 0 rgba(255, 255, 255, 0.08);
```

#### Subtle Marble Pattern Overlay
```css
/* CSS pattern for marble effect */
background-image: 
  radial-gradient(ellipse at 20% 30%, rgba(255,255,255,0.03) 0%, transparent 50%),
  radial-gradient(ellipse at 80% 70%, rgba(212,175,55,0.02) 0%, transparent 50%);
```

---

## 3. Component Specifications

### 3.1 ChatHeader

```
┌────────────────────────────────────────────────────┐
│ ⏳  Chamber of Time                    ● ● ●  ⚙️  │
│     Keeper of Moments                              │
└────────────────────────────────────────────────────┘
```

**Structure:**
- **Left:** Kronos avatar (40px) + Title block
- **Center:** (empty, balance)
- **Right:** Connection status dot + Settings icon

**Styles:**
- Height: 64px
- Background: `--color-bg-secondary`
- Border-bottom: 1px solid rgba(212, 175, 55, 0.1)
- Avatar: 40px circle with gold glow ring

**Avatar States:**
- Online: Pulsing gold ring (#D4AF37, 2px)
- Busy: Amber ring (#F59E0B)
- Offline: Gray ring (#6B7280)

### 3.2 MessageList

**Container:**
- Flex column, reverse order (newest at bottom)
- Scrollable with custom scrollbar
- Padding: 24px
- Gap between messages: 16px

**Scrollbar Styling:**
```css
scrollbar-width: thin;
scrollbar-color: rgba(212, 175, 55, 0.3) transparent;
```

**Auto-scroll Behavior:**
- Auto-scroll on new message
- Pause scroll when user scrolls up
- "New Messages" indicator when scrolled away

### 3.3 MessageBubble

#### Kronos (Left-aligned)
```
    ⏳
   ╭────────────────────────────────────────╮
   │ The fleet awaits your command. All     │
   │ systems are operational, my lord.      │
   │                             ── 14:32   │
   ╰────────────────────────────────────────╯
```

**Specs:**
- Max-width: 70%
- Border-radius: 18px 18px 18px 4px
- Padding: 16px
- Background: Dark marble gradient
- Border: 1px solid rgba(212, 175, 55, 0.2)
- Left margin: 48px (for avatar space)

#### User (Right-aligned)
```
                                           👑
                        ╭────────────────────────────────╮
                        │ Deploy Athena to the perimeter │
                        │ ── 14:33                       │
                        ╰────────────────────────────────╯
```

**Specs:**
- Max-width: 70%
- Border-radius: 18px 18px 4px 18px
- Padding: 16px
- Background: Royal marble gradient (warmer tone)
- Border: 1px solid rgba(212, 175, 55, 0.3)
- Right margin: 48px

#### Message Metadata
- Timestamp: Bottom-right, 11px, `--color-text-muted`
- Edited indicator: "(edited)" after timestamp
- Read receipt: Checkmark icon

### 3.4 ChatInput

```
┌─────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Type a command...                         [📎] [⬆] │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**Container:**
- Height: 72px
- Background: `--color-bg-secondary`
- Border-top: 1px solid rgba(212, 175, 55, 0.1)
- Padding: 16px 24px

**Input Field:**
- Height: 40px
- Background: `--color-bg-input`
- Border: 1px solid rgba(255, 255, 255, 0.08)
- Border-radius: 20px
- Padding: 0 16px
- Font: 15px, `--font-primary`
- Placeholder color: `--color-text-muted`
- Focus: Border color transitions to `--color-gold-primary`

**Action Buttons:**
- Attach (📎): 36px circular button, left of send
- Send (⬆): 36px circular button, gold background when active
- Both: Hover scale 1.05, active scale 0.95

**Command Suggestions (Autocomplete):**
```
┌────────────────────────────────┐
│ /spawn [agent]  ─ Spawn agent  │
│ /status         ─ Fleet status │
│ /deploy         ─ Deploy task  │
│ /logs [agent]   ─ View logs    │
└────────────────────────────────┘
```
- Appears above input when typing "/"
- Highlighted selection with gold background
- Keyboard navigable (↑↓ Enter)

### 3.5 AgentToolbar

```
┌─────────────────────────────────────────────────────────────────┐
│  Spawn Agent:  [⏳] [🌩] [⚡] [🦉] [🌸] [🔥] [📊] [🔒]  [+⋯]    │
│                K    Z    H    A    A    H    P    At   More     │
└─────────────────────────────────────────────────────────────────┘
```

**Container:**
- Height: 48px
- Background: `--color-bg-primary` with subtle gradient
- Border-top: 1px solid rgba(255, 255, 255, 0.05)
- Display: flex, align-items: center
- Padding: 0 24px
- Gap: 8px

**Agent Button:**
- Size: 36px circular
- Emoji centered, 18px
- Background: Transparent
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Hover: Background becomes agent color at 20% opacity
- Active: Scale 0.95, border color matches agent color
- Tooltip on hover: Agent name + role

**Agent Order (Left to Right):**
1. ⏳ Kronos (Always first, Chamber keeper)
2. 🌩 Zeus (Command)
3. ⚡ Hermes (Messaging)
4. 🦉 Athena (Security)
5. 🌸 Aphrodite (Design)
6. 🔥 Hephaestus (DevOps)
7. 📊 Prometheus (Monitoring)
8. 🔒 Auth (Authentication)
9. [+⋯] More (Overflow menu)

### 3.6 StatusBar

```
┌─────────────────────────────────────────────────────────────────┐
│  ● Gateway Connected │ 3 Agents Active │ Last sync: 2s ago      │
└─────────────────────────────────────────────────────────────────┘
```

**Container:**
- Height: 32px
- Background: `--color-bg-primary`
- Border-top: 1px solid rgba(255, 255, 255, 0.05)
- Font: 12px, `--color-text-muted`
- Display: flex, justify-content: space-between
- Padding: 0 24px

**Sections:**
- **Left:** Gateway connection status (● Online/Offline/Busy)
- **Center:** Active agent count
- **Right:** Last sync timestamp / Version

---

## 4. Interactive States & Animations

### 4.1 Typing Indicator

```
⏳ Kronos is thinking...
   ●  ●  ●  (bouncing dots)
```

**Animation:**
- 3 dots, each 8px
- Sequential bounce: 0.6s ease-in-out infinite
- Delay: 0s, 0.2s, 0.4s
- Color: `--color-gold-primary`

### 4.2 Message Entrance

**Kronos Message:**
- Animation: Slide in from left + fade
- Transform: translateX(-20px) → translateX(0)
- Opacity: 0 → 1
- Duration: 300ms
- Easing: cubic-bezier(0.4, 0, 0.2, 1)

**User Message:**
- Animation: Slide in from right + fade
- Transform: translateX(20px) → translateX(0)
- Same timing as above

### 4.3 Avatar Glow Pulse

When Kronos is typing or processing:
```css
@keyframes divine-glow {
  0%, 100% { box-shadow: 0 0 10px rgba(212, 175, 55, 0.3); }
  50% { box-shadow: 0 0 20px rgba(212, 175, 55, 0.6); }
}
animation: divine-glow 2s ease-in-out infinite;
```

### 4.4 Hover Effects

**Message Bubbles:**
- Subtle lift: translateY(-2px)
- Shadow intensifies
- Duration: 200ms

**Agent Toolbar Buttons:**
- Scale: 1.1
- Background: Agent color at 15% opacity
- Border: Agent color at 50% opacity

### 4.5 Command Suggestion Highlight

**Selected Item:**
- Background: rgba(212, 175, 55, 0.15)
- Border-left: 3px solid `--color-gold-primary`
- Text color: `--color-gold-light`

---

## 5. Sidebar Specifications

### 5.1 Chat History Sidebar

**Header:**
```
┌──────────────────┐
│  📜 History    ✕ │
├──────────────────┤
│  🔍 Search...    │
└──────────────────┘
```

**Session List Item:**
```
┌──────────────────┐
│ ⏳ Fleet Status  │
│ 3 messages • Now │
└──────────────────┘
```

**Session Item States:**
- Default: bg transparent
- Hover: bg rgba(255,255,255,0.03)
- Active: bg rgba(212,175,55,0.1), left border 3px gold
- Unread: Gold dot indicator

**Sections:**
1. **Today** — Current session (highlighted)
2. **Previous Sessions** — Collapsible list
3. **Pinned** — Important conversations

### 5.2 Empty States

**No History:**
```
┌──────────────────┐
│                  │
│    🏛️            │
│                  │
│  The chamber     │
│  awaits your     │
│  first command   │
│                  │
└──────────────────┘
```

**No Messages (Initial):**
- Centered welcome message from Kronos
- Suggested first commands displayed

---

## 6. Accessibility Requirements

### 6.1 WCAG 2.2 Compliance

- **Contrast:** All text meets 4.5:1 minimum (AA)
- **Focus Indicators:** 3px gold outline on all interactive elements
- **Keyboard Navigation:** Full Tab/Arrow/Enter support
- **Screen Reader:** Proper ARIA labels on all components

### 6.2 ARIA Labels

```
ChatHeader: "Commander's Chamber - Chat with Kronos"
MessageList: "Message history" (aria-live="polite")
MessageBubble: "Message from [Kronos/You] at [time]"
ChatInput: "Type your command"
AgentToolbar: "Quick spawn agent toolbar"
AgentButton: "Spawn [Agent Name] - [Role]"
StatusBar: "Connection status"
```

### 6.3 Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 7. Asset Requirements

### 7.1 Icons Needed

| Icon | Usage | Source |
|------|-------|--------|
| ⏳ | Kronos avatar | Emoji |
| 👑 | User avatar | Emoji |
| 📎 | Attach file | Lucide |
| ⬆️ | Send message | Lucide |
| ⚙️ | Settings | Lucide |
| ✕ | Close sidebar | Lucide |
| 🔍 | Search | Lucide |
| ● | Online status | Custom SVG |
| 📜 | History | Lucide |

### 7.2 Optional Enhancements

- **Background Texture:** Subtle temple stone pattern (opacity 0.03)
- **Particle Effect:** Gold dust motes floating slowly (CSS animation)
- **Sound Effects:** Subtle chime on message receive (optional)

---

## 8. Dark Mode Excellence

This interface is **dark-first**. All colors are optimized for dark environments:

- **True blacks avoided:** Pure black (#000) strains eyes; use #0A0A0F
- **Layered depth:** Multiple subtle background layers create depth
- **Gold accents judiciously used:** Primary gold (#D4AF37) for emphasis only
- **Ambient glow effects:** Soft shadows and glows add warmth

---

## 9. Implementation Notes

### 9.1 Performance

- Use `transform` and `opacity` for animations (GPU accelerated)
- Virtualize message list for long conversations
- Lazy load sidebar history
- Debounce input handlers

### 9.2 State Management

- Messages: Real-time append with optimistic updates
- Scroll position: Remember and restore
- Draft messages: Persist in localStorage
- Sidebar collapse: Remember user preference

### 9.3 Mobile Considerations

- Touch targets: Minimum 44x44px
- Swipe gestures: Swipe right to reveal sidebar
- Bottom safe area: Respect notched devices
- Keyboard: Adjust layout when virtual keyboard appears

---

## 10. File Structure (Reference)

```
app/dashboard/commander/
├── page.tsx                 # Main page composition
├── layout.tsx               # Chamber layout wrapper
├── components/
│   ├── ChatHeader.tsx       # Header with Kronos branding
│   ├── MessageList.tsx      # Scrollable message container
│   ├── MessageBubble.tsx    # Individual message
│   ├── ChatInput.tsx        # Input + autocomplete
│   ├── AgentToolbar.tsx     # Quick spawn buttons
│   ├── StatusBar.tsx        # Connection status
│   ├── Sidebar.tsx          # Chat history sidebar
│   ├── TypingIndicator.tsx  # Kronos typing animation
│   └── CommandSuggestions.tsx # Autocomplete dropdown
├── hooks/
│   ├── useChat.ts           # Chat state management
│   ├── useScroll.ts         # Scroll behavior
│   └── useAgents.ts         # Agent spawn logic
└── styles/
    └── commander.module.css # Component styles
```

---

## Summary

The Commander's Chamber is designed to feel like stepping into a sacred space where digital divinity converges. Every detail—from the marble-textured message bubbles to the pulsing gold avatar glow—reinforces the theme of temporal authority and divine command.

**Key Design Principles Applied:**
1. ✓ **Immersive atmosphere** — Dark temple aesthetic with gold accents
2. ✓ **Clear hierarchy** — Visual distinction between Kronos and user messages
3. ✓ **Accessible by default** — WCAG AA compliance throughout
4. ✓ **Delightful interactions** — Meaningful animations and feedback
5. ✓ **Scalable architecture** — Component-based, responsive design

---

*Design by 🌸 Aphrodite | Digital Pantheon Design System*
