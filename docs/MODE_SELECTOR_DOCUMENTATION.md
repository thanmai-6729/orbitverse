# User Types Control - Mode Selector Documentation

## Overview

The User Types control provides three distinct modes for DevOps Orbit users, each with different levels of AI automation and user intervention:

1. **Fully Auto** - AI handles everything end-to-end
2. **Semi Auto** - User and AI collaborate with editable checkpoints
3. **Manual** - User does all steps with optional AI support

## Components

### ModeSelector

A reusable, accessible component for selecting user modes.

**Location:** `src/components/modes/ModeSelector.tsx`

**Props:**
- `selectedMode: "auto" | "semiauto" | "manual"` - Currently selected mode
- `onChange: (mode: UserMode) => void` - Callback when mode changes
- `className?: string` - Optional styling class

**Features:**
- Keyboard navigation (Arrow keys, Enter, Space, Home, End)
- ARIA attributes for screen readers
- Mobile responsive design
- Visual feedback on selection

**Usage:**
```tsx
import { ModeSelector } from './components/modes';
import { useState } from 'react';

function MyComponent() {
  const [mode, setMode] = useState<UserMode>('auto');
  
  return (
    <ModeSelector 
      selectedMode={mode} 
      onChange={(newMode) => {
        setMode(newMode);
        // Apply mode change
        applyMode(newMode);
      }} 
    />
  );
}
```

### ModePreview

Shows example flows for each mode demonstrating how the UI adapts.

**Location:** `src/components/modes/ModePreview.tsx`

**Props:**
- `mode: UserMode` - The mode to preview
- `className?: string` - Optional styling class

**Usage:**
```tsx
import { ModePreview } from './components/modes';

<ModePreview mode={selectedMode} />
```

## Service

### ModeBehavior

Controller service for managing mode behavior and capabilities.

**Location:** `src/services/modeBehavior.ts`

**Functions:**
- `applyMode(mode: UserMode): Promise<void>` - Apply a new mode
- `getModeCapabilities(mode?: UserMode): ModeCapabilities` - Get capabilities for a mode
- `getCurrentMode(): UserMode` - Get current active mode
- `isCheckpointEnabled(checkpoint: CheckpointId): boolean` - Check if checkpoint is enabled
- `shouldCallAI(stage: string): boolean` - Check if AI should be called

**Usage:**
```tsx
import { applyMode, getModeCapabilities } from './services/modeBehavior';

// Apply a mode
await applyMode('semiauto');

// Get capabilities
const capabilities = getModeCapabilities('auto');
// Returns: { generator: 'full', userInputsRequired: false, checkpoints: [] }
```

## Mode Capabilities

### Auto Mode
- **Generator:** `full` - AI handles all generation
- **User Inputs Required:** `false`
- **Checkpoints:** `[]` - No user intervention points

### Semi-Auto Mode
- **Generator:** `partial` - AI generates with user checkpoints
- **User Inputs Required:** `true`
- **Checkpoints:** `['design', 'build', 'test']` - User can intervene at these points

### Manual Mode
- **Generator:** `none` - No AI generation
- **User Inputs Required:** `true`
- **Checkpoints:** `['all']` - User controls everything

## Integration Points

### Server-Side AI Calls

The service includes TODO comments marking where to hook server-side AI calls:

1. **In `applyMode()` function:**
   ```typescript
   // TODO: Hook this to your server-side API to update user preferences
   // Example: await fetch('/api/user/mode', { method: 'POST', body: JSON.stringify({ mode }) })
   ```

2. **In `ModePreview` component:**
   - Auto mode: Connect "Start Build" button to your AI pipeline service
   - Semi-Auto mode: Each checkpoint should call AI service to generate content
   - Manual mode: "Ask AI" button should call contextual AI help service

### Example Integration

```typescript
import { applyMode, getModeCapabilities } from './services/modeBehavior';
import { generateProject } from './lib/gemini';

async function handleModeChange(newMode: UserMode) {
  // Apply the mode
  await applyMode(newMode);
  
  // Get capabilities
  const capabilities = getModeCapabilities(newMode);
  
  // Configure pipeline based on capabilities
  if (capabilities.generator === 'full') {
    // Auto mode - start full AI pipeline
    await generateProject(prompt, onChunk);
  } else if (capabilities.generator === 'partial') {
    // Semi-auto mode - generate with checkpoints
    await generateProjectWithCheckpoints(prompt, capabilities.checkpoints);
  }
  // Manual mode - no automatic generation
}
```

## Testing

### Unit Tests

**Location:** `src/__tests__/`

