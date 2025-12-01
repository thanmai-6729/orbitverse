import { BlockConfig, ValidationError, TOOLBOX_ITEMS } from '../types/pipeline';

export function validatePipeline(blocks: BlockConfig[]): ValidationError[] {
    const errors: ValidationError[] = [];

    blocks.forEach(block => {
        const toolboxItem = TOOLBOX_ITEMS.find(item => item.type === block.type);

        if (!toolboxItem) return;

        // Check required fields
        if (!block.name || block.name.trim() === '') {
            errors.push({
                blockId: block.id,
                field: 'name',
                message: 'Block name is required',
                severity: 'error'
            });
        }

        if (!block.tools || block.tools.length === 0) {
            errors.push({
                blockId: block.id,
                field: 'tools',
                message: 'At least one tool must be selected',
                severity: 'error'
            });
        }

        // Check type-specific requirements
        if (toolboxItem.requiredFields.includes('scripts.main')) {
            if (!block.scripts.main || block.scripts.main.trim() === '') {
                errors.push({
                    blockId: block.id,
                    field: 'scripts.main',
                    message: 'Main script is required for this block type',
                    severity: 'error'
                });
            }
        }

        if (toolboxItem.requiredFields.includes('env')) {
            if (!block.env || Object.keys(block.env).length === 0) {
                errors.push({
                    blockId: block.id,
                    field: 'env',
                    message: 'Environment variables are recommended',
                    severity: 'warning'
                });
            }
        }

        // Check for orphaned blocks (no connections)
        if (block.required && block.connections.length === 0 && blocks.length > 1) {
            const isConnectedTo = blocks.some(b => b.connections.includes(block.id));
            if (!isConnectedTo && blocks[blocks.length - 1].id !== block.id) {
                errors.push({
                    blockId: block.id,
                    field: 'connections',
                    message: 'Block is not connected to the pipeline',
                    severity: 'warning'
                });
            }
        }
    });

    return errors;
}

export function exportPipelineJSON(blocks: BlockConfig[], name: string, description: string): string {
    const pipeline = {
        id: `pipeline-${Date.now()}`,
        name,
        description,
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        blocks: blocks.map(block => ({
            ...block,
            // Remove position data for cleaner export
            position: undefined
        }))
    };

    return JSON.stringify(pipeline, null, 2);
}

export function exportPipelineYAML(blocks: BlockConfig[], name: string, description: string): string {
    const yaml = `name: ${name}
description: ${description}
version: 1.0.0
createdAt: ${new Date().toISOString()}
updatedAt: ${new Date().toISOString()}

blocks:
${blocks.map(block => `  - id: ${block.id}
    type: ${block.type}
    name: "${block.name}"
    tools:
${block.tools.map(tool => `      - ${tool}`).join('\n')}
    scripts:
      pre: "${block.scripts.pre}"
      main: "${block.scripts.main}"
      post: "${block.scripts.post || ''}"
    env:
${Object.entries(block.env).map(([key, value]) => `      ${key}: "${value}"`).join('\n')}
    connections:
${block.connections.map(conn => `      - ${conn}`).join('\n')}`).join('\n')}
`;

    return yaml;
}

export async function generateScaffoldZip(blocks: BlockConfig[], name: string): Promise<Blob> {
    // This would use JSZip in a real implementation
    // For now, return a placeholder
    const content = `# ${name} Pipeline Scaffold

## Generated Files

${blocks.map(block => `### ${block.name} (${block.type})

**Tools:** ${block.tools.join(', ')}

**Scripts:**
\`\`\`bash
# Pre-script
${block.scripts.pre}

# Main script
${block.scripts.main}

# Post-script
${block.scripts.post || 'N/A'}
\`\`\`

**Environment Variables:**
${Object.entries(block.env).map(([key, value]) => `- ${key}=${value}`).join('\n')}

---
`).join('\n')}
`;

    return new Blob([content], { type: 'text/markdown' });
}
