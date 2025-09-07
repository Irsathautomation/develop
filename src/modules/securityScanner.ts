import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { SecurityVulnerability } from '../types';

export class SecurityScanner {
    private readonly secretPatterns = [
        {
            name: 'AWS Access Key',
            pattern: /AKIA[0-9A-Z]{16}/g,
            type: 'secret' as const,
            severity: 'critical' as const
        },
        {
            name: 'AWS Secret Key',
            pattern: /[A-Za-z0-9/+=]{40}/g,
            type: 'secret' as const,
            severity: 'critical' as const
        },
        {
            name: 'Google API Key',
            pattern: /AIza[0-9A-Za-z_-]{35}/g,
            type: 'secret' as const,
            severity: 'critical' as const
        },
        {
            name: 'GitHub Token',
            pattern: /gh[pousr]_[A-Za-z0-9_]{36}/g,
            type: 'secret' as const,
            severity: 'critical' as const
        },
        {
            name: 'Azure Subscription Key',
            pattern: /[a-f0-9]{32}/g,
            type: 'secret' as const,
            severity: 'high' as const
        },
        {
            name: 'Database Connection String',
            pattern: /(mongodb|mysql|postgresql):\/\/[^\\s]*/g,
            type: 'secret' as const,
            severity: 'high' as const
        },
        {
            name: 'JWT Token',
            pattern: /eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*/g,
            type: 'secret' as const,
            severity: 'medium' as const
        },
        {
            name: 'API Key Pattern',
            pattern: /['"](api[_-]?key|apikey|access[_-]?token|auth[_-]?token)['"]\s*[:=]\s*['"][^'"]{10,}['"]/gi,
            type: 'secret' as const,
            severity: 'high' as const
        },
        {
            name: 'Private Key',
            pattern: /-----BEGIN [A-Z ]+ PRIVATE KEY-----/g,
            type: 'secret' as const,
            severity: 'critical' as const
        }
    ];

    private readonly configurationIssues = [
        {
            name: 'Debug Mode Enabled',
            pattern: /(debug|DEBUG)\s*[:=]\s*(true|True|TRUE|1)/g,
            type: 'configuration' as const,
            severity: 'medium' as const,
            fix: 'Set debug mode to false in production'
        },
        {
            name: 'Weak CORS Policy',
            pattern: /Access-Control-Allow-Origin\s*:\s*\*/g,
            type: 'configuration' as const,
            severity: 'medium' as const,
            fix: 'Specify allowed origins instead of using wildcard'
        },
        {
            name: 'HTTP Instead of HTTPS',
            pattern: /http:\/\/(?!localhost|127\.0\.0\.1)/g,
            type: 'configuration' as const,
            severity: 'medium' as const,
            fix: 'Use HTTPS for all external connections'
        },
        {
            name: 'Insecure Random',
            pattern: /Math\.random\(\)/g,
            type: 'code' as const,
            severity: 'low' as const,
            fix: 'Use cryptographically secure random number generator'
        }
    ];

    private readonly ignoredFiles = [
        'node_modules',
        '.git',
        'dist',
        'build',
        'out',
        '.vscode',
        'coverage',
        '.next',
        '.cache'
    ];

    async scanForVulnerabilities(rootPath: string): Promise<SecurityVulnerability[]> {
        console.log('Starting security scan...');
        
        const vulnerabilities: SecurityVulnerability[] = [];
        const files = await this.getFilesToScan(rootPath);

        // Scan for secrets and configuration issues
        for (const file of files) {
            const fileVulns = await this.scanFile(file, rootPath);
            vulnerabilities.push(...fileVulns);
        }

        // Scan dependencies
        const depVulns = await this.scanDependencies(rootPath);
        vulnerabilities.push(...depVulns);

        // Scan infrastructure configurations
        const infraVulns = await this.scanInfrastructureConfigs(rootPath);
        vulnerabilities.push(...infraVulns);

        // Sort by severity (critical -> high -> medium -> low)
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        return vulnerabilities.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
    }

    private async getFilesToScan(rootPath: string): Promise<string[]> {
        const files: string[] = [];
        
        const scanDirectory = (dir: string): void => {
            try {
                const items = fs.readdirSync(dir);
                
                for (const item of items) {
                    const fullPath = path.join(dir, item);
                    const stat = fs.statSync(fullPath);
                    
                    if (stat.isDirectory()) {
                        if (!this.ignoredFiles.includes(item) && !item.startsWith('.')) {
                            scanDirectory(fullPath);
                        }
                    } else if (stat.isFile()) {
                        // Only scan text files and common config files
                        if (this.shouldScanFile(item)) {
                            files.push(fullPath);
                        }
                    }
                }
            } catch (error) {
                console.warn(`Error scanning directory ${dir}:`, error);
            }
        };

        scanDirectory(rootPath);
        return files;
    }

    private shouldScanFile(fileName: string): boolean {
        const textExtensions = [
            '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cs', '.go', '.rs', '.php', '.rb',
            '.json', '.yml', '.yaml', '.xml', '.conf', '.config', '.env', '.properties',
            '.sql', '.sh', '.bash', '.ps1', '.dockerfile', '.tf', '.md', '.txt'
        ];

        const ext = path.extname(fileName).toLowerCase();
        const basename = path.basename(fileName).toLowerCase();

        // Check extension
        if (textExtensions.includes(ext)) return true;
        
        // Check specific filenames
        if (basename === 'dockerfile' || 
            basename === 'jenkinsfile' ||
            basename === 'makefile' ||
            basename.startsWith('.env') ||
            basename.includes('config')) {
            return true;
        }

        return false;
    }

    private async scanFile(filePath: string, rootPath: string): Promise<SecurityVulnerability[]> {
        const vulnerabilities: SecurityVulnerability[] = [];
        
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const lines = content.split('\n');
            const relativePath = path.relative(rootPath, filePath);

            // Scan for secrets
            for (const secretPattern of this.secretPatterns) {
                const matches = content.matchAll(secretPattern.pattern);
                
                for (const match of matches) {
                    const lineNumber = this.getLineNumber(content, match.index || 0);
                    
                    // Skip if it looks like a placeholder or example
                    if (this.isPlaceholder(match[0])) {
                        continue;
                    }
                    
                    vulnerabilities.push({
                        id: `secret-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                        title: `${secretPattern.name} Found`,
                        description: `Potential ${secretPattern.name} detected in source code. This could expose sensitive credentials.`,
                        severity: secretPattern.severity,
                        type: secretPattern.type,
                        file: relativePath,
                        line: lineNumber,
                        fix: 'Move this credential to environment variables or a secure vault'
                    });
                }
            }

            // Scan for configuration issues
            for (const configIssue of this.configurationIssues) {
                const matches = content.matchAll(configIssue.pattern);
                
                for (const match of matches) {
                    const lineNumber = this.getLineNumber(content, match.index || 0);
                    
                    vulnerabilities.push({
                        id: `config-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                        title: configIssue.name,
                        description: `Security configuration issue detected: ${configIssue.name}`,
                        severity: configIssue.severity,
                        type: configIssue.type,
                        file: relativePath,
                        line: lineNumber,
                        fix: configIssue.fix
                    });
                }
            }

            // Specific file type scans
            if (relativePath.includes('docker')) {
                vulnerabilities.push(...this.scanDockerfile(content, relativePath));
            }
            
            if (relativePath.includes('.tf')) {
                vulnerabilities.push(...this.scanTerraform(content, relativePath));
            }

        } catch (error) {
            console.warn(`Error scanning file ${filePath}:`, error);
        }

        return vulnerabilities;
    }

