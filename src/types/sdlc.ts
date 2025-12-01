export type SDLCPhaseName =
    | 'Requirement'
    | 'Analysis'
    | 'Design'
    | 'Implementation'
    | 'Testing'
    | 'Deployment'
    | 'Maintenance';

export type TaskStatus = 'not-started' | 'in-progress' | 'blocked' | 'done';

export interface SDLCTask {
    id: string;
    title: string;
    description?: string;
    assignee?: string;
    eta?: string; // ISO date string or simple text
    tools: string[]; // IDs of linked tools
    status: TaskStatus;
}

export interface SDLCPhase {
    id: string;
    name: SDLCPhaseName;
    description: string;
    tasks: SDLCTask[];
    version: number;
    status: 'pending' | 'active' | 'completed';
}

export interface SDLCModel {
    phases: SDLCPhase[];
    lastUpdated: number;
}

export interface PhaseVersion {
    phaseId: string;
    version: number;
    timestamp: number;
    data: SDLCPhase;
}
