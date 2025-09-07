import * as vscode from 'vscode';
import { RepoAnalysis, CostAnalysis, CostBreakdown, CostOptimization, InfrastructureComponent } from '../types';

export class CostAdvisor {
    private readonly baseCosts = {
        aws: {
            'ec2.t3.micro': { hourly: 0.0104, monthly: 7.59 },
            'ec2.t3.small': { hourly: 0.0208, monthly: 15.18 },
            'ec2.t3.medium': { hourly: 0.0416, monthly: 30.37 },
            'rds.db.t3.micro': { hourly: 0.017, monthly: 12.41 },
            's3.standard': { gb: 0.023, requests: 0.0004 },
            'lambda.requests': { million: 0.20 },
            'lambda.duration': { gbSecond: 0.0000166667 },
            'cloudfront.requests': { thousand: 0.0075 },
            'cloudfront.data': { gb: 0.085 }
        },
        gcp: {
            'compute.n1-standard-1': { hourly: 0.0475, monthly: 34.675 },
            'compute.n1-standard-2': { hourly: 0.095, monthly: 69.35 },
            'cloud-sql.db-n1-standard-1': { hourly: 0.0825, monthly: 60.225 },
            'cloud-storage.standard': { gb: 0.020 },
            'cloud-functions.invocations': { million: 0.40 },
            'cloud-functions.compute': { ghzSecond: 0.0000025 }
        },
        azure: {
            'vm.b1s': { hourly: 0.0052, monthly: 3.796 },
            'vm.b2s': { hourly: 0.0416, monthly: 30.368 },
            'sql.basic': { monthly: 4.99 },
            'storage.standard': { gb: 0.0184 },
            'functions.executions': { million: 0.20 },
            'functions.execution-time': { gbSecond: 0.000016 }
        }
    };

    async analyzeCosts(repoAnalysis: RepoAnalysis): Promise<CostAnalysis> {
        console.log('Analyzing cloud costs...');

        const breakdown = await this.calculateCostBreakdown(repoAnalysis);
        const totalCost = breakdown.reduce((sum, item) => sum + item.monthlyCost, 0);
        const optimizations = await this.generateOptimizations(repoAnalysis, breakdown);
        
        const provider = this.detectPrimaryProvider(repoAnalysis);

        return {
            totalEstimatedMonthlyCost: Math.round(totalCost * 100) / 100,
            breakdown,
            optimizations,
            provider,
            currency: 'USD',
            lastUpdated: new Date().toISOString()
        };
    }

    private async calculateCostBreakdown(repoAnalysis: RepoAnalysis): Promise<CostBreakdown[]> {
        const breakdown: CostBreakdown[] = [];

        // Analyze infrastructure components
        for (const component of repoAnalysis.infrastructure) {
            const cost = this.estimateComponentCost(component);
            if (cost > 0) {
                breakdown.push({
                    service: component.service,
                    category: component.type,
                    monthlyCost: cost,
                    usage: this.getUsageEstimate(component),
                    region: 'us-east-1', // Default region
                    details: component.configuration
                });
            }
        }

        // Add estimates based on tech stack
        const techStackCosts = this.estimateTechStackCosts(repoAnalysis);
        breakdown.push(...techStackCosts);

        // Add baseline infrastructure if none detected
        if (breakdown.length === 0) {
            breakdown.push(...this.getBaselineInfrastructure(repoAnalysis));
        }

        return breakdown;
    }

