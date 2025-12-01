import { useState, useRef, useEffect } from 'react';
import { Sparkles, Handshake, Settings, CheckCircle2 } from 'lucide-react';
import { UserMode } from '../../types/mode';

/**
 * ModeSelector Component
 * 
 * Accessible radio/toggle UI for selecting between three user modes:
 * - Auto: Fully automatic AI-driven pipeline
 * - Semi-Auto: Collaborative mode with user checkpoints
 * - Manual: Full user control with optional AI support
 * 
 * Features:
 * - Keyboard navigation (Arrow keys, Enter, Space)
 * - ARIA attributes for screen readers
 * - Mobile responsive design
 * - Visual feedback on selection
 */

interface ModeSelectorProps {
  /** Currently selected mode */
  selectedMode: UserMode;
  /** Callback when mode changes */
  onChange: (mode: UserMode) => void;
  /** Optional className for styling */
  className?: string;
}

interface ModeOption {
  mode: UserMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgGradient: string;
  borderColor: string;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    mode: 'auto',
    label: 'Fully Auto',
    description: 'AI handles everything end-to-end with no manual steps required.',
    icon: Sparkles,
    color: 'text-blue-400',
    bgGradient: 'from-blue-500/10 to-blue-600/5',
    borderColor: 'border-blue-500/50'
  },
  {
    mode: 'semiauto',
    label: 'Semi Auto',
    description: 'User and AI collaborate with editable checkpoints for intervention.',
    icon: Handshake,
    color: 'text-purple-400',
    bgGradient: 'from-purple-500/10 to-purple-600/5',
    borderColor: 'border-purple-500/50'
  },
  {
    mode: 'manual',
    label: 'Manual',
    description: 'User does all steps with AI available as optional support.',
    icon: Settings,
    color: 'text-amber-400',
    bgGradient: 'from-amber-500/10 to-amber-600/5',
    borderColor: 'border-amber-500/50'
  }
];

export default function ModeSelector({ selectedMode, onChange, className = '' }: ModeSelectorProps) {
  const [focusedIndex, setFocusedIndex] = useState<number>(
    MODE_OPTIONS.findIndex(opt => opt.mode === selectedMode)
  );
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Update focused index when selectedMode changes externally
  useEffect(() => {
    const index = MODE_OPTIONS.findIndex(opt => opt.mode === selectedMode);
    if (index !== -1) {
      setFocusedIndex(index);
    }
  }, [selectedMode]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let newIndex = focusedIndex;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        newIndex = (index + 1) % MODE_OPTIONS.length;
        setFocusedIndex(newIndex);
        cardRefs.current[newIndex]?.focus();
        break;
      
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        newIndex = (index - 1 + MODE_OPTIONS.length) % MODE_OPTIONS.length;
        setFocusedIndex(newIndex);
        cardRefs.current[newIndex]?.focus();
        break;
      
      case 'Enter':
      case ' ':
        e.preventDefault();
        onChange(MODE_OPTIONS[index].mode);
        break;
      
      case 'Home':
        e.preventDefault();
        newIndex = 0;
        setFocusedIndex(newIndex);
        cardRefs.current[newIndex]?.focus();
        break;
      
      case 'End':
        e.preventDefault();
        newIndex = MODE_OPTIONS.length - 1;
        setFocusedIndex(newIndex);
        cardRefs.current[newIndex]?.focus();
        break;
    }
  };

  const handleCardClick = (mode: UserMode) => {
    onChange(mode);
  };

  return (
    <div 
      className={`mode-selector ${className}`}
      role="radiogroup"
      aria-label="Select user mode"
      aria-required="true"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MODE_OPTIONS.map((option, index) => {
          const Icon = option.icon;
          const isSelected = option.mode === selectedMode;
          const isFocused = index === focusedIndex;

          return (
            <div
              key={option.mode}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              role="radio"
              aria-checked={isSelected}
              aria-label={`${option.label} mode: ${option.description}`}
              tabIndex={isFocused ? 0 : -1}
              onClick={() => handleCardClick(option.mode)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onFocus={() => setFocusedIndex(index)}
              className={`
                relative p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer
                bg-gradient-to-br ${option.bgGradient}
                ${isSelected 
                  ? `${option.borderColor} border-opacity-100 shadow-lg ${option.mode === 'auto' ? 'shadow-blue-500/20 ring-2 ring-blue-500/30' : option.mode === 'semiauto' ? 'shadow-purple-500/20 ring-2 ring-purple-500/30' : 'shadow-amber-500/20 ring-2 ring-amber-500/30'}` 
                  : 'border-slate-700/50 hover:border-slate-600'
                }
                ${isFocused ? 'ring-2 ring-offset-2 ring-offset-slate-950 ring-blue-400' : ''}
                focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:ring-blue-400
                transform hover:scale-[1.02] active:scale-[0.98]
                ${isSelected ? 'scale-[1.02]' : ''}
              `}
            >
              {/* Selection indicator */}
              {isSelected && (
                <div className={`absolute top-3 right-3 ${option.color}`}>
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
              )}

              {/* Icon */}
              <div className={`mb-4 ${option.color}`}>
                <Icon className="w-8 h-8" aria-hidden="true" />
              </div>

              {/* Label */}
              <h3 className="text-lg font-semibold text-slate-200 mb-2">
                {option.label}
              </h3>

              {/* Description */}
              <p className="text-sm text-slate-400 leading-relaxed">
                {option.description}
              </p>

              {/* Hidden radio input for form compatibility */}
              <input
                type="radio"
                name="user-mode"
                value={option.mode}
                checked={isSelected}
                onChange={() => onChange(option.mode)}
                className="sr-only"
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      {/* Screen reader announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {selectedMode && `Selected mode: ${MODE_OPTIONS.find(opt => opt.mode === selectedMode)?.label}`}
      </div>
    </div>
  );
}

