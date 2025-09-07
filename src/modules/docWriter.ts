import { RepoAnalysis, AIPromptContext, GeneratedDocumentation, DocumentationSection } from '../types';
import { AIService } from '../services/aiService';

export class DocWriter {
    constructor(private aiService: AIService) {}

    async generatePipelineDocumentation(pipelineConfig: string, repoAnalysis: RepoAnalysis): Promise<string> {
        if (this.aiService.isReady()) {
            try {
                const context: AIPromptContext = {
                    repoAnalysis
                };
                
                return await this.aiService.generateDocumentation(context, pipelineConfig);
            } catch (error) {
                console.warn('AI documentation generation failed, falling back to template:', error);
            }
        }

        // Fallback to template-based generation
        return this.generateDocumentationFromTemplate(pipelineConfig, repoAnalysis);
    }

    async generateProjectDocumentation(repoAnalysis: RepoAnalysis): Promise<string> {
        if (this.aiService.isReady()) {
            try {
                const context: AIPromptContext = {
                    repoAnalysis
                };
                
                return await this.aiService.generateDocumentation(context);
            } catch (error) {
                console.warn('AI documentation generation failed, falling back to template:', error);
            }
        }

        // Fallback to template-based generation
        return this.generateProjectDocumentationFromTemplate(repoAnalysis);
    }

    private generateDocumentationFromTemplate(pipelineConfig: string, repoAnalysis: RepoAnalysis): string {
        const projectName = repoAnalysis.projectName;
        const techStack = repoAnalysis.techStack;
        
        let doc = `# ${projectName} - CI/CD Pipeline Documentation\n\n`;
        
        doc += `## Project Overview\n\n`;
        doc += `This document describes the CI/CD pipeline configuration for **${projectName}**, `;
        doc += `a ${techStack.languages.join(' and ')} application`;
        if (techStack.frameworks.length > 0) {
            doc += ` built with ${techStack.frameworks.join(', ')}`;
        }
        doc += `.\n\n`;

        // Tech Stack Section
        doc += `## Technology Stack\n\n`;
        if (techStack.languages.length > 0) {
            doc += `**Languages:** ${techStack.languages.join(', ')}\n`;
        }
        if (techStack.frameworks.length > 0) {
            doc += `**Frameworks:** ${techStack.frameworks.join(', ')}\n`;
        }
        if (techStack.databases.length > 0) {
            doc += `**Databases:** ${techStack.databases.join(', ')}\n`;
        }
        if (techStack.cloudServices.length > 0) {
            doc += `**Cloud Services:** ${techStack.cloudServices.join(', ')}\n`;
        }
        if (techStack.containerization.length > 0) {
            doc += `**Containerization:** ${techStack.containerization.join(', ')}\n`;
        }
        if (techStack.testing.length > 0) {
            doc += `**Testing:** ${techStack.testing.join(', ')}\n`;
        }
        doc += `\n`;

        // Pipeline Configuration Section
        doc += `## Pipeline Configuration\n\n`;
        doc += `The following pipeline configuration automates the build, test, and deployment process:\n\n`;
        doc += `\`\`\`yaml\n${pipelineConfig}\n\`\`\`\n\n`;

        // Pipeline Stages
        doc += `## Pipeline Stages\n\n`;
        doc += this.generatePipelineStagesDocumentation(pipelineConfig, techStack);

        // Environment Variables
        doc += `## Environment Variables\n\n`;
        doc += this.generateEnvironmentVariablesDocumentation(techStack);

        // Deployment Guide
        doc += `## Deployment Guide\n\n`;
        doc += this.generateDeploymentGuide(repoAnalysis);

        // Troubleshooting
        doc += `## Troubleshooting\n\n`;
        doc += this.generateTroubleshootingGuide(techStack);

        return doc;
    }

