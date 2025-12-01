import { describe, it, expect, beforeEach } from 'vitest';
import {
  applyMode,
  getModeCapabilities,
  getCurrentMode,
  isCheckpointEnabled,
  shouldCallAI
} from '../services/modeBehavior';

describe('ModeBehavior Service', () => {
  beforeEach(async () => {
    // Reset to default mode before each test
    await applyMode('auto');
  });

  describe('applyMode', () => {
    it('should apply auto mode', async () => {
      await applyMode('auto');
      expect(getCurrentMode()).toBe('auto');
    });

    it('should apply semiauto mode', async () => {
      await applyMode('semiauto');
      expect(getCurrentMode()).toBe('semiauto');
    });

    it('should apply manual mode', async () => {
      await applyMode('manual');
      expect(getCurrentMode()).toBe('manual');
    });
  });

  describe('getModeCapabilities', () => {
    it('should return correct capabilities for auto mode', () => {
      const capabilities = getModeCapabilities('auto');
      
      expect(capabilities.generator).toBe('full');
      expect(capabilities.userInputsRequired).toBe(false);
      expect(capabilities.checkpoints).toEqual([]);
    });

    it('should return correct capabilities for semiauto mode', () => {
      const capabilities = getModeCapabilities('semiauto');
      
      expect(capabilities.generator).toBe('partial');
      expect(capabilities.userInputsRequired).toBe(true);
      expect(capabilities.checkpoints).toEqual(['design', 'build', 'test']);
    });

    it('should return correct capabilities for manual mode', () => {
      const capabilities = getModeCapabilities('manual');
      
      expect(capabilities.generator).toBe('none');
      expect(capabilities.userInputsRequired).toBe(true);
      expect(capabilities.checkpoints).toEqual(['all']);
    });

    it('should return capabilities for current mode when no mode specified', async () => {
      await applyMode('semiauto');
      const capabilities = getModeCapabilities();
      
      expect(capabilities.generator).toBe('partial');
      expect(capabilities.userInputsRequired).toBe(true);
    });
  });

  describe('isCheckpointEnabled', () => {
    it('should return false for all checkpoints in auto mode', async () => {
      await applyMode('auto');
      
      expect(isCheckpointEnabled('design')).toBe(false);
      expect(isCheckpointEnabled('build')).toBe(false);
      expect(isCheckpointEnabled('test')).toBe(false);
    });

    it('should return true for specific checkpoints in semiauto mode', async () => {
      await applyMode('semiauto');
      
      expect(isCheckpointEnabled('design')).toBe(true);
      expect(isCheckpointEnabled('build')).toBe(true);
      expect(isCheckpointEnabled('test')).toBe(true);
    });

    it('should return true for all checkpoints in manual mode', async () => {
      await applyMode('manual');
      
      expect(isCheckpointEnabled('design')).toBe(true);
      expect(isCheckpointEnabled('build')).toBe(true);
      expect(isCheckpointEnabled('test')).toBe(true);
      expect(isCheckpointEnabled('all')).toBe(true);
    });
  });

  describe('shouldCallAI', () => {
    it('should return true for auto mode at any stage', async () => {
      await applyMode('auto');
      
      expect(shouldCallAI('design')).toBe(true);
      expect(shouldCallAI('build')).toBe(true);
      expect(shouldCallAI('test')).toBe(true);
    });

    it('should return true for semiauto mode (partial generation)', async () => {
      await applyMode('semiauto');
      
      // Currently returns true for all stages in partial mode
      // This can be customized based on your pipeline logic
      expect(shouldCallAI('design')).toBe(true);
    });

    it('should return false for manual mode', async () => {
      await applyMode('manual');
      
      expect(shouldCallAI('design')).toBe(false);
      expect(shouldCallAI('build')).toBe(false);
      expect(shouldCallAI('test')).toBe(false);
    });
  });

  describe('Mode transitions', () => {
    it('should handle mode transitions correctly', async () => {
      await applyMode('auto');
      expect(getCurrentMode()).toBe('auto');
      
      await applyMode('semiauto');
      expect(getCurrentMode()).toBe('semiauto');
      
      await applyMode('manual');
      expect(getCurrentMode()).toBe('manual');
    });
  });
});