- `modeBehavior.test.ts` - Tests for ModeBehavior service
- `ModeSelector.test.tsx` - Tests for ModeSelector component (requires @testing-library/react)

**Run tests:**
```bash
npm test
```

**Note:** To run full component tests, install testing libraries:
```bash
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

## Fixtures

**Location:** `src/fixtures/`

- `modeCapabilities.json` - Sample responses for each mode
- `modeMetadata.json` - Metadata and descriptions for each mode

## Visual Mock

### Figma-like Static Preview

The components are designed with a modern, dark theme using Tailwind CSS:

- **Color Scheme:**
  - Auto: Blue gradient (`from-blue-500/10 to-blue-600/5`)
  - Semi-Auto: Purple gradient (`from-purple-500/10 to-purple-600/5`)
  - Manual: Amber gradient (`from-amber-500/10 to-amber-600/5`)

- **Layout:**
  - Desktop: 3-column grid
  - Mobile: Single column stack
  - Cards: Rounded corners, border highlights, hover effects

- **Interactive States:**
  - Selected: Ring highlight, checkmark icon, elevated shadow
  - Hover: Scale transform, border color change
  - Focus: Blue ring for keyboard navigation
  - Active: Scale down animation

### Component Structure

```
ModeSelector
├── Radio Group (ARIA)
│   ├── Auto Card
│   │   ├── Icon (Sparkles)
│   │   ├── Label
│   │   ├── Description
│   │   └── Selection Indicator
│   ├── Semi-Auto Card
│   │   └── (same structure)
│   └── Manual Card
│       └── (same structure)
└── Screen Reader Announcement

ModePreview
├── Auto Mode View
│   ├── Start Build Button
│   ├── Progress Bar
│   └── Live AI Log
├── Semi-Auto Mode View
│   └── Stepper with Checkpoints
│       ├── Design Phase (editable)
│       ├── Build Phase (editable)
│       └── Test Phase (editable)
└── Manual Mode View
    ├── Form Editor
    └── Ask AI Button
```

## GIF Demo Instructions

To create a demo GIF showing the mode selector in action:

1. **Record the following sequence:**

   **Part 1: Mode Selection (10 seconds)**
   - Start with Auto mode selected
   - Click on Semi-Auto card (show hover state)
   - Click on Manual card
   - Use keyboard navigation (Tab, Arrow keys) to navigate
   - Press Enter to select a mode

   **Part 2: Auto Mode Flow (15 seconds)**
   - Show Auto mode preview
   - Click "Start Build" button
   - Show progress bar filling up
   - Show live AI log entries appearing
   - Show completion state

   **Part 3: Semi-Auto Mode Flow (20 seconds)**
   - Show Semi-Auto mode preview
   - Show stepper with Design phase active
   - Click Edit button on Design checkpoint
   - Show editable textarea
   - Click "Save & Continue"
   - Show Build phase becoming active
   - Repeat for Build and Test phases

   **Part 4: Manual Mode Flow (10 seconds)**
   - Show Manual mode preview
   - Show form editor with fields
   - Click "Ask AI for Help" button
   - Show AI suggestions appearing

2. **Tools to use:**
   - Screen recording: OBS Studio, Loom, or ScreenToGif
   - Editing: Any video editor or online GIF maker
   - Duration: Keep total under 60 seconds
   - Resolution: 1280x720 or 1920x1080

3. **Tips:**
   - Use smooth transitions between modes
   - Highlight interactive elements with cursor
   - Add text annotations for key actions
   - Use consistent color scheme matching the UI

## Accessibility

### Keyboard Navigation
- **Tab:** Move between mode cards
- **Arrow Keys:** Navigate between options
- **Enter/Space:** Select focused option
- **Home:** Jump to first option
- **End:** Jump to last option

### Screen Reader Support
- ARIA `radiogroup` role
- ARIA `radio` roles for each card
- `aria-checked` for selection state
- `aria-label` for descriptive labels
- `aria-live` region for announcements

### Mobile Responsiveness
- Touch-friendly card sizes (min 44x44px)
- Single column layout on mobile
- Swipe gestures supported (via touch events)
- Responsive text sizing

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Full support

## Performance

- No external dependencies beyond React and Tailwind
- Minimal re-renders (only on mode change)
- Lazy loading ready (can be code-split)
- Optimized for 60fps animations

## Future Enhancements

- [ ] Persist mode selection to localStorage/backend
- [ ] Add mode-specific analytics tracking
- [ ] Custom checkpoint configuration
- [ ] Mode transition animations
- [ ] Undo/redo for mode changes
- [ ] Mode-specific keyboard shortcuts