    private estimateComponentCost(component: InfrastructureComponent): number {
        const provider = component.provider;
        const serviceType = component.service.toLowerCase();

        if (!this.baseCosts[provider]) {
            return 0;
        }

        const costs = this.baseCosts[provider] as any;

        // AWS cost estimation
        if (provider === 'aws') {
            if (serviceType.includes('instance') || serviceType.includes('ec2')) {
                return costs['ec2.t3.small']?.monthly || 15.18;
            }
            if (serviceType.includes('rds') || serviceType.includes('database')) {
                return costs['rds.db.t3.micro']?.monthly || 12.41;
            }
            if (serviceType.includes('s3') || serviceType.includes('storage')) {
                return 50 * (costs['s3.standard']?.gb || 0.023); // Assume 50GB
            }
            if (serviceType.includes('lambda') || serviceType.includes('function')) {
                return 5; // Estimated $5/month for typical lambda usage
            }
        }

        // GCP cost estimation
        if (provider === 'gcp') {
            if (serviceType.includes('compute') || serviceType.includes('instance')) {
                return costs['compute.n1-standard-1']?.monthly || 34.675;
            }
            if (serviceType.includes('sql') || serviceType.includes('database')) {
                return costs['cloud-sql.db-n1-standard-1']?.monthly || 60.225;
            }
            if (serviceType.includes('storage') || serviceType.includes('bucket')) {
                return 50 * (costs['cloud-storage.standard']?.gb || 0.020);
            }
        }

        // Azure cost estimation
        if (provider === 'azure') {
            if (serviceType.includes('vm') || serviceType.includes('compute')) {
                return costs['vm.b2s']?.monthly || 30.368;
            }
            if (serviceType.includes('sql') || serviceType.includes('database')) {
                return costs['sql.basic']?.monthly || 4.99;
            }
            if (serviceType.includes('storage')) {
                return 50 * (costs['storage.standard']?.gb || 0.0184);
            }
        }

        return 0;
    }

    private estimateTechStackCosts(repoAnalysis: RepoAnalysis): CostBreakdown[] {
        const costs: CostBreakdown[] = [];

        // Database costs
        for (const db of repoAnalysis.techStack.databases) {
            if (db === 'MongoDB') {
                costs.push({
                    service: 'MongoDB Atlas',
                    category: 'database',
                    monthlyCost: 57, // M10 cluster
                    usage: 'Shared cluster, 10GB storage',
                    details: { type: 'managed', tier: 'M10' }
                });
            } else if (db === 'PostgreSQL') {
                costs.push({
                    service: 'AWS RDS PostgreSQL',
                    category: 'database',
                    monthlyCost: 12.41,
                    usage: 'db.t3.micro, 20GB storage',
                    details: { type: 'rds', instance: 'db.t3.micro' }
                });
            } else if (db === 'Redis') {
                costs.push({
                    service: 'AWS ElastiCache Redis',
                    category: 'database',
                    monthlyCost: 15.30,
                    usage: 'cache.t3.micro',
                    details: { type: 'elasticache', instance: 'cache.t3.micro' }
                });
            }
        }

        // Containerization costs
        if (repoAnalysis.techStack.containerization.includes('Docker')) {
            costs.push({
                service: 'Container Registry',
                category: 'storage',
                monthlyCost: 5,
                usage: '10GB storage, 1000 pulls',
                details: { type: 'registry', storage: '10GB' }
            });
        }

        if (repoAnalysis.techStack.containerization.includes('Kubernetes')) {
            costs.push({
                service: 'Kubernetes Cluster',
                category: 'compute',
                monthlyCost: 73, // EKS cluster + 2 nodes
                usage: 'Control plane + 2 t3.medium nodes',
                details: { type: 'managed-k8s', nodes: 2 }
            });
        }

        // Cloud services
        if (repoAnalysis.techStack.cloudServices.includes('AWS')) {
            costs.push({
                service: 'AWS Application Load Balancer',
                category: 'network',
                monthlyCost: 16.20,
                usage: '730 hours, minimal LCU usage',
                details: { type: 'alb', hours: 730 }
            });
        }

        return costs;
    }