    private generateProjectDocumentationFromTemplate(repoAnalysis: RepoAnalysis): string {
        const projectName = repoAnalysis.projectName;
        const techStack = repoAnalysis.techStack;
        
        let doc = `# ${projectName}\n\n`;
        
        doc += `## Overview\n\n`;
        doc += `${projectName} is a ${techStack.languages.join(' and ')} application`;
        if (techStack.frameworks.length > 0) {
            doc += ` built with ${techStack.frameworks.join(', ')}`;
        }
        doc += `.\n\n`;

        // Project Statistics
        doc += `## Project Statistics\n\n`;
        doc += `- **Files:** ${repoAnalysis.size.files}\n`;
        doc += `- **Lines of Code:** ${repoAnalysis.size.linesOfCode.toLocaleString()}\n`;
        doc += `- **Total Size:** ${this.formatFileSize(repoAnalysis.size.totalSize)}\n`;
        if (repoAnalysis.gitInfo?.currentBranch) {
            doc += `- **Current Branch:** ${repoAnalysis.gitInfo.currentBranch}\n`;
        }
        doc += `\n`;

        // Tech Stack
        doc += `## Technology Stack\n\n`;
        doc += this.generateTechStackDocumentation(techStack);

        // Dependencies
        if (repoAnalysis.dependencies.length > 0) {
            doc += `## Dependencies\n\n`;
            doc += this.generateDependenciesDocumentation(repoAnalysis.dependencies);
        }

        // Infrastructure
        if (repoAnalysis.infrastructure.length > 0) {
            doc += `## Infrastructure\n\n`;
            doc += this.generateInfrastructureDocumentation(repoAnalysis.infrastructure);
        }

        // Development Setup
        doc += `## Development Setup\n\n`;
        doc += this.generateDevelopmentSetupGuide(techStack);

        // Build and Deployment
        if (repoAnalysis.buildConfigs.length > 0) {
            doc += `## Build Configuration\n\n`;
            doc += this.generateBuildConfigurationDocumentation(repoAnalysis.buildConfigs);
        }

        return doc;
    }

    private generatePipelineStagesDocumentation(pipelineConfig: string, techStack: any): string {
        let doc = '';

        // Analyze pipeline config to determine stages
        const hasLint = pipelineConfig.includes('lint') || pipelineConfig.includes('eslint') || pipelineConfig.includes('flake8');
        const hasTest = pipelineConfig.includes('test') || pipelineConfig.includes('pytest') || pipelineConfig.includes('jest');
        const hasBuild = pipelineConfig.includes('build') || pipelineConfig.includes('compile');
        const hasSecurity = pipelineConfig.includes('security') || pipelineConfig.includes('audit') || pipelineConfig.includes('safety');
        const hasDeploy = pipelineConfig.includes('deploy') || pipelineConfig.includes('deployment');

        if (hasLint) {
            doc += `### 1. Lint Stage\n`;
            doc += `- Checks code quality and style\n`;
            if (techStack.languages.includes('JavaScript') || techStack.languages.includes('TypeScript')) {
                doc += `- Runs ESLint for JavaScript/TypeScript files\n`;
            }
            if (techStack.languages.includes('Python')) {
                doc += `- Runs flake8 for Python code style checking\n`;
            }
            doc += `- Fails the pipeline if code doesn't meet quality standards\n\n`;
        }

        if (hasTest) {
            doc += `### ${hasLint ? '2' : '1'}. Test Stage\n`;
            doc += `- Executes automated tests\n`;
            if (techStack.testing.includes('Jest')) {
                doc += `- Runs Jest unit tests\n`;
            }
            if (techStack.testing.includes('Pytest')) {
                doc += `- Runs pytest for Python tests\n`;
            }
            doc += `- Generates test coverage reports\n`;
            doc += `- Publishes test results and coverage metrics\n\n`;
        }

        if (hasBuild) {
            doc += `### ${[hasLint, hasTest].filter(Boolean).length + 1}. Build Stage\n`;
            doc += `- Compiles and builds the application\n`;
            if (techStack.languages.includes('TypeScript')) {
                doc += `- Transpiles TypeScript to JavaScript\n`;
            }
            if (techStack.packageManagers.includes('npm')) {
                doc += `- Runs npm run build\n`;
            }
            doc += `- Creates production-ready artifacts\n`;
            doc += `- Stores build artifacts for deployment\n\n`;
        }

        if (hasSecurity) {
            doc += `### ${[hasLint, hasTest, hasBuild].filter(Boolean).length + 1}. Security Stage\n`;
            doc += `- Performs security vulnerability scanning\n`;
            doc += `- Checks dependencies for known vulnerabilities\n`;
            doc += `- Scans code for security issues\n`;
            doc += `- Fails pipeline if critical vulnerabilities are found\n\n`;
        }

        if (hasDeploy) {
            doc += `### ${[hasLint, hasTest, hasBuild, hasSecurity].filter(Boolean).length + 1}. Deploy Stage\n`;
            doc += `- Deploys application to target environment\n`;
            doc += `- Runs only on specific branches (usually main/master)\n`;
            doc += `- May include deployment approval steps\n`;
            doc += `- Includes rollback capabilities\n\n`;
        }

        return doc;
    }

