import * as vscode from 'vscode';
import OpenAI from 'openai';
import { AIPromptContext, RepoAnalysis, PipelineConfig, GeneratedDocumentation } from '../types';

export class AIService {
    private openai: OpenAI | null = null;
    private isInitialized = false;

    constructor() {
        this.initializeOpenAI();
    }

    private async initializeOpenAI() {
        const config = vscode.workspace.getConfiguration('devopsAdvisor');
        const apiKey = config.get<string>('openaiApiKey');

        if (apiKey && apiKey.trim()) {
            try {
                this.openai = new OpenAI({
                    apiKey: apiKey.trim()
                });
                this.isInitialized = true;
                console.log('OpenAI service initialized successfully');
            } catch (error) {
                console.error('Failed to initialize OpenAI:', error);
                vscode.window.showErrorMessage('Failed to initialize OpenAI. Please check your API key.');
            }
        } else {
            vscode.window.showWarningMessage(
                'OpenAI API key not configured. Please set it in settings to enable AI features.',
                'Open Settings'
            ).then(selection => {
                if (selection === 'Open Settings') {
                    vscode.commands.executeCommand('workbench.action.openSettings', 'devopsAdvisor.openaiApiKey');
                }
            });
        }
    }

    async generatePipelineConfig(context: AIPromptContext, pipelineType: string): Promise<string> {
        if (!this.isInitialized || !this.openai) {
            throw new Error('OpenAI service not initialized. Please configure your API key.');
        }

        const prompt = this.buildPipelinePrompt(context, pipelineType);

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: `You are an expert DevOps engineer who generates optimized CI/CD pipeline configurations. 
                        Generate production-ready, secure, and well-structured pipeline configurations based on the project analysis.
                        Always include proper error handling, security scanning, testing stages, and deployment strategies.
                        Use best practices for the specific platform and include helpful comments.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 3000,
                temperature: 0.3
            });

            return response.choices[0]?.message?.content || '';
        } catch (error) {
            console.error('Error generating pipeline config:', error);
            throw new Error(`Failed to generate pipeline configuration: ${error}`);
        }
    }

    async generateDocumentation(context: AIPromptContext, pipelineConfig?: string): Promise<string> {
        if (!this.isInitialized || !this.openai) {
            throw new Error('OpenAI service not initialized. Please configure your API key.');
        }

        const prompt = this.buildDocumentationPrompt(context, pipelineConfig);

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: `You are a technical writer who creates clear, comprehensive documentation for DevOps processes.
                        Generate well-structured markdown documentation that explains the project setup, pipeline stages,
                        infrastructure components, and deployment processes in a way that both developers and DevOps engineers can understand.
                        Include troubleshooting tips, prerequisites, and best practices.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 4000,
                temperature: 0.2
            });

            return response.choices[0]?.message?.content || '';
        } catch (error) {
            console.error('Error generating documentation:', error);
            throw new Error(`Failed to generate documentation: ${error}`);
        }
    }

    async generateCostOptimizationRecommendations(context: AIPromptContext): Promise<string> {
        if (!this.isInitialized || !this.openai) {
            throw new Error('OpenAI service not initialized. Please configure your API key.');
        }

        const prompt = this.buildCostOptimizationPrompt(context);

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: `You are a cloud cost optimization expert. Analyze the project infrastructure and provide
                        specific, actionable recommendations to reduce cloud costs while maintaining performance and reliability.
                        Focus on right-sizing resources, using appropriate service tiers, implementing auto-scaling,
                        and leveraging cost-effective alternatives. Provide estimated savings where possible.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 2000,
                temperature: 0.3
            });

            return response.choices[0]?.message?.content || '';
        } catch (error) {
            console.error('Error generating cost optimization recommendations:', error);
            throw new Error(`Failed to generate cost optimization recommendations: ${error}`);
        }
    }

    async generateSecurityRecommendations(context: AIPromptContext): Promise<string> {
        if (!this.isInitialized || !this.openai) {
            throw new Error('OpenAI service not initialized. Please configure your API key.');
        }

        const prompt = this.buildSecurityPrompt(context);

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: `You are a cybersecurity expert specializing in DevOps and cloud security.
                        Analyze the project and provide specific security recommendations including:
                        - Secret management best practices
                        - IAM and access control improvements
                        - Dependency vulnerability mitigation
                        - Infrastructure security hardening
                        - CI/CD pipeline security enhancements
                        Prioritize recommendations by risk level and provide implementation guidance.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 2500,
                temperature: 0.2
            });

            return response.choices[0]?.message?.content || '';
        } catch (error) {
            console.error('Error generating security recommendations:', error);
            throw new Error(`Failed to generate security recommendations: ${error}`);
        }
    }

    private buildPipelinePrompt(context: AIPromptContext, pipelineType: string): string {
        const { repoAnalysis } = context;
        
        return `Generate a ${pipelineType} pipeline configuration for the following project:

Project: ${repoAnalysis.projectName}
Languages: ${repoAnalysis.techStack.languages.join(', ')}
Frameworks: ${repoAnalysis.techStack.frameworks.join(', ')}
Databases: ${repoAnalysis.techStack.databases.join(', ')}
Cloud Services: ${repoAnalysis.techStack.cloudServices.join(', ')}
Build Tools: ${repoAnalysis.techStack.buildTools.join(', ')}
Package Managers: ${repoAnalysis.techStack.packageManagers.join(', ')}
Containerization: ${repoAnalysis.techStack.containerization.join(', ')}
Testing: ${repoAnalysis.techStack.testing.join(', ')}

Deployment Targets: ${repoAnalysis.deploymentTargets.map(t => t.type).join(', ')}

Infrastructure Components:
${repoAnalysis.infrastructure.map(comp => `- ${comp.service} (${comp.provider})`).join('\n')}

Requirements:
1. Include stages for: lint, test, build, security scan, deploy
2. Use appropriate caching strategies
3. Include environment-specific deployments (dev, staging, prod)
4. Implement proper secret management
5. Add error handling and notifications
6. Include rollback strategies
7. Use best practices for the specific platform

Generate only the pipeline configuration file content, properly formatted for ${pipelineType}.`;
    }

    private buildDocumentationPrompt(context: AIPromptContext, pipelineConfig?: string): string {
        const { repoAnalysis } = context;
        
        return `Generate comprehensive documentation for this DevOps project:

Project: ${repoAnalysis.projectName}
Tech Stack: ${JSON.stringify(repoAnalysis.techStack, null, 2)}
Deployment Targets: ${JSON.stringify(repoAnalysis.deploymentTargets, null, 2)}
Infrastructure: ${JSON.stringify(repoAnalysis.infrastructure, null, 2)}

${pipelineConfig ? `Pipeline Configuration:\n\`\`\`\n${pipelineConfig}\n\`\`\`` : ''}

