import * as vscode from 'vscode';
import { RepoScanner } from './modules/repoScanner';
import { PipelineGenerator } from './modules/pipelineGenerator';
import { CostAdvisor } from './modules/costAdvisor';
import { SecurityScanner } from './modules/securityScanner';
import { DocWriter } from './modules/docWriter';
import { DevOpsPanel } from './panels/DevOpsPanel';
import { AIService } from './services/aiService';

let devOpsPanel: DevOpsPanel | undefined;

export function activate(context: vscode.ExtensionContext) {
    console.log('DevOps Advisor extension is now active!');

    // Initialize services
    const aiService = new AIService();
    const repoScanner = new RepoScanner();
    const pipelineGenerator = new PipelineGenerator(aiService);
    const costAdvisor = new CostAdvisor();
    const securityScanner = new SecurityScanner();
    const docWriter = new DocWriter(aiService);

    // Register commands
    const analyzeCommand = vscode.commands.registerCommand('devopsAdvisor.analyze', async () => {
        await analyzeRepository(context, repoScanner, securityScanner, costAdvisor);
    });

    const generatePipelineCommand = vscode.commands.registerCommand('devopsAdvisor.generatePipeline', async () => {
        await generatePipeline(context, repoScanner, pipelineGenerator, docWriter);
    });

    const showPanelCommand = vscode.commands.registerCommand('devopsAdvisor.showPanel', () => {
        if (!devOpsPanel) {
            devOpsPanel = new DevOpsPanel(context.extensionUri);
        }
        devOpsPanel.show();
    });

    const scanSecurityCommand = vscode.commands.registerCommand('devopsAdvisor.scanSecurity', async () => {
        await scanSecurity(context, securityScanner);
    });

    const analyzeCostsCommand = vscode.commands.registerCommand('devopsAdvisor.analyzeCosts', async () => {
        await analyzeCosts(context, costAdvisor, repoScanner);
    });

    // Set context for views
    vscode.commands.executeCommand('setContext', 'devopsAdvisorActive', true);

    context.subscriptions.push(
        analyzeCommand,
        generatePipelineCommand,
        showPanelCommand,
        scanSecurityCommand,
        analyzeCostsCommand
    );
}

async function analyzeRepository(
    context: vscode.ExtensionContext,
    repoScanner: RepoScanner,
    securityScanner: SecurityScanner,
    costAdvisor: CostAdvisor
) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        vscode.window.showErrorMessage('No workspace folder is open');
        return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Analyzing Repository",
        cancellable: false
    }, async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
        try {
            progress.report({ increment: 0, message: "Scanning repository structure..." });
            const repoAnalysis = await repoScanner.scanRepository(workspacePath);
            
            progress.report({ increment: 30, message: "Running security scan..." });
            const securityResults = await securityScanner.scanForVulnerabilities(workspacePath);
            
            progress.report({ increment: 60, message: "Analyzing cloud costs..." });
            const costAnalysis = await costAdvisor.analyzeCosts(repoAnalysis);
            
            progress.report({ increment: 100, message: "Analysis complete!" });

            // Show results in panel
            if (!devOpsPanel) {
                devOpsPanel = new DevOpsPanel(context.extensionUri);
            }
            
            devOpsPanel.updateResults({
                repoAnalysis,
                securityResults,
                costAnalysis,
                timestamp: new Date().toISOString()
            });
            
            devOpsPanel.show();
            
            vscode.window.showInformationMessage('Repository analysis complete! Check the DevOps Panel for results.');
        } catch (error) {
            vscode.window.showErrorMessage(`Analysis failed: ${error}`);
        }
    });
}