    private generateEnvironmentVariablesDocumentation(techStack: any): string {
        let doc = `The following environment variables are required for the pipeline:\n\n`;
        
        doc += `### Required Variables\n\n`;
        
        if (techStack.cloudServices.includes('AWS')) {
            doc += `- \`AWS_ACCESS_KEY_ID\`: AWS access key for deployment\n`;
            doc += `- \`AWS_SECRET_ACCESS_KEY\`: AWS secret key for deployment\n`;
            doc += `- \`AWS_DEFAULT_REGION\`: AWS region for deployment (e.g., us-east-1)\n`;
        }
        
        if (techStack.cloudServices.includes('Google Cloud')) {
            doc += `- \`GOOGLE_APPLICATION_CREDENTIALS\`: Path to GCP service account key file\n`;
            doc += `- \`GCP_PROJECT_ID\`: Google Cloud project ID\n`;
        }
        
        if (techStack.cloudServices.includes('Azure')) {
            doc += `- \`AZURE_CLIENT_ID\`: Azure service principal client ID\n`;
            doc += `- \`AZURE_CLIENT_SECRET\`: Azure service principal client secret\n`;
            doc += `- \`AZURE_TENANT_ID\`: Azure tenant ID\n`;
        }

        if (techStack.packageManagers.includes('npm')) {
            doc += `- \`NPM_TOKEN\`: NPM authentication token (if publishing packages)\n`;
        }

        doc += `\n### Optional Variables\n\n`;
        doc += `- \`SLACK_WEBHOOK_URL\`: Slack webhook for build notifications\n`;
        doc += `- \`EMAIL_RECIPIENTS\`: Email addresses for build notifications\n`;
        doc += `- \`SONAR_TOKEN\`: SonarQube token for code quality analysis\n\n`;

        return doc;
    }

    private generateDeploymentGuide(repoAnalysis: RepoAnalysis): string {
        let doc = '';

        doc += `### Automatic Deployment\n\n`;
        doc += `The pipeline automatically deploys to:\n`;
        doc += `- **Staging**: On pushes to \`develop\` branch\n`;
        doc += `- **Production**: On pushes to \`main\` branch (may require manual approval)\n\n`;

        doc += `### Manual Deployment\n\n`;
        
        if (repoAnalysis.deploymentTargets.some(t => t.type === 'docker')) {
            doc += `#### Docker Deployment\n`;
            doc += `\`\`\`bash\n`;
            doc += `# Build the Docker image\n`;
            doc += `docker build -t ${repoAnalysis.projectName} .\n\n`;
            doc += `# Run the container\n`;
            doc += `docker run -p 8080:8080 ${repoAnalysis.projectName}\n`;
            doc += `\`\`\`\n\n`;
        }

        if (repoAnalysis.deploymentTargets.some(t => t.type === 'kubernetes')) {
            doc += `#### Kubernetes Deployment\n`;
            doc += `\`\`\`bash\n`;
            doc += `# Apply Kubernetes manifests\n`;
            doc += `kubectl apply -f k8s/\n\n`;
            doc += `# Check deployment status\n`;
            doc += `kubectl get deployments\n`;
            doc += `kubectl get pods\n`;
            doc += `\`\`\`\n\n`;
        }

        doc += `### Rollback Procedure\n\n`;
        doc += `In case of deployment issues:\n\n`;
        doc += `1. Identify the last known good deployment\n`;
        doc += `2. Revert to the previous version:\n`;
        doc += `   \`\`\`bash\n`;
        doc += `   # For Kubernetes\n`;
        doc += `   kubectl rollout undo deployment/${repoAnalysis.projectName}\n`;
        doc += `   \`\`\`\n`;
        doc += `3. Verify the rollback was successful\n`;
        doc += `4. Investigate and fix the issue before redeploying\n\n`;

        return doc;
    }

