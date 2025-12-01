# Mode Components

Production-ready React + TypeScript components for the User Types control in DevOps Orbit.

## Quick Start

```tsx
import { ModeSelector, ModePreview } from './components/modes';
import { useState } from 'react';
import { applyMode } from './services/modeBehavior';
import { UserMode } from './types/mode';

function MyComponent() {
  const [mode, setMode] = useState<UserMode>('auto');
  
  const handleModeChange = async (newMode: UserMode) => {
    setMode(newMode);
    await applyMode(newMode);
  };
  
  return (
    <>
      <ModeSelector selectedMode={mode} onChange={handleModeChange} />
      <ModePreview mode={mode} />
    </>
  );
}
```

## Components

- **ModeSelector** - Accessible radio UI for selecting between three modes
- **ModePreview** - Shows example flows for each mode
- **ModeSelectorDemo** - Complete example implementation

## Files

- `ModeSelector.tsx` - Main selector component
- `ModePreview.tsx` - Preview component showing mode-specific UI
- `ModeSelectorDemo.tsx` - Example usage
- `index.ts` - Component exports

## Related Files

- `src/services/modeBehavior.ts` - Mode behavior controller service
- `src/types/mode.ts` - TypeScript type definitions
- `src/fixtures/` - JSON fixtures for capabilities and metadata
- `src/__tests__/` - Unit tests

## Documentation

See `docs/MODE_SELECTOR_DOCUMENTATION.md` for complete documentation.