    private isPlaceholder(value: string): boolean {
        const placeholders = [
            'your_api_key_here',
            'replace_with_your',
            'example_key',
            'dummy_secret',
            'placeholder',
            'xxxxxxxx',
            '12345678',
            'abcdefgh',
            'test_key',
            'sample_token'
        ];

        const lowerValue = value.toLowerCase();
        return placeholders.some(placeholder => lowerValue.includes(placeholder));
    }

    private getLineNumber(content: string, index: number): number {
        return content.substring(0, index).split('\n').length;
    }

    private scanDockerfile(content: string, filePath: string): SecurityVulnerability[] {
        const vulnerabilities: SecurityVulnerability[] = [];
        const lines = content.split('\n');

        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            
            // Check for running as root
            if (trimmedLine.startsWith('USER root') || (!trimmedLine.includes('USER') && index === lines.length - 1)) {
                vulnerabilities.push({
                    id: `docker-root-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Container Running as Root',
                    description: 'Container may be running as root user, which poses security risks.',
                    severity: 'medium',
                    type: 'configuration',
                    file: filePath,
                    line: index + 1,
                    fix: 'Add USER instruction to run container as non-root user'
                });
            }

            // Check for latest tag
            if (trimmedLine.includes(':latest')) {
                vulnerabilities.push({
                    id: `docker-latest-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Using Latest Tag',
                    description: 'Using :latest tag can lead to unpredictable builds and security issues.',
                    severity: 'low',
                    type: 'configuration',
                    file: filePath,
                    line: index + 1,
                    fix: 'Use specific version tags instead of :latest'
                });
            }

            // Check for ADD instead of COPY
            if (trimmedLine.startsWith('ADD ') && !trimmedLine.includes('http')) {
                vulnerabilities.push({
                    id: `docker-add-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Using ADD Instead of COPY',
                    description: 'ADD instruction has additional features that could be exploited.',
                    severity: 'low',
                    type: 'configuration',
                    file: filePath,
                    line: index + 1,
                    fix: 'Use COPY instruction instead of ADD for local files'
                });
            }
        });

        return vulnerabilities;
    }

    private scanTerraform(content: string, filePath: string): SecurityVulnerability[] {
        const vulnerabilities: SecurityVulnerability[] = [];

        // Check for hardcoded credentials
        if (content.includes('access_key') || content.includes('secret_key')) {
            vulnerabilities.push({
                id: `tf-creds-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                title: 'Hardcoded AWS Credentials',
                description: 'AWS credentials should not be hardcoded in Terraform files.',
                severity: 'critical',
                type: 'secret',
                file: filePath,
                fix: 'Use AWS IAM roles or environment variables for credentials'
            });
        }

        // Check for overly permissive security groups
        if (content.includes('0.0.0.0/0') && content.includes('ingress')) {
            vulnerabilities.push({
                id: `tf-sg-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                title: 'Overly Permissive Security Group',
                description: 'Security group allows access from anywhere (0.0.0.0/0).',
                severity: 'high',
                type: 'configuration',
                file: filePath,
                fix: 'Restrict access to specific IP ranges or security groups'
            });
        }

        // Check for unencrypted S3 buckets
        if (content.includes('aws_s3_bucket') && !content.includes('server_side_encryption')) {
            vulnerabilities.push({
                id: `tf-s3-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                title: 'Unencrypted S3 Bucket',
                description: 'S3 bucket does not have server-side encryption enabled.',
                severity: 'medium',
                type: 'configuration',
                file: filePath,
                fix: 'Enable server-side encryption for S3 bucket'
            });
        }

        return vulnerabilities;
    }

