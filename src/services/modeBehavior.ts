import { UserMode, ModeCapabilities, CheckpointId } from '../types/mode';

/**
 * ModeBehavior Controller Service
 * 
 * Manages mode selection and provides capabilities for each mode.
 * This service acts as the controller between UI components and the backend AI pipeline.
 * 
 * Hook points for server-side AI calls:
 * - applyMode(): Call this when mode changes to notify backend
 * - getModeCapabilities(): Use this to configure pipeline behavior
 */

/**
 * Current active mode (can be persisted to localStorage or backend)
 */
let currentMode: UserMode = 'auto';

/**
 * Apply a new mode and notify the system
 * 
 * TODO: Hook this to your server-side API to update user preferences
 * Example: await fetch('/api/user/mode', { method: 'POST', body: JSON.stringify({ mode }) })
 * 
 * @param mode - The mode to apply
 * @returns Promise that resolves when mode is applied
 */
export async function applyMode(mode: UserMode): Promise<void> {
  currentMode = mode;
  
  // TODO: Persist to backend/localStorage
  // localStorage.setItem('devops-orbit-mode', mode);
  
  // TODO: Notify backend AI service of mode change
  // await notifyBackendModeChange(mode);
  
  // TODO: Reset pipeline state if needed
  // resetPipelineState();
}

/**
 * Get capabilities for a specific mode
 * 
 * This function returns the exact behavior configuration for each mode.
 * Use these capabilities to:
 * - Show/hide UI elements
 * - Enable/disable features
 * - Configure pipeline checkpoints
 * - Determine when to call AI services
 * 
 * @param mode - The mode to get capabilities for (defaults to current mode)
 * @returns ModeCapabilities object describing what the mode can do
 */
export function getModeCapabilities(mode?: UserMode): ModeCapabilities {
  const targetMode = mode || currentMode;
  
  switch (targetMode) {
    case 'auto':
      return {
        generator: 'full',
        userInputsRequired: false,
        checkpoints: []
      };
    
    case 'semiauto':
      return {
        generator: 'partial',
        userInputsRequired: true,
        checkpoints: ['design', 'build', 'test']
      };
    
    case 'manual':
      return {
        generator: 'none',
        userInputsRequired: true,
        checkpoints: ['all']
      };
    
    default:
      // Fallback to auto mode
      return {
        generator: 'full',
        userInputsRequired: false,
        checkpoints: []
      };
  }
}

/**
 * Get the current active mode
 * 
 * @returns The currently active mode
 */
export function getCurrentMode(): UserMode {
  return currentMode;
}

/**
 * Check if a specific checkpoint is enabled for the current mode
 * 
 * @param checkpoint - The checkpoint to check
 * @returns True if the checkpoint is enabled for the current mode
 */
export function isCheckpointEnabled(checkpoint: CheckpointId): boolean {
  const capabilities = getModeCapabilities();
  
  if (capabilities.checkpoints.includes('all')) {
    return true;
  }
  
  return capabilities.checkpoints.includes(checkpoint);
}

/**
 * Check if AI generation should be called at this point
 * 
 * @param _stage - The current pipeline stage (unused for now, reserved for future checkpoint logic)
 * @returns True if AI should generate at this stage
 */
export function shouldCallAI(_stage: string): boolean {
  const capabilities = getModeCapabilities();
  
  if (capabilities.generator === 'none') {
    return false;
  }
  
  if (capabilities.generator === 'full') {
    return true;
  }
  
  // For partial mode, check if we're at a checkpoint
  // TODO: Implement stage-to-checkpoint mapping based on your pipeline
  // Example: return isCheckpointEnabled(stage as CheckpointId);
  return true;
}

