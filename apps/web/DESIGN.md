# Digital Pantheon - Design System

## Brand Identity

### Logo Concept
The Divine Pantheon symbol combines:
- **Laurel Wreath** - Victory, achievement, divine status
- **Greek Column** - Foundation, strength, classical heritage
- **Lightning Bolt** - Zeus, power, divine energy
- **Owl Silhouette** - Athena, wisdom, knowledge

### Brand Mark
```
    ⚡
   /\\
  /  \\  🏛️
 /____\\
   ||
  ~  ~  (Laurel branches)
```

---

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| **Olympian Gold** | `#D4AF37` | Primary accent, headings, highlights |
| **Divine Gold Light** | `#F4D03F` | Hover states, glows |
| **Divine Gold Dark** | `#B8860B` | Shadows, depth |

### Secondary Colors
| Name | Hex | Usage |
|------|-----|-------|
| **Marble White** | `#F8F6F0` | Light backgrounds, text on dark |
| **Aegean Blue** | `#1E3A5F` | Secondary accent, links |
| **Mediterranean Teal** | `#2E8B8B` | Tertiary accent |
| **Olive Green** | `#556B2F` | Success states, nature theme |

### Neutral Colors
| Name | Hex | Usage |
|------|-----|-------|
| **Obsidian** | `#0D0D12` | Primary background |
| **Charcoal** | `#1A1A24` | Card backgrounds |
| **Slate** | `#2A2A3A` | Elevated surfaces |
| **Stone** | `#4A4A5A` | Borders, dividers |
| **Ash** | `#8A8A9A` | Secondary text |

### Semantic Colors
| Name | Hex | Usage |
|------|-----|-------|
| **Zeus Lightning** | `#FFD700` | Active, primary |
| **Hades Ember** | `#DC143C` | Error, danger |
| **Poseidon Wave** | `#1E90FF` | Info, water |
| **Demeter Harvest** | `#228B22` | Success, growth |
| **Athena Wisdom** | `#9370DB` | Purple accent |

---

## Typography

### Font Families
```css
/* Headings - Classical Serif */
--font-heading: 'Cinzel', 'Trajan Pro', 'Georgia', serif;

/* Body - Clean Sans-Serif */
--font-body: 'Inter', 'Segoe UI', system-ui, sans-serif;

/* Monospace - Code */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### Type Scale
| Level | Size | Weight | Font | Usage |
|-------|------|--------|------|-------|
| H1 | 3rem (48px) | 700 | Cinzel | Page titles |
| H2 | 2.25rem (36px) | 600 | Cinzel | Section headers |
| H3 | 1.5rem (24px) | 600 | Cinzel | Card titles |
| H4 | 1.25rem (20px) | 500 | Cinzel | Subsection |
| Body | 1rem (16px) | 400 | Inter | Paragraphs |
| Small | 0.875rem (14px) | 400 | Inter | Captions |
| Tiny | 0.75rem (12px) | 400 | Inter | Labels |

---

## Visual Elements

### Greek Column Motif
```css
/* Column-style sidebar */
.column-sidebar {
  border-right: 3px solid var(--color-gold);
  background: linear-gradient(
    90deg,
    var(--color-charcoal) 0%,
    var(--color-slate) 50%,
    var(--color-charcoal) 100%
  );
}

/* Fluted column effect */
.column-flute {
  background: repeating-linear-gradient(
    90deg,
    transparent,
    transparent 8px,
    rgba(212, 175, 55, 0.05) 8px,
    rgba(212, 175, 55, 0.05) 16px
  );
}
```

### Laurel Wreath Decorations
- Top borders on cards
- Circular frames for avatars
- Navigation active states
- Achievement badges

### Meander Pattern (Greek Key)
```css
.meander-border {
  background-image: url("data:image/svg+xml,...");
  height: 8px;
  background-repeat: repeat-x;
}
```

### Marble Texture
```css
.marble-bg {
  background: 
    linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%),
    linear-gradient(225deg, rgba(255,255,255,0.03) 0%, transparent 50%),
    var(--color-charcoal);
}
```

---

## Animations & Effects

### Divine Glow
```css
.divine-glow {
  box-shadow: 
    0 0 20px rgba(212, 175, 55, 0.3),
    0 0 40px rgba(212, 175, 55, 0.1),
    0 0 60px rgba(212, 175, 55, 0.05);
}

