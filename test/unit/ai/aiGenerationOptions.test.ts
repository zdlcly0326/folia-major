import { describe, expect, it } from 'vitest';
import {
    expandLightOnlyTheme,
    lightOnlyThemeSchema,
    readAiGenerationOptions,
    resolveSegmentationSystemPrompt,
    resolveThemeSystemPrompt,
} from '../../../shared/aiGenerationOptions.mjs';

// test/unit/ai/aiGenerationOptions.test.ts
// The generation options every runtime applies the same way: light-only themes and custom prompts.

describe('readAiGenerationOptions', () => {
    it('reads the options a request body carries', () => {
        expect(readAiGenerationOptions({
            lightOnlyTheme: true,
            customThemePrompt: '  mine  ',
            customSegmentationPrompt: 'seg',
        })).toEqual({
            lightOnlyTheme: true,
            customThemePrompt: 'mine',
            customSegmentationPrompt: 'seg',
        });
    });

    it('defaults malformed bodies to no options', () => {
        expect(readAiGenerationOptions(undefined)).toEqual({
            lightOnlyTheme: false,
            customThemePrompt: null,
            customSegmentationPrompt: null,
        });
        expect(readAiGenerationOptions({ customThemePrompt: '   ' }).customThemePrompt).toBeNull();
    });
});

describe('prompt resolution', () => {
    it('custom prompt replaces the default, light-only appends the override', () => {
        expect(resolveThemeSystemPrompt('default', { customThemePrompt: 'mine', lightOnlyTheme: false })).toBe('mine');
        expect(resolveThemeSystemPrompt('default', { customThemePrompt: null, lightOnlyTheme: true }))
            .toContain('Generate ONLY the light theme');
        expect(resolveThemeSystemPrompt('default', { customThemePrompt: null, lightOnlyTheme: false })).toBe('default');
    });

    it('segmentation custom prompt replaces the default', () => {
        expect(resolveSegmentationSystemPrompt('default', { customSegmentationPrompt: 'mine' })).toBe('mine');
        expect(resolveSegmentationSystemPrompt('default', { customSegmentationPrompt: null })).toBe('default');
    });
});

describe('lightOnlyThemeSchema', () => {
    it('drops dark without mutating the original', () => {
        const schema = { properties: { light: {}, dark: {} }, required: ['light', 'dark'] };
        expect(lightOnlyThemeSchema(schema)).toEqual({ properties: { light: {} }, required: ['light'] });
        expect(schema.required).toEqual(['light', 'dark']);
    });
});

describe('expandLightOnlyTheme', () => {
    it('copies light into dark', () => {
        const light = { name: '破晓', backgroundColor: '#fff' };
        expect(expandLightOnlyTheme({ light })).toEqual({ light, dark: light });
    });

    it('wraps a bare theme object and passes dual themes through', () => {
        const bare = { backgroundColor: '#fff' };
        expect(expandLightOnlyTheme(bare)).toEqual({ light: bare, dark: bare });
        const dual = { light: { name: 'a' }, dark: { name: 'b' } };
        expect(expandLightOnlyTheme(dual)).toBe(dual);
    });
});
