// Block types and configuration schema
export type BlockType = 'requirement' | 'design' | 'implement' | 'test' | 'deploy' | 'monitor';

export interface BlockConfig {
    id: string;
    type: BlockType;
    name: string;
    tools: string[];
    scripts: {
        pre: string;
        main: string;
        post?: string;
    };
    env: Record<string, string>;
    position: {
        x: number;
        y: number;
    };
    connections: string[]; // IDs of connected blocks
    required?: boolean;
    metadata?: {
        description?: string;
        estimatedDuration?: number;
        owner?: string;
    };
}

export interface Pipeline {
    id: string;
    name: string;
    description: string;
    blocks: BlockConfig[];
    version: string;
    createdAt: string;
    updatedAt: string;
    metadata?: {
        author?: string;
        tags?: string[];
    };
}

export interface ValidationError {
    blockId: string;
    field: string;
    message: string;
    severity: 'error' | 'warning';
}

export interface ToolboxItem {
    type: BlockType;
    label: string;
    icon: string;
    description: string;
    defaultTools: string[];
    requiredFields: string[];
}

export const TOOLBOX_ITEMS: ToolboxItem[] = [
    {
        type: 'requirement',
        label: 'Requirements',
        icon: '📋',
        description: 'Define project requirements and specifications',
        defaultTools: ['Jira', 'Confluence', 'Notion'],
        requiredFields: ['name', 'tools']
    },
    {
        type: 'design',
        label: 'Design',
        icon: '🎨',
        description: 'Create system architecture and design documents',
        defaultTools: ['Figma', 'Miro', 'Lucidchart'],
        requiredFields: ['name', 'tools']
    },
    {
        type: 'implement',
        label: 'Implementation',
        icon: '💻',
        description: 'Write and commit code',
        defaultTools: ['Git', 'GitHub', 'VS Code'],
        requiredFields: ['name', 'tools', 'scripts.main']
    },
    {
        type: 'test',
        label: 'Testing',
        icon: '🧪',
        description: 'Run automated tests and quality checks',
        defaultTools: ['Jest', 'Cypress', 'Selenium'],
        requiredFields: ['name', 'tools', 'scripts.main']
    },
    {
        type: 'deploy',
        label: 'Deployment',
        icon: '🚀',
        description: 'Deploy to staging or production',
        defaultTools: ['Docker', 'Kubernetes', 'AWS'],
        requiredFields: ['name', 'tools', 'scripts.main', 'env']
    },
    {
        type: 'monitor',
        label: 'Monitoring',
        icon: '📊',
        description: 'Monitor application health and performance',
        defaultTools: ['Datadog', 'New Relic', 'Grafana'],
        requiredFields: ['name', 'tools']
    }
];

export const SAMPLE_PIPELINE: Pipeline = {
    id: 'sample-pipeline-1',
    name: 'Full Stack Web App Pipeline',
    description: 'Complete SDLC pipeline for a full-stack web application',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    blocks: [
        {
            id: 'req-1',
            type: 'requirement',
            name: 'Gather Requirements',
            tools: ['Jira', 'Confluence'],
            scripts: { pre: '', main: '' },
            env: {},
            position: { x: 100, y: 100 },
            connections: ['design-1'],
            required: true,
            metadata: {
                description: 'Collect and document user requirements',
                estimatedDuration: 5
            }
        },
        {
            id: 'design-1',
            type: 'design',
            name: 'System Design',
            tools: ['Figma', 'Miro'],
            scripts: { pre: '', main: '' },
            env: {},
            position: { x: 100, y: 250 },
            connections: ['impl-1'],
            required: true,
            metadata: {
                description: 'Create system architecture and UI mockups',
                estimatedDuration: 8
            }
        },
        {
            id: 'impl-1',
            type: 'implement',
            name: 'Build Application',
            tools: ['Git', 'VS Code', 'Node.js'],
            scripts: {
                pre: 'npm install',
                main: 'npm run build',
                post: 'npm run lint'
            },
            env: {
                NODE_ENV: 'development'
            },
            position: { x: 100, y: 400 },
            connections: ['test-1'],
            required: true,
            metadata: {
                description: 'Implement features and functionality',
                estimatedDuration: 20
            }
        },
        {
            id: 'test-1',
            type: 'test',
            name: 'Run Tests',
            tools: ['Jest', 'Cypress'],
            scripts: {
                pre: '',
                main: 'npm test && npm run e2e',
                post: ''
            },
            env: {
                NODE_ENV: 'test'
            },
            position: { x: 100, y: 550 },
            connections: ['deploy-1'],
            required: true,
            metadata: {
                description: 'Execute unit and integration tests',
                estimatedDuration: 3
            }
        },
        {
            id: 'deploy-1',
            type: 'deploy',
            name: 'Deploy to Production',
            tools: ['Docker', 'Kubernetes', 'AWS'],
            scripts: {
                pre: 'docker build -t myapp .',
                main: 'kubectl apply -f deployment.yaml',
                post: 'kubectl rollout status deployment/myapp'
            },
            env: {
                NODE_ENV: 'production',
                AWS_REGION: 'us-east-1'
            },
            position: { x: 100, y: 700 },
            connections: ['monitor-1'],
            required: true,
            metadata: {
                description: 'Deploy application to production environment',
                estimatedDuration: 2
            }
        },
        {
            id: 'monitor-1',
            type: 'monitor',
            name: 'Monitor Performance',
            tools: ['Datadog', 'Grafana'],
            scripts: { pre: '', main: '' },
            env: {},
            position: { x: 100, y: 850 },
            connections: [],
            required: false,
            metadata: {
                description: 'Track application metrics and logs',
                estimatedDuration: 0
            }
        }
    ],
    metadata: {
        author: 'DevOps Team',
        tags: ['web', 'fullstack', 'production']
    }
};