    private async scanDependencies(rootPath: string): Promise<SecurityVulnerability[]> {
        const vulnerabilities: SecurityVulnerability[] = [];

        // Scan Node.js dependencies
        const packageJsonPath = path.join(rootPath, 'package.json');
        if (fs.existsSync(packageJsonPath)) {
            vulnerabilities.push(...await this.scanNodeDependencies(packageJsonPath));
        }

        // Scan Python dependencies
        const requirementsPath = path.join(rootPath, 'requirements.txt');
        if (fs.existsSync(requirementsPath)) {
            vulnerabilities.push(...await this.scanPythonDependencies(requirementsPath));
        }

        return vulnerabilities;
    }

    private async scanNodeDependencies(packageJsonPath: string): Promise<SecurityVulnerability[]> {
        const vulnerabilities: SecurityVulnerability[] = [];

        try {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

            // Known vulnerable packages (this would typically come from a vulnerability database)
            const knownVulnerabilities: Record<string, {
                versions: string[];
                cve: string;
                severity: 'high' | 'medium' | 'low';
                description: string;
            }> = {
                'lodash': {
                    versions: ['<4.17.12'],
                    cve: 'CVE-2019-10744',
                    severity: 'high' as const,
                    description: 'Prototype pollution vulnerability'
                },
                'express': {
                    versions: ['<4.17.1'],
                    cve: 'CVE-2019-5413',
                    severity: 'medium' as const,
                    description: 'Denial of service vulnerability'
                },
                'axios': {
                    versions: ['<0.21.1'],
                    cve: 'CVE-2020-28168',
                    severity: 'medium' as const,
                    description: 'Server-side request forgery vulnerability'
                }
            };

            for (const [depName, version] of Object.entries(allDeps)) {
                if (knownVulnerabilities[depName]) {
                    const vuln = knownVulnerabilities[depName];
                    vulnerabilities.push({
                        id: `dep-${depName}-${Date.now()}`,
                        title: `Vulnerable Dependency: ${depName}`,
                        description: `${vuln.description}. ${vuln.cve}`,
                        severity: vuln.severity,
                        type: 'dependency',
                        file: 'package.json',
                        fix: `Update ${depName} to a secure version`,
                        cweId: vuln.cve
                    });
                }
            }

        } catch (error) {
            console.warn('Error scanning Node.js dependencies:', error);
        }

        return vulnerabilities;
    }