    private getBaselineInfrastructure(repoAnalysis: RepoAnalysis): CostBreakdown[] {
        const baseline: CostBreakdown[] = [];

        // Assume basic web application infrastructure
        if (repoAnalysis.techStack.languages.length > 0) {
            baseline.push({
                service: 'Application Server',
                category: 'compute',
                monthlyCost: 15.18,
                usage: 'AWS EC2 t3.small, 730 hours',
                details: { type: 'ec2', instance: 't3.small', assumed: true }
            });

            baseline.push({
                service: 'Load Balancer',
                category: 'network',
                monthlyCost: 16.20,
                usage: 'Application Load Balancer',
                details: { type: 'alb', assumed: true }
            });

            baseline.push({
                service: 'Storage',
                category: 'storage',
                monthlyCost: 2.30,
                usage: '100GB S3 Standard',
                details: { type: 's3', storage: '100GB', assumed: true }
            });
        }

        return baseline;
    }

    private getUsageEstimate(component: InfrastructureComponent): string {
        switch (component.type) {
            case 'compute':
                return '730 hours/month (always on)';
            case 'storage':
                return '50GB average usage';
            case 'database':
                return '20GB storage, moderate usage';
            case 'network':
                return '1TB data transfer';
            case 'monitoring':
                return 'Basic monitoring, 10 metrics';
            default:
                return 'Standard usage';
        }
    }

    private detectPrimaryProvider(repoAnalysis: RepoAnalysis): 'aws' | 'gcp' | 'azure' | 'mixed' {
        const providers = new Set<string>();
        
        repoAnalysis.infrastructure.forEach(comp => providers.add(comp.provider));
        
        if (providers.size > 1) return 'mixed';
        if (providers.has('aws')) return 'aws';
        if (providers.has('gcp')) return 'gcp';
        if (providers.has('azure')) return 'azure';
        
        // Default based on cloud services detected
        if (repoAnalysis.techStack.cloudServices.includes('AWS')) return 'aws';
        if (repoAnalysis.techStack.cloudServices.includes('Google Cloud')) return 'gcp';
        if (repoAnalysis.techStack.cloudServices.includes('Azure')) return 'azure';
        
        return 'aws'; // Default to AWS
    }