.gold-shimmer {
  background: linear-gradient(
    90deg,
    var(--color-gold) 0%,
    #FFF8DC 50%,
    var(--color-gold) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 3s infinite;
}
```

### Lightning Animation (for Zeus/active states)
```css
@keyframes lightning {
  0%, 100% { opacity: 1; filter: brightness(1); }
  50% { opacity: 0.8; filter: brightness(1.3); }
}

.lightning-pulse {
  animation: lightning 2s ease-in-out infinite;
}
```

### Floating Animation (divine hover)
```css
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.divine-float:hover {
  animation: float 3s ease-in-out infinite;
}
```

---

## Components

### Buttons

**Primary (Gold)**
- Background: Olympian Gold (#D4AF37)
- Text: Obsidian (#0D0D12)
- Border-radius: 8px
- Padding: 12px 24px
- Hover: Divine Gold Light (#F4D03F) + glow

**Secondary (Outline)**
- Background: transparent
- Border: 2px solid Olympian Gold
- Text: Olympian Gold
- Hover: Background rgba(212, 175, 55, 0.1)

**Ghost**
- Background: transparent
- Text: Ash (#8A8A9A)
- Hover: Text Olympian Gold

### Cards

**Agent Card**
- Background: Charcoal (#1A1A24)
- Border: 1px solid Stone (#4A4A5A)
- Border-top: 3px solid Olympian Gold (active) or transparent
- Border-radius: 12px
- Box-shadow: 0 4px 20px rgba(0,0,0,0.3)
- Hover: Border-color Olympian Gold + divine-glow

**Task Card**
- Background: Slate (#2A2A3A)
- Border-left: 4px solid priority-color
- Border-radius: 8px
- Hover: Background lighten 5%

### Navigation

**Sidebar**
- Background: Charcoal with column-flute pattern
- Border-right: 3px solid Olympian Gold
- Active item: Gold left border, divine glow

**Nav Items**
- Inactive: Ash text
- Hover: White text + subtle gold glow
- Active: Gold text + left border accent

---

## Iconography

### Agent Symbols
| Agent | Symbol | Color |
|-------|--------|-------|
| Zeus | ⚡ Lightning | Gold |
| Athena | 🛡️ Shield/Owl | Silver |
| Hephaestus | 🔨 Hammer/Anvil | Bronze |
| Aphrodite | 🎨 Palette/Rose | Rose Gold |
| Hermes | 📡 Caduceus | Teal |
| Thoth | 📚 Scroll | Papyrus |
| Kronos | ⏳ Hourglass | Obsidian |

### Status Indicators
- Working: Pulsing gold dot
- Standby: Steady amber dot
- Offline: Gray dot
- Error: Pulsing red dot

---

## Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight gaps |
| sm | 8px | Icon gaps |
| md | 16px | Standard padding |
| lg | 24px | Section gaps |
| xl | 32px | Major sections |
| 2xl | 48px | Page sections |
| 3xl | 64px | Hero spacing |

---

## Responsive Breakpoints

| Breakpoint | Width | Adjustments |
|------------|-------|-------------|
| Mobile | < 640px | Single column, stacked nav |
| Tablet | 640-1024px | 2-column grids |
| Desktop | > 1024px | Full layout, all columns |

---

## Accessibility

### Contrast Requirements
- Gold text on dark: 7:1 ratio ✓
- White text on charcoal: 15:1 ratio ✓
- Body text minimum: 16px

### Motion Preferences
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Implementation Notes

### Tailwind Extensions
```javascript
// tailwind.config.ts
extend: {
  colors: {
    'pantheon': {
      'gold': '#D4AF37',
      'gold-light': '#F4D03F',
      'gold-dark': '#B8860B',
      'obsidian': '#0D0D12',
      'charcoal': '#1A1A24',
      'slate': '#2A2A3A',
      'stone': '#4A4A5A',
      'ash': '#8A8A9A',
      'marble': '#F8F6F0',
      'aegean': '#1E3A5F',
    }
  },
  fontFamily: {
    'heading': ['Cinzel', 'Georgia', 'serif'],
    'body': ['Inter', 'system-ui', 'sans-serif'],
  }
}
```

### Google Fonts Import
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

*"Beauty is the harmony of function and form." — Digital Pantheon Design Philosophy*