    private async scanPythonDependencies(requirementsPath: string): Promise<SecurityVulnerability[]> {
        const vulnerabilities: SecurityVulnerability[] = [];

        try {
            const content = fs.readFileSync(requirementsPath, 'utf8');
            const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));

            // Known vulnerable Python packages
            const knownVulnerabilities: Record<string, {
                versions: string[];
                cve: string;
                severity: 'high' | 'medium' | 'low';
                description: string;
            }> = {
                'django': {
                    versions: ['<3.1.13'],
                    cve: 'CVE-2021-35042',
                    severity: 'medium' as const,
                    description: 'Potential SQL injection vulnerability'
                },
                'flask': {
                    versions: ['<1.1.4'],
                    cve: 'CVE-2021-23385',
                    severity: 'medium' as const,
                    description: 'Potential template injection vulnerability'
                },
                'requests': {
                    versions: ['<2.25.1'],
                    cve: 'CVE-2021-33503',
                    severity: 'low' as const,
                    description: 'Potential denial of service vulnerability'
                }
            };

            for (const line of lines) {
                const match = line.match(/^([^=<>!]+)/);
                if (match) {
                    const depName = match[1].trim();
                    if (knownVulnerabilities[depName]) {
                        const vuln = knownVulnerabilities[depName];
                        vulnerabilities.push({
                            id: `dep-${depName}-${Date.now()}`,
                            title: `Vulnerable Dependency: ${depName}`,
                            description: `${vuln.description}. ${vuln.cve}`,
                            severity: vuln.severity,
                            type: 'dependency',
                            file: 'requirements.txt',
                            fix: `Update ${depName} to a secure version`,
                            cweId: vuln.cve
                        });
                    }
                }
            }

        } catch (error) {
            console.warn('Error scanning Python dependencies:', error);
        }

        return vulnerabilities;
    }

    private async scanInfrastructureConfigs(rootPath: string): Promise<SecurityVulnerability[]> {
        const vulnerabilities: SecurityVulnerability[] = [];

        // Scan Kubernetes manifests
        const k8sFiles = await this.findKubernetesFiles(rootPath);
        for (const file of k8sFiles) {
            vulnerabilities.push(...this.scanKubernetesManifest(file, rootPath));
        }

        return vulnerabilities;
    }

    private async findKubernetesFiles(rootPath: string): Promise<string[]> {
        const k8sFiles: string[] = [];
        const files = await this.getFilesToScan(rootPath);

        for (const file of files) {
            if (file.endsWith('.yaml') || file.endsWith('.yml')) {
                try {
                    const content = fs.readFileSync(file, 'utf8');
                    if (content.includes('apiVersion') && content.includes('kind:')) {
                        k8sFiles.push(file);
                    }
                } catch (error) {
                    // Skip files that can't be read
                }
            }
        }

        return k8sFiles;
    }

    private scanKubernetesManifest(filePath: string, rootPath: string): SecurityVulnerability[] {
        const vulnerabilities: SecurityVulnerability[] = [];
        const relativePath = path.relative(rootPath, filePath);

        try {
            const content = fs.readFileSync(filePath, 'utf8');

            // Check for running as root
            if (content.includes('runAsUser: 0') || !content.includes('runAsUser')) {
                vulnerabilities.push({
                    id: `k8s-root-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Pod Running as Root',
                    description: 'Kubernetes pod may be running as root user.',
                    severity: 'medium',
                    type: 'configuration',
                    file: relativePath,
                    fix: 'Set securityContext.runAsUser to a non-root user ID'
                });
            }

            // Check for privileged containers
            if (content.includes('privileged: true')) {
                vulnerabilities.push({
                    id: `k8s-privileged-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Privileged Container',
                    description: 'Container is running in privileged mode, which grants access to host resources.',
                    severity: 'high',
                    type: 'configuration',
                    file: relativePath,
                    fix: 'Remove privileged: true or use specific capabilities instead'
                });
            }

            // Check for missing resource limits
            if (!content.includes('resources:') || !content.includes('limits:')) {
                vulnerabilities.push({
                    id: `k8s-limits-${Date.now()}-${Math.random().toString(36).substring(2)}`,
                    title: 'Missing Resource Limits',
                    description: 'Container does not have resource limits defined.',
                    severity: 'low',
                    type: 'configuration',
                    file: relativePath,
                    fix: 'Define CPU and memory limits for containers'
                });
            }

        } catch (error) {
            console.warn(`Error scanning Kubernetes manifest ${filePath}:`, error);
        }

        return vulnerabilities;
    }

    async scanSpecificFile(filePath: string): Promise<SecurityVulnerability[]> {
        const rootPath = path.dirname(filePath);
        return this.scanFile(filePath, rootPath);
    }

    async generateSecurityReport(vulnerabilities: SecurityVulnerability[]): Promise<string> {
        const critical = vulnerabilities.filter(v => v.severity === 'critical').length;
        const high = vulnerabilities.filter(v => v.severity === 'high').length;
        const medium = vulnerabilities.filter(v => v.severity === 'medium').length;
        const low = vulnerabilities.filter(v => v.severity === 'low').length;

        let report = `# Security Scan Report\n\n`;
        report += `**Total Issues Found:** ${vulnerabilities.length}\n\n`;
        report += `- 🔴 Critical: ${critical}\n`;
        report += `- 🟠 High: ${high}\n`;
        report += `- 🟡 Medium: ${medium}\n`;
        report += `- 🟢 Low: ${low}\n\n`;

        if (vulnerabilities.length === 0) {
            report += `✅ No security issues detected!\n`;
            return report;
        }

        report += `## Issues by Severity\n\n`;

        const severities = ['critical', 'high', 'medium', 'low'] as const;
        for (const severity of severities) {
            const issues = vulnerabilities.filter(v => v.severity === severity);
            if (issues.length === 0) continue;

            const emoji = severity === 'critical' ? '🔴' : severity === 'high' ? '🟠' : severity === 'medium' ? '🟡' : '🟢';
            report += `### ${emoji} ${severity.toUpperCase()} (${issues.length})\n\n`;

            for (const issue of issues) {
                report += `**${issue.title}**\n`;
                report += `- File: \`${issue.file || 'N/A'}\`${issue.line ? ` (Line ${issue.line})` : ''}\n`;
                report += `- Description: ${issue.description}\n`;
                if (issue.fix) {
                    report += `- Fix: ${issue.fix}\n`;
                }
                report += `\n`;
            }
        }

        return report;
    }
} 