export interface TechStack {
    languages: string[];
    frameworks: string[];
    databases: string[];
    cloudServices: string[];
    buildTools: string[];
    packageManagers: string[];
    containerization: string[];
    testing: string[];
}

export interface DeploymentTarget {
    type: 'aws' | 'gcp' | 'azure' | 'kubernetes' | 'docker' | 'serverless' | 'static';
    services: string[];
    regions?: string[];
    configuration?: any;
}

export interface RepoAnalysis {
    projectName: string;
    rootPath: string;
    techStack: TechStack;
    deploymentTargets: DeploymentTarget[];
    dependencies: PackageDependency[];
    infrastructure: InfrastructureComponent[];
    buildConfigs: BuildConfig[];
    size: {
        files: number;
        linesOfCode: number;
        totalSize: number;
    };
    gitInfo?: {
        remoteUrl?: string;
        currentBranch?: string;
        hasGitHooks?: boolean;
    };
}

export interface PackageDependency {
    name: string;
    version: string;
    type: 'production' | 'development' | 'peer';
    vulnerabilities?: SecurityVulnerability[];
    isOutdated?: boolean;
    latestVersion?: string;
}

export interface InfrastructureComponent {
    type: 'compute' | 'storage' | 'database' | 'network' | 'monitoring';
    service: string;
    provider: 'aws' | 'gcp' | 'azure';
    configuration: any;
    estimatedCost?: number;
}

export interface BuildConfig {
    type: 'dockerfile' | 'terraform' | 'cloudformation' | 'kubernetes' | 'docker-compose';
    path: string;
    content?: string;
    isValid: boolean;
    suggestions?: string[];
}

export interface SecurityVulnerability {
    id: string;
    title: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    type: 'secret' | 'dependency' | 'configuration' | 'permission' | 'code';
    file?: string;
    line?: number;
    fix?: string;
    cweId?: string;
    cvssScore?: number;
}

export interface CostAnalysis {
    totalEstimatedMonthlyCost: number;
    breakdown: CostBreakdown[];
    optimizations: CostOptimization[];
    provider: 'aws' | 'gcp' | 'azure' | 'mixed';
    currency: string;
    lastUpdated: string;
}

export interface CostBreakdown {
    service: string;
    category: string;
    monthlyCost: number;
    usage: string;
    region?: string;
    details?: any;
}

export interface CostOptimization {
    id: string;
    title: string;
    description: string;
    impact: 'low' | 'medium' | 'high';
    potentialSaving: number;
    implementation: string;
    priority: number;
}

export interface PipelineConfig {
    type: 'github-actions' | 'jenkins' | 'aws-codepipeline' | 'gitlab-ci' | 'azure-devops';
    name: string;
    content: string;
    stages: PipelineStage[];
    triggers: PipelineTrigger[];
    environment: { [key: string]: string };
    secrets: string[];
}

export interface PipelineStage {
    name: string;
    description: string;
    commands: string[];
    dependencies?: string[];
    artifacts?: string[];
    environment?: { [key: string]: string };
}

export interface PipelineTrigger {
    type: 'push' | 'pull_request' | 'schedule' | 'manual';
    conditions?: string[];
    branches?: string[];
    schedule?: string;
}

export interface AnalysisResults {
    repoAnalysis: RepoAnalysis;
    securityResults: SecurityVulnerability[];
    costAnalysis: CostAnalysis;
    timestamp: string;
}

export interface AIPromptContext {
    repoAnalysis: RepoAnalysis;
    securityResults?: SecurityVulnerability[];
    costAnalysis?: CostAnalysis;
    userRequest?: string;
    pipelineType?: string;
}

export interface DocumentationSection {
    title: string;
    content: string;
    subsections?: DocumentationSection[];
}

export interface GeneratedDocumentation {
    title: string;
    sections: DocumentationSection[];
    metadata: {
        generatedAt: string;
        version: string;
        language: string;
    };
} 