async function generatePipeline(
    context: vscode.ExtensionContext,
    repoScanner: RepoScanner,
    pipelineGenerator: PipelineGenerator,
    docWriter: DocWriter
) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        vscode.window.showErrorMessage('No workspace folder is open');
        return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    
    // Let user choose pipeline type
    const pipelineType = await vscode.window.showQuickPick([
        'GitHub Actions',
        'Jenkins',
        'AWS CodePipeline',
        'GitLab CI'
    ], {
        placeHolder: 'Select pipeline type to generate'
    });

    if (!pipelineType) {
        return;
    }

    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Generating Pipeline",
        cancellable: false
    }, async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
        try {
            progress.report({ increment: 0, message: "Analyzing repository..." });
            const repoAnalysis = await repoScanner.scanRepository(workspacePath);
            
            progress.report({ increment: 40, message: "Generating pipeline configuration..." });
            const pipelineConfig = await pipelineGenerator.generatePipeline(repoAnalysis, pipelineType);
            
            progress.report({ increment: 80, message: "Generating documentation..." });
            const documentation = await docWriter.generatePipelineDocumentation(pipelineConfig, repoAnalysis);
            
            progress.report({ increment: 100, message: "Pipeline generated!" });

            // Show generated files and ask if user wants to save them
            const choice = await vscode.window.showInformationMessage(
                'Pipeline configuration generated! Would you like to save it to your workspace?',
                'Save Pipeline',
                'Show Preview',
                'Cancel'
            );

            if (choice === 'Save Pipeline') {
                await savePipelineFiles(workspacePath, pipelineConfig, documentation, pipelineType);
            } else if (choice === 'Show Preview') {
                await showPipelinePreview(pipelineConfig, documentation);
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Pipeline generation failed: ${error}`);
        }
    });
}

async function scanSecurity(context: vscode.ExtensionContext, securityScanner: SecurityScanner) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        vscode.window.showErrorMessage('No workspace folder is open');
        return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Running Security Scan",
        cancellable: false
    }, async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
        try {
            const results = await securityScanner.scanForVulnerabilities(workspacePath);
            
            if (!devOpsPanel) {
                devOpsPanel = new DevOpsPanel(context.extensionUri);
            }
            
            devOpsPanel.updateSecurityResults(results);
            devOpsPanel.show();
            
            const criticalIssues = results.filter(r => r.severity === 'critical').length;
            const message = criticalIssues > 0 
                ? `Security scan found ${criticalIssues} critical issues!`
                : 'Security scan completed successfully.';
                
            vscode.window.showInformationMessage(message);
        } catch (error) {
            vscode.window.showErrorMessage(`Security scan failed: ${error}`);
        }
    });
}

async function analyzeCosts(
    context: vscode.ExtensionContext,
    costAdvisor: CostAdvisor,
    repoScanner: RepoScanner
) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        vscode.window.showErrorMessage('No workspace folder is open');
        return;
    }

    const workspacePath = workspaceFolders[0].uri.fsPath;
    
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: "Analyzing Cloud Costs",
        cancellable: false
    }, async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
        try {
            const repoAnalysis = await repoScanner.scanRepository(workspacePath);
            const costAnalysis = await costAdvisor.analyzeCosts(repoAnalysis);
            
            if (!devOpsPanel) {
                devOpsPanel = new DevOpsPanel(context.extensionUri);
            }
            
            devOpsPanel.updateCostAnalysis(costAnalysis);
            devOpsPanel.show();
            
            vscode.window.showInformationMessage('Cost analysis completed! Check the DevOps Panel for recommendations.');
        } catch (error) {
            vscode.window.showErrorMessage(`Cost analysis failed: ${error}`);
        }
    });
}

async function savePipelineFiles(
    workspacePath: string,
    pipelineConfig: any,
    documentation: string,
    pipelineType: string
) {
    try {
        const fs = require('fs');
        const path = require('path');

        let fileName: string;
        let subDir: string = '';

        switch (pipelineType) {
            case 'GitHub Actions':
                subDir = '.github/workflows';
                fileName = 'ci-cd.yml';
                break;
            case 'Jenkins':
                fileName = 'Jenkinsfile';
                break;
            case 'AWS CodePipeline':
                fileName = 'buildspec.yml';
                break;
            case 'GitLab CI':
                fileName = '.gitlab-ci.yml';
                break;
            default:
                fileName = 'pipeline.yml';
        }

        // Create directory if needed
        if (subDir) {
            const fullSubDir = path.join(workspacePath, subDir);
            if (!fs.existsSync(fullSubDir)) {
                fs.mkdirSync(fullSubDir, { recursive: true });
            }
        }

        // Save pipeline file
        const pipelineFilePath = path.join(workspacePath, subDir, fileName);
        fs.writeFileSync(pipelineFilePath, pipelineConfig);

        // Save documentation
        const docsDir = path.join(workspacePath, 'docs');
        if (!fs.existsSync(docsDir)) {
            fs.mkdirSync(docsDir);
        }
        const docFilePath = path.join(docsDir, 'pipeline-documentation.md');
        fs.writeFileSync(docFilePath, documentation);

        vscode.window.showInformationMessage(`Pipeline saved to ${pipelineFilePath}`);
        
        // Open the generated file
        const document = await vscode.workspace.openTextDocument(pipelineFilePath);
        await vscode.window.showTextDocument(document);
        
    } catch (error) {
        vscode.window.showErrorMessage(`Failed to save pipeline files: ${error}`);
    }
}

async function showPipelinePreview(pipelineConfig: any, documentation: string) {
    // Create a new document with the pipeline configuration
    const doc = await vscode.workspace.openTextDocument({
        content: pipelineConfig,
        language: 'yaml'
    });
    await vscode.window.showTextDocument(doc);
}

export function deactivate() {
    if (devOpsPanel) {
        devOpsPanel.dispose();
    }
} 