    private generateTroubleshootingGuide(techStack: any): string {
        let doc = `### Common Issues\n\n`;

        if (techStack.packageManagers.includes('npm')) {
            doc += `#### Node.js/NPM Issues\n\n`;
            doc += `**Problem**: \`npm ci\` fails with dependency conflicts\n`;
            doc += `**Solution**: Delete \`node_modules\` and \`package-lock.json\`, then run \`npm install\`\n\n`;
            doc += `**Problem**: Tests fail with module not found errors\n`;
            doc += `**Solution**: Ensure all test dependencies are in \`devDependencies\`\n\n`;
        }

        if (techStack.languages.includes('Python')) {
            doc += `#### Python Issues\n\n`;
            doc += `**Problem**: pip install fails\n`;
            doc += `**Solution**: Update pip with \`pip install --upgrade pip\`\n\n`;
            doc += `**Problem**: Import errors in tests\n`;
            doc += `**Solution**: Set PYTHONPATH or use \`python -m pytest\`\n\n`;
        }

        if (techStack.containerization.includes('Docker')) {
            doc += `#### Docker Issues\n\n`;
            doc += `**Problem**: Docker build fails with permission denied\n`;
            doc += `**Solution**: Check file permissions and Docker daemon status\n\n`;
            doc += `**Problem**: Container exits immediately\n`;
            doc += `**Solution**: Check logs with \`docker logs <container-id>\`\n\n`;
        }

        doc += `#### Pipeline Issues\n\n`;
        doc += `**Problem**: Pipeline fails on security scan\n`;
        doc += `**Solution**: Review security scan results and update vulnerable dependencies\n\n`;
        doc += `**Problem**: Deployment fails\n`;
        doc += `**Solution**: \n`;
        doc += `1. Check deployment logs\n`;
        doc += `2. Verify environment variables are set\n`;
        doc += `3. Ensure target environment is accessible\n`;
        doc += `4. Check resource limits and quotas\n\n`;

        doc += `### Getting Help\n\n`;
        doc += `- Check pipeline logs for detailed error messages\n`;
        doc += `- Review the project's issue tracker\n`;
        doc += `- Contact the development team\n\n`;

        return doc;
    }

    private generateTechStackDocumentation(techStack: any): string {
        let doc = '';

        if (techStack.languages.length > 0) {
            doc += `### Programming Languages\n`;
            for (const lang of techStack.languages) {
                doc += `- **${lang}**\n`;
            }
            doc += `\n`;
        }

        if (techStack.frameworks.length > 0) {
            doc += `### Frameworks & Libraries\n`;
            for (const framework of techStack.frameworks) {
                doc += `- **${framework}**\n`;
            }
            doc += `\n`;
        }

        if (techStack.databases.length > 0) {
            doc += `### Databases\n`;
            for (const db of techStack.databases) {
                doc += `- **${db}**\n`;
            }
            doc += `\n`;
        }

        if (techStack.buildTools.length > 0) {
            doc += `### Build Tools\n`;
            for (const tool of techStack.buildTools) {
                doc += `- **${tool}**\n`;
            }
            doc += `\n`;
        }

        return doc;
    }

    private generateDependenciesDocumentation(dependencies: any[]): string {
        let doc = '';

        const prodDeps = dependencies.filter(d => d.type === 'production');
        const devDeps = dependencies.filter(d => d.type === 'development');

        if (prodDeps.length > 0) {
            doc += `### Production Dependencies\n\n`;
            doc += `| Package | Version | Purpose |\n`;
            doc += `|---------|---------|----------|\n`;
            for (const dep of prodDeps.slice(0, 10)) { // Limit to first 10
                doc += `| ${dep.name} | ${dep.version} | - |\n`;
            }
            if (prodDeps.length > 10) {
                doc += `| ... | ... | *${prodDeps.length - 10} more packages* |\n`;
            }
            doc += `\n`;
        }

        if (devDeps.length > 0) {
            doc += `### Development Dependencies\n\n`;
            doc += `| Package | Version | Purpose |\n`;
            doc += `|---------|---------|----------|\n`;
            for (const dep of devDeps.slice(0, 5)) { // Limit to first 5
                doc += `| ${dep.name} | ${dep.version} | Development/Testing |\n`;
            }
            if (devDeps.length > 5) {
                doc += `| ... | ... | *${devDeps.length - 5} more packages* |\n`;
            }
            doc += `\n`;
        }

        return doc;
    }

    private generateInfrastructureDocumentation(infrastructure: any[]): string {
        let doc = '';

        const groupedByProvider = infrastructure.reduce((acc, comp) => {
            if (!acc[comp.provider]) acc[comp.provider] = [];
            acc[comp.provider].push(comp);
            return acc;
        }, {} as any);

        for (const [provider, components] of Object.entries(groupedByProvider)) {
            doc += `### ${provider.toUpperCase()} Resources\n\n`;
            
            for (const comp of components as any[]) {
                doc += `**${comp.service}** (${comp.type})\n`;
                if (comp.estimatedCost) {
                    doc += `- Estimated Monthly Cost: $${comp.estimatedCost}\n`;
                }
                doc += `\n`;
            }
        }

        return doc;
    }

