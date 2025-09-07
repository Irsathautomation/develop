"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RepoScanner = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class RepoScanner {
    constructor() {
        this.ignoredDirs = [
            'node_modules', '.git', '.vscode', 'dist', 'build', 'out', '.next',
            'coverage', '.nyc_output', 'logs', 'tmp', 'temp', '.cache'
        ];
        this.ignoredFiles = [
            '.DS_Store', 'Thumbs.db', '*.log', '*.tmp', '*.swp', '*.swo'
        ];
    }
    async scanRepository(rootPath) {
        console.log(`Scanning repository at: ${rootPath}`);
        const projectName = path.basename(rootPath);
        const files = await this.getAllFiles(rootPath);
        const techStack = await this.detectTechStack(files, rootPath);
        const deploymentTargets = await this.detectDeploymentTargets(files, rootPath);
        const dependencies = await this.analyzeDependencies(rootPath);
        const infrastructure = await this.detectInfrastructure(files, rootPath);
        const buildConfigs = await this.analyzeBuildConfigs(files, rootPath);
        const size = await this.calculateProjectSize(files);
        const gitInfo = await this.getGitInfo(rootPath);
        return {
            projectName,
            rootPath,
            techStack,
            deploymentTargets,
            dependencies,
            infrastructure,
            buildConfigs,
            size,
            gitInfo
        };
    }
    async getAllFiles(rootPath) {
        const files = [];
        const scanDirectory = (dir) => {
            try {
                const items = fs.readdirSync(dir);
                for (const item of items) {
                    const fullPath = path.join(dir, item);
                    const stat = fs.statSync(fullPath);
                    if (stat.isDirectory()) {
                        if (!this.ignoredDirs.includes(item) && !item.startsWith('.')) {
                            scanDirectory(fullPath);
                        }
                    }
                    else if (stat.isFile()) {
                        if (!this.shouldIgnoreFile(item)) {
                            files.push(fullPath);
                        }
                    }
                }
            }
            catch (error) {
                console.warn(`Error scanning directory ${dir}:`, error);
            }
        };
        scanDirectory(rootPath);
        return files;
    }
    shouldIgnoreFile(fileName) {
        return this.ignoredFiles.some(pattern => {
            if (pattern.includes('*')) {
                const regex = new RegExp(pattern.replace(/\*/g, '.*'));
                return regex.test(fileName);
            }
            return fileName === pattern;
        });
    }
    async detectTechStack(files, rootPath) {
        const languages = new Set();
        const frameworks = new Set();
        const databases = new Set();
        const cloudServices = new Set();
        const buildTools = new Set();
        const packageManagers = new Set();
        const containerization = new Set();
        const testing = new Set();
        // Analyze file extensions for languages
        for (const file of files) {
            const ext = path.extname(file).toLowerCase();
            const basename = path.basename(file).toLowerCase();
            // Languages
            if (ext === '.js' || ext === '.jsx')
                languages.add('JavaScript');
            if (ext === '.ts' || ext === '.tsx')
                languages.add('TypeScript');
            if (ext === '.py')
                languages.add('Python');
            if (ext === '.java')
                languages.add('Java');
            if (ext === '.cs')
                languages.add('C#');
            if (ext === '.go')
                languages.add('Go');
            if (ext === '.rs')
                languages.add('Rust');
            if (ext === '.php')
                languages.add('PHP');
            if (ext === '.rb')
                languages.add('Ruby');
            if (ext === '.cpp' || ext === '.cc' || ext === '.cxx')
                languages.add('C++');
            if (ext === '.c')
                languages.add('C');
            if (ext === '.swift')
                languages.add('Swift');
            if (ext === '.kt')
                languages.add('Kotlin');
            if (ext === '.dart')
                languages.add('Dart');
            if (ext === '.scala')
                languages.add('Scala');
            // Build tools and config files
            if (basename === 'package.json')
                packageManagers.add('npm');
            if (basename === 'yarn.lock')
                packageManagers.add('yarn');
            if (basename === 'pnpm-lock.yaml')
                packageManagers.add('pnpm');
            if (basename === 'requirements.txt' || basename === 'pyproject.toml')
                packageManagers.add('pip');
            if (basename === 'pom.xml')
                buildTools.add('Maven');
            if (basename === 'build.gradle')
                buildTools.add('Gradle');
            if (basename === 'go.mod')
                buildTools.add('Go Modules');
            if (basename === 'cargo.toml')
                buildTools.add('Cargo');
            if (basename === 'composer.json')
                packageManagers.add('Composer');
            if (basename === 'gemfile')
                packageManagers.add('Bundler');
            // Containerization
            if (basename === 'dockerfile' || basename.startsWith('dockerfile.'))
                containerization.add('Docker');
            if (basename === 'docker-compose.yml' || basename === 'docker-compose.yaml')
                containerization.add('Docker Compose');
            if (basename.includes('kubernetes') || ext === '.yaml' || ext === '.yml') {
                try {
                    const content = fs.readFileSync(file, 'utf8');
                    if (content.includes('apiVersion') && content.includes('kind:')) {
                        containerization.add('Kubernetes');
                    }
                }
                catch (error) {
                    // Ignore read errors
                }
            }
        }
        // Analyze package.json for frameworks and dependencies
        const packageJsonPath = path.join(rootPath, 'package.json');
        if (fs.existsSync(packageJsonPath)) {
            try {
                const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
                for (const dep in allDeps) {
                    // Frameworks
                    if (dep === 'react')
                        frameworks.add('React');
                    if (dep === 'vue')
                        frameworks.add('Vue.js');
                    if (dep === '@angular/core')
                        frameworks.add('Angular');
                    if (dep === 'svelte')
                        frameworks.add('Svelte');
                    if (dep === 'next')
                        frameworks.add('Next.js');
                    if (dep === 'nuxt')
                        frameworks.add('Nuxt.js');
                    if (dep === 'express')
                        frameworks.add('Express.js');
                    if (dep === 'fastify')
                        frameworks.add('Fastify');
                    if (dep === 'koa')
                        frameworks.add('Koa');
                    if (dep === 'nestjs')
                        frameworks.add('NestJS');
                    // Databases
                    if (dep.includes('mongodb') || dep === 'mongoose')
                        databases.add('MongoDB');
                    if (dep.includes('postgres') || dep === 'pg')
                        databases.add('PostgreSQL');
                    if (dep.includes('mysql'))
                        databases.add('MySQL');
                    if (dep.includes('redis'))
                        databases.add('Redis');
                    if (dep.includes('sqlite'))
                        databases.add('SQLite');
                    // Cloud services
                    if (dep.startsWith('aws-') || dep === '@aws-sdk/client-s3')
                        cloudServices.add('AWS');
                    if (dep.startsWith('@google-cloud/'))
                        cloudServices.add('Google Cloud');
                    if (dep.startsWith('@azure/'))
                        cloudServices.add('Azure');
                    // Testing
                    if (dep === 'jest')
                        testing.add('Jest');
                    if (dep === 'mocha')
                        testing.add('Mocha');
                    if (dep === 'cypress')
                        testing.add('Cypress');
                    if (dep === 'playwright')
                        testing.add('Playwright');
                    if (dep === 'vitest')
                        testing.add('Vitest');
                    if (dep === '@testing-library/react')
                        testing.add('React Testing Library');
                }
            }
            catch (error) {
                console.warn('Error parsing package.json:', error);
            }
        }
        return {
            languages: Array.from(languages),
            frameworks: Array.from(frameworks),
            databases: Array.from(databases),
            cloudServices: Array.from(cloudServices),
            buildTools: Array.from(buildTools),
            packageManagers: Array.from(packageManagers),
            containerization: Array.from(containerization),
            testing: Array.from(testing)
        };
    }
    async detectDeploymentTargets(files, rootPath) {
        const targets = [];
        // Check for Docker
        const hasDockerfile = files.some(f => path.basename(f).toLowerCase().includes('dockerfile'));
        if (hasDockerfile) {
            targets.push({
                type: 'docker',
                services: ['Docker Container']
            });
        }
        // Check for Kubernetes
        const k8sFiles = files.filter(f => {
            const content = this.safeReadFile(f);
            return content && content.includes('apiVersion') && content.includes('kind:');
        });
        if (k8sFiles.length > 0) {
            targets.push({
                type: 'kubernetes',
                services: ['Kubernetes Cluster']
            });
        }
        // Check for cloud-specific configurations
        const terraformFiles = files.filter(f => path.extname(f) === '.tf');
        if (terraformFiles.length > 0) {
            // Analyze Terraform files for cloud providers
            const providers = this.analyzeTerraformProviders(terraformFiles);
            providers.forEach(provider => {
                targets.push({
                    type: provider,
                    services: ['Infrastructure as Code']
                });
            });
        }
        // Check for serverless
        const serverlessFile = files.find(f => path.basename(f) === 'serverless.yml');
        if (serverlessFile) {
            targets.push({
                type: 'serverless',
                services: ['Serverless Functions']
            });
        }
        // Check for static site deployment
        const hasStaticConfig = files.some(f => {
            const basename = path.basename(f);
            return basename === 'netlify.toml' || basename === 'vercel.json' ||
                basename === '_config.yml' || basename === 'gatsby-config.js';
        });
        if (hasStaticConfig) {
            targets.push({
                type: 'static',
                services: ['Static Site Hosting']
            });
        }
        return targets;
    }
    analyzeTerraformProviders(terraformFiles) {
        const providers = new Set();
        for (const file of terraformFiles) {
            const content = this.safeReadFile(file);
            if (content) {
                if (content.includes('provider "aws"') || content.includes('aws_'))
                    providers.add('aws');
                if (content.includes('provider "google"') || content.includes('google_'))
                    providers.add('gcp');
                if (content.includes('provider "azurerm"') || content.includes('azurerm_'))
                    providers.add('azure');
            }
        }
        return Array.from(providers);
    }
    async analyzeDependencies(rootPath) {
        const dependencies = [];
        // Node.js dependencies
        const packageJsonPath = path.join(rootPath, 'package.json');
        if (fs.existsSync(packageJsonPath)) {
            try {
                const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                if (packageJson.dependencies) {
                    for (const [name, version] of Object.entries(packageJson.dependencies)) {
                        dependencies.push({
                            name,
                            version: version,
                            type: 'production'
                        });
                    }
                }
                if (packageJson.devDependencies) {
                    for (const [name, version] of Object.entries(packageJson.devDependencies)) {
                        dependencies.push({
                            name,
                            version: version,
                            type: 'development'
                        });
                    }
                }
            }
            catch (error) {
                console.warn('Error parsing package.json:', error);
            }
        }
        // Python dependencies
        const requirementsPath = path.join(rootPath, 'requirements.txt');
        if (fs.existsSync(requirementsPath)) {
            try {
                const content = fs.readFileSync(requirementsPath, 'utf8');
                const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
                for (const line of lines) {
                    const match = line.match(/^([^=<>!]+)[=<>!]*(.*)/);
                    if (match) {
                        dependencies.push({
                            name: match[1].trim(),
                            version: match[2].trim() || 'unknown',
                            type: 'production'
                        });
                    }
                }
            }
            catch (error) {
                console.warn('Error parsing requirements.txt:', error);
            }
        }
        return dependencies;
    }
    async detectInfrastructure(files, rootPath) {
        const components = [];
        // Analyze Terraform files
        const terraformFiles = files.filter(f => path.extname(f) === '.tf');
        for (const file of terraformFiles) {
            const infraComponents = this.parseTerraformResources(file);
            components.push(...infraComponents);
        }
        // Analyze CloudFormation templates
        const cfFiles = files.filter(f => {
            const basename = path.basename(f).toLowerCase();
            return basename.includes('cloudformation') || basename.includes('template') &&
                (path.extname(f) === '.yml' || path.extname(f) === '.yaml' || path.extname(f) === '.json');
        });
        for (const file of cfFiles) {
            const infraComponents = this.parseCloudFormationResources(file);
            components.push(...infraComponents);
        }
        return components;
    }
    parseTerraformResources(filePath) {
        const components = [];
        const content = this.safeReadFile(filePath);
        if (!content)
            return components;
        // Simple regex-based parsing for common resources
        const resourcePattern = /resource\s+"([^"]+)"\s+"([^"]+)"\s*{([^}]*)}/g;
        let match;
        while ((match = resourcePattern.exec(content)) !== null) {
            const [, resourceType, resourceName, resourceBody] = match;
            const component = {
                type: this.mapTerraformResourceType(resourceType),
                service: resourceType,
                provider: this.detectProviderFromResourceType(resourceType),
                configuration: {
                    name: resourceName,
                    type: resourceType,
                    source: 'terraform'
                }
            };
            components.push(component);
        }
        return components;
    }
    parseCloudFormationResources(filePath) {
        const components = [];
        const content = this.safeReadFile(filePath);
        if (!content)
            return components;
        try {
            let template;
            if (path.extname(filePath) === '.json') {
                template = JSON.parse(content);
            }
            else {
                // For YAML files, we'd need a YAML parser
                // For now, skip YAML parsing
                return components;
            }
            if (template.Resources) {
                for (const [resourceName, resource] of Object.entries(template.Resources)) {
                    const resourceData = resource;
                    const component = {
                        type: this.mapCloudFormationResourceType(resourceData.Type),
                        service: resourceData.Type,
                        provider: 'aws',
                        configuration: {
                            name: resourceName,
                            type: resourceData.Type,
                            properties: resourceData.Properties,
                            source: 'cloudformation'
                        }
                    };
                    components.push(component);
                }
            }
        }
        catch (error) {
            console.warn(`Error parsing CloudFormation template ${filePath}:`, error);
        }
        return components;
    }
    mapTerraformResourceType(resourceType) {
        if (resourceType.includes('instance') || resourceType.includes('compute'))
            return 'compute';
        if (resourceType.includes('storage') || resourceType.includes('bucket') || resourceType.includes('disk'))
            return 'storage';
        if (resourceType.includes('database') || resourceType.includes('db_') || resourceType.includes('rds'))
            return 'database';
        if (resourceType.includes('network') || resourceType.includes('vpc') || resourceType.includes('subnet'))
            return 'network';
        if (resourceType.includes('monitor') || resourceType.includes('alarm') || resourceType.includes('log'))
            return 'monitoring';
        return 'compute'; // default
    }
    mapCloudFormationResourceType(resourceType) {
        if (resourceType.includes('Instance') || resourceType.includes('Compute'))
            return 'compute';
        if (resourceType.includes('Storage') || resourceType.includes('Bucket') || resourceType.includes('Volume'))
            return 'storage';
        if (resourceType.includes('Database') || resourceType.includes('DB') || resourceType.includes('RDS'))
            return 'database';
        if (resourceType.includes('Network') || resourceType.includes('VPC') || resourceType.includes('Subnet'))
            return 'network';
        if (resourceType.includes('CloudWatch') || resourceType.includes('Alarm') || resourceType.includes('Log'))
            return 'monitoring';
        return 'compute'; // default
    }
    detectProviderFromResourceType(resourceType) {
        if (resourceType.startsWith('aws_'))
            return 'aws';
        if (resourceType.startsWith('google_'))
            return 'gcp';
        if (resourceType.startsWith('azurerm_'))
            return 'azure';
        return 'aws'; // default
    }
    async analyzeBuildConfigs(files, rootPath) {
        const configs = [];
        for (const file of files) {
            const basename = path.basename(file).toLowerCase();
            const ext = path.extname(file).toLowerCase();
            let configType = null;
            if (basename.includes('dockerfile'))
                configType = 'dockerfile';
            else if (ext === '.tf')
                configType = 'terraform';
            else if (basename.includes('cloudformation') || basename.includes('template'))
                configType = 'cloudformation';
            else if (basename === 'docker-compose.yml' || basename === 'docker-compose.yaml')
                configType = 'docker-compose';
            else if (ext === '.yaml' || ext === '.yml') {
                const content = this.safeReadFile(file);
                if (content && content.includes('apiVersion') && content.includes('kind:')) {
                    configType = 'kubernetes';
                }
            }
            if (configType) {
                configs.push({
                    type: configType,
                    path: file,
                    isValid: await this.validateConfig(file, configType),
                    suggestions: []
                });
            }
        }
        return configs;
    }
    async validateConfig(filePath, type) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            switch (type) {
                case 'dockerfile':
                    return content.includes('FROM ');
                case 'terraform':
                    return content.includes('terraform') || content.includes('resource ') || content.includes('provider ');
                case 'kubernetes':
                    return content.includes('apiVersion') && content.includes('kind:');
                case 'docker-compose':
                    return content.includes('version:') && content.includes('services:');
                default:
                    return true;
            }
        }
        catch (error) {
            return false;
        }
    }
    async calculateProjectSize(files) {
        let linesOfCode = 0;
        let totalSize = 0;
        for (const file of files) {
            try {
                const stat = fs.statSync(file);
                totalSize += stat.size;
                const ext = path.extname(file).toLowerCase();
                const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cs', '.go', '.rs', '.php', '.rb', '.cpp', '.c', '.swift', '.kt', '.dart', '.scala'];
                if (codeExtensions.includes(ext)) {
                    const content = fs.readFileSync(file, 'utf8');
                    linesOfCode += content.split('\n').length;
                }
            }
            catch (error) {
                // Skip files that can't be read
            }
        }
        return {
            files: files.length,
            linesOfCode,
            totalSize
        };
    }
    async getGitInfo(rootPath) {
        const gitDir = path.join(rootPath, '.git');
        if (!fs.existsSync(gitDir)) {
            return undefined;
        }
        try {
            const info = {};
            // Get current branch
            const headPath = path.join(gitDir, 'HEAD');
            if (fs.existsSync(headPath)) {
                const headContent = fs.readFileSync(headPath, 'utf8').trim();
                if (headContent.startsWith('ref: refs/heads/')) {
                    info.currentBranch = headContent.replace('ref: refs/heads/', '');
                }
            }
            // Check for git hooks
            const hooksDir = path.join(gitDir, 'hooks');
            if (fs.existsSync(hooksDir)) {
                const hooks = fs.readdirSync(hooksDir).filter(f => !f.endsWith('.sample'));
                info.hasGitHooks = hooks.length > 0;
            }
            // Get remote URL (simplified)
            const configPath = path.join(gitDir, 'config');
            if (fs.existsSync(configPath)) {
                const configContent = fs.readFileSync(configPath, 'utf8');
                const urlMatch = configContent.match(/url\s*=\s*(.+)/);
                if (urlMatch) {
                    info.remoteUrl = urlMatch[1].trim();
                }
            }
            return info;
        }
        catch (error) {
            console.warn('Error reading git info:', error);
            return undefined;
        }
    }
    safeReadFile(filePath) {
        try {
            return fs.readFileSync(filePath, 'utf8');
        }
        catch (error) {
            return null;
        }
    }
}
exports.RepoScanner = RepoScanner;
//# sourceMappingURL=repoScanner.js.map