/**
 * User mode types for DevOps Orbit
 * Defines three distinct control modes: fully automatic, semi-automatic, and manual
 */
export type UserMode = 'auto' | 'semiauto' | 'manual';

/**
 * Generator capability levels
 * - "full": AI handles all generation end-to-end
 * - "partial": AI generates with user checkpoints
 * - "none": No AI generation, user does everything
 */
export type GeneratorLevel = 'full' | 'partial' | 'none';

/**
 * Checkpoint identifiers for semi-auto mode
 * User can intervene at these specific points in the pipeline
 */
export type CheckpointId = 'design' | 'build' | 'test' | 'all';

/**
 * Mode capabilities configuration
 * Describes what each mode can do and what user inputs are required
 */
export interface ModeCapabilities {
  /** Level of AI generator involvement */
  generator: GeneratorLevel;
  /** Whether user inputs are required at any point */
  userInputsRequired: boolean;
  /** List of checkpoints where user can intervene (empty for auto, specific list for semi-auto, ["all"] for manual) */
  checkpoints: CheckpointId[];
}

/**
 * Mode metadata for UI display
 */
export interface ModeMetadata {
  /** Display label */
  label: string;
  /** Short description (max 18 words) */
  description: string;
  /** Icon name from lucide-react */
  icon: string;
  /** Color theme for the mode */
  color: string;
}