Create documentation that includes:

1. **Project Overview**
   - Purpose and architecture
   - Technology stack explanation
   - Prerequisites and dependencies

2. **Development Setup**
   - Local development environment setup
   - Required tools and versions
   - Initial configuration steps

3. **CI/CD Pipeline**
   - Pipeline stages explanation
   - Triggered events and conditions
   - Environment variables and secrets
   - Deployment process

4. **Infrastructure**
   - Cloud resources and their purposes
   - Cost considerations
   - Scaling strategies
   - Monitoring and logging

5. **Security**
   - Security measures implemented
   - Secret management
   - Access controls
   - Compliance considerations

6. **Deployment Guide**
   - Manual deployment procedures
   - Environment-specific configurations
   - Rollback procedures
   - Troubleshooting common issues

7. **Maintenance**
   - Monitoring and alerting
   - Backup strategies
   - Update procedures
   - Performance optimization

Format the documentation in markdown with clear sections, code examples, and helpful tips.`;
    }

    private buildCostOptimizationPrompt(context: AIPromptContext): string {
        const { repoAnalysis, costAnalysis } = context;
        
        return `Analyze this project for cloud cost optimization opportunities:

Project: ${repoAnalysis.projectName}
Infrastructure: ${JSON.stringify(repoAnalysis.infrastructure, null, 2)}
Deployment Targets: ${JSON.stringify(repoAnalysis.deploymentTargets, null, 2)}

${costAnalysis ? `Current Cost Analysis:\n${JSON.stringify(costAnalysis, null, 2)}` : ''}

Provide specific cost optimization recommendations including:

1. **Resource Right-sizing**
   - Over-provisioned resources
   - Underutilized services
   - Appropriate instance types/sizes

2. **Service Optimization**
   - Alternative services with better cost/performance
   - Reserved instances vs on-demand
   - Spot instances opportunities

3. **Architecture Improvements**
   - Auto-scaling configurations
   - Load balancing optimizations
   - Database optimization

4. **Cost Monitoring**
   - Budget alerts and monitoring
   - Cost allocation tags
   - Regular review processes

5. **Estimated Savings**
   - Potential monthly savings per recommendation
   - Implementation complexity (low/medium/high)
   - Risk assessment

Prioritize recommendations by potential impact and ease of implementation.`;
    }

    private buildSecurityPrompt(context: AIPromptContext): string {
        const { repoAnalysis, securityResults } = context;
        
        return `Analyze this project for security improvements:

Project: ${repoAnalysis.projectName}
Tech Stack: ${JSON.stringify(repoAnalysis.techStack, null, 2)}
Infrastructure: ${JSON.stringify(repoAnalysis.infrastructure, null, 2)}

${securityResults ? `Current Security Issues:\n${JSON.stringify(securityResults, null, 2)}` : ''}

Provide specific security recommendations including:

1. **Secret Management**
   - Proper secret storage and rotation
   - Environment variable security
   - API key management

2. **Access Control**
   - IAM policy improvements
   - Principle of least privilege
   - Multi-factor authentication

3. **Infrastructure Security**
   - Network security configurations
   - Encryption at rest and in transit
   - Security group/firewall rules

4. **Application Security**
   - Dependency vulnerability management
   - Code security best practices
   - Input validation and sanitization

5. **CI/CD Security**
   - Pipeline security scanning
   - Secure deployment practices
   - Container security

6. **Monitoring and Incident Response**
   - Security monitoring setup
   - Log analysis and alerting
   - Incident response procedures

Prioritize recommendations by risk level (critical/high/medium/low) and provide implementation guidance.`;
    }

    async updateApiKey(newApiKey: string): Promise<boolean> {
        try {
            this.openai = new OpenAI({
                apiKey: newApiKey.trim()
            });
            this.isInitialized = true;
            
            // Update configuration
            const config = vscode.workspace.getConfiguration('devopsAdvisor');
            await config.update('openaiApiKey', newApiKey, vscode.ConfigurationTarget.Global);
            
            return true;
        } catch (error) {
            console.error('Failed to update API key:', error);
            this.isInitialized = false;
            return false;
        }
    }

    isReady(): boolean {
        return this.isInitialized && this.openai !== null;
    }
} 