    private generateDevelopmentSetupGuide(techStack: any): string {
        let doc = '';

        doc += `### Prerequisites\n\n`;

        if (techStack.languages.includes('JavaScript') || techStack.languages.includes('TypeScript')) {
            doc += `- Node.js (v14 or higher)\n`;
            doc += `- npm or yarn package manager\n`;
        }

        if (techStack.languages.includes('Python')) {
            doc += `- Python 3.8 or higher\n`;
            doc += `- pip package manager\n`;
        }

        if (techStack.containerization.includes('Docker')) {
            doc += `- Docker and Docker Compose\n`;
        }

        doc += `- Git\n\n`;

        doc += `### Installation Steps\n\n`;
        doc += `1. Clone the repository:\n`;
        doc += `   \`\`\`bash\n`;
        doc += `   git clone <repository-url>\n`;
        doc += `   cd <project-directory>\n`;
        doc += `   \`\`\`\n\n`;

        if (techStack.packageManagers.includes('npm')) {
            doc += `2. Install Node.js dependencies:\n`;
            doc += `   \`\`\`bash\n`;
            doc += `   npm install\n`;
            doc += `   \`\`\`\n\n`;
        }

        if (techStack.packageManagers.includes('pip')) {
            doc += `2. Install Python dependencies:\n`;
            doc += `   \`\`\`bash\n`;
            doc += `   pip install -r requirements.txt\n`;
            doc += `   \`\`\`\n\n`;
        }

        doc += `3. Set up environment variables:\n`;
        doc += `   \`\`\`bash\n`;
        doc += `   cp .env.example .env\n`;
        doc += `   # Edit .env with your configuration\n`;
        doc += `   \`\`\`\n\n`;

        doc += `4. Start the development server:\n`;
        doc += `   \`\`\`bash\n`;
        if (techStack.packageManagers.includes('npm')) {
            doc += `   npm run dev\n`;
        } else if (techStack.languages.includes('Python')) {
            doc += `   python manage.py runserver  # Django\n`;
            doc += `   # or\n`;
            doc += `   flask run  # Flask\n`;
        }
        doc += `   \`\`\`\n\n`;

        return doc;
    }

    private generateBuildConfigurationDocumentation(buildConfigs: any[]): string {
        let doc = '';

        for (const config of buildConfigs) {
            doc += `### ${config.type.charAt(0).toUpperCase() + config.type.slice(1)}\n\n`;
            doc += `**Location**: \`${config.path}\`\n`;
            doc += `**Status**: ${config.isValid ? '✅ Valid' : '❌ Invalid'}\n\n`;

            if (config.suggestions && config.suggestions.length > 0) {
                doc += `**Suggestions**:\n`;
                for (const suggestion of config.suggestions) {
                    doc += `- ${suggestion}\n`;
                }
                doc += `\n`;
            }
        }

        return doc;
    }

    private formatFileSize(bytes: number): string {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    async generateReadme(repoAnalysis: RepoAnalysis): Promise<string> {
        let readme = `# ${repoAnalysis.projectName}\n\n`;
        
        readme += `## Description\n\n`;
        readme += `A ${repoAnalysis.techStack.languages.join(' and ')} application`;
        if (repoAnalysis.techStack.frameworks.length > 0) {
            readme += ` built with ${repoAnalysis.techStack.frameworks.join(', ')}`;
        }
        readme += `.\n\n`;

        readme += `## Quick Start\n\n`;
        readme += this.generateDevelopmentSetupGuide(repoAnalysis.techStack);

        readme += `## Technology Stack\n\n`;
        readme += this.generateTechStackDocumentation(repoAnalysis.techStack);

        if (repoAnalysis.infrastructure.length > 0) {
            readme += `## Infrastructure\n\n`;
            readme += this.generateInfrastructureDocumentation(repoAnalysis.infrastructure);
        }

        readme += `## Contributing\n\n`;
        readme += `1. Fork the repository\n`;
        readme += `2. Create your feature branch (\`git checkout -b feature/amazing-feature\`)\n`;
        readme += `3. Commit your changes (\`git commit -m 'Add some amazing feature'\`)\n`;
        readme += `4. Push to the branch (\`git push origin feature/amazing-feature\`)\n`;
        readme += `5. Open a Pull Request\n\n`;

        readme += `## License\n\n`;
        readme += `This project is licensed under the MIT License - see the LICENSE file for details.\n`;

        return readme;
    }
} 