    private async generateOptimizations(repoAnalysis: RepoAnalysis, breakdown: CostBreakdown[]): Promise<CostOptimization[]> {
        const optimizations: CostOptimization[] = [];

        // Right-sizing optimizations
        const computeCosts = breakdown.filter(b => b.category === 'compute');
        for (const cost of computeCosts) {
            if (cost.monthlyCost > 20) {
                optimizations.push({
                    id: `rightsize-${cost.service.toLowerCase().replace(/\s+/g, '-')}`,
                    title: `Right-size ${cost.service}`,
                    description: `Consider downsizing this compute resource if utilization is consistently low. Monitor CPU and memory usage for 1-2 weeks before making changes.`,
                    impact: 'medium',
                    potentialSaving: Math.round(cost.monthlyCost * 0.3 * 100) / 100,
                    implementation: 'Change instance type to smaller size, implement auto-scaling',
                    priority: 2
                });
            }
        }

        // Reserved instance recommendations
        const monthlyComputeCost = computeCosts.reduce((sum, c) => sum + c.monthlyCost, 0);
        if (monthlyComputeCost > 50) {
            optimizations.push({
                id: 'reserved-instances',
                title: 'Use Reserved Instances',
                description: 'Purchase reserved instances for predictable workloads to save 30-60% on compute costs.',
                impact: 'high',
                potentialSaving: Math.round(monthlyComputeCost * 0.4 * 100) / 100,
                implementation: 'Purchase 1-year reserved instances for production workloads',
                priority: 1
            });
        }

        // Storage optimization
        const storageCosts = breakdown.filter(b => b.category === 'storage');
        if (storageCosts.length > 0) {
            const totalStorageCost = storageCosts.reduce((sum, c) => sum + c.monthlyCost, 0);
            optimizations.push({
                id: 'storage-lifecycle',
                title: 'Implement Storage Lifecycle Policies',
                description: 'Set up automatic transitions to cheaper storage classes for infrequently accessed data.',
                impact: 'medium',
                potentialSaving: Math.round(totalStorageCost * 0.25 * 100) / 100,
                implementation: 'Configure S3 lifecycle rules, use IA and Glacier storage classes',
                priority: 3
            });
        }

        // Database optimization
        const dbCosts = breakdown.filter(b => b.category === 'database');
        for (const dbCost of dbCosts) {
            if (dbCost.monthlyCost > 30) {
                optimizations.push({
                    id: `db-optimize-${dbCost.service.toLowerCase().replace(/\s+/g, '-')}`,
                    title: `Optimize ${dbCost.service} Configuration`,
                    description: 'Review database instance size, enable automated backups with shorter retention, consider read replicas for read-heavy workloads.',
                    impact: 'medium',
                    potentialSaving: Math.round(dbCost.monthlyCost * 0.2 * 100) / 100,
                    implementation: 'Right-size instance, optimize backup retention, use read replicas',
                    priority: 2
                });
            }
        }

        // Serverless recommendations
        if (repoAnalysis.techStack.languages.includes('JavaScript') || 
            repoAnalysis.techStack.languages.includes('Python')) {
            optimizations.push({
                id: 'serverless-migration',
                title: 'Consider Serverless Architecture',
                description: 'Migrate low-traffic endpoints to serverless functions to pay only for actual usage.',
                impact: 'high',
                potentialSaving: Math.round(monthlyComputeCost * 0.6 * 100) / 100,
                implementation: 'Migrate API endpoints to AWS Lambda/Azure Functions/Google Cloud Functions',
                priority: 3
            });
        }

        // Auto-scaling optimization
        optimizations.push({
            id: 'auto-scaling',
            title: 'Implement Auto-scaling',
            description: 'Set up auto-scaling to automatically adjust resources based on demand, reducing costs during low-traffic periods.',
            impact: 'medium',
            potentialSaving: Math.round(monthlyComputeCost * 0.3 * 100) / 100,
            implementation: 'Configure auto-scaling groups with appropriate scaling policies',
            priority: 2
        });

        // Sort by priority (lower number = higher priority)
        return optimizations.sort((a, b) => a.priority - b.priority);
    }

    async getDetailedCostBreakdown(repoAnalysis: RepoAnalysis, provider: 'aws' | 'gcp' | 'azure'): Promise<CostBreakdown[]> {
        // This method could be enhanced to call actual cloud provider APIs
        // For now, return estimated breakdown
        return this.calculateCostBreakdown(repoAnalysis);
    }

    async getCostTrends(repoAnalysis: RepoAnalysis, months: number = 6): Promise<any[]> {
        // Mock historical cost data - in a real implementation, this would
        // fetch actual cost data from cloud provider APIs
        const trends = [];
        const baseCost = (await this.analyzeCosts(repoAnalysis)).totalEstimatedMonthlyCost;
        
        for (let i = months; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            
            // Add some variation to simulate real cost trends
            const variation = (Math.random() - 0.5) * 0.2; // ±10% variation
            const cost = baseCost * (1 + variation);
            
            trends.push({
                month: date.toISOString().substring(0, 7), // YYYY-MM format
                cost: Math.round(cost * 100) / 100,
                breakdown: {
                    compute: Math.round(cost * 0.6 * 100) / 100,
                    storage: Math.round(cost * 0.2 * 100) / 100,
                    network: Math.round(cost * 0.1 * 100) / 100,
                    database: Math.round(cost * 0.1 * 100) / 100
                }
            });
        }
        
        return trends;
    }

    async estimateYearlyCost(repoAnalysis: RepoAnalysis): Promise<number> {
        const monthlyCost = (await this.analyzeCosts(repoAnalysis)).totalEstimatedMonthlyCost;
        return Math.round(monthlyCost * 12 * 100) / 100;
    }
} 