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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const repoScanner_1 = require("./modules/repoScanner");
const pipelineGenerator_1 = require("./modules/pipelineGenerator");
const costAdvisor_1 = require("./modules/costAdvisor");
const securityScanner_1 = require("./modules/securityScanner");
const docWriter_1 = require("./modules/docWriter");
const DevOpsPanel_1 = require("./panels/DevOpsPanel");
const aiService_1 = require("./services/aiService");
let devOpsPanel;
function activate(context) {
    console.log('DevOps Advisor extension is now active!');
    // Initialize services
    const aiService = new aiService_1.AIService();
    const repoScanner = new repoScanner_1.RepoScanner();
    const pipelineGenerator = new pipelineGenerator_1.PipelineGenerator(aiService);
    const costAdvisor = new costAdvisor_1.CostAdvisor();
    const securityScanner = new securityScanner_1.SecurityScanner();
    const docWriter = new docWriter_1.DocWriter(aiService);
    // Register commands
    const analyzeCommand = vscode.commands.registerCommand('devopsAdvisor.analyze', async () => {
        await analyzeRepository(context, repoScanner, securityScanner, costAdvisor);
    });
    const generatePipelineCommand = vscode.commands.registerCommand('devopsAdvisor.generatePipeline', async () => {
        await generatePipeline(context, repoScanner, pipelineGenerator, docWriter);
    });
    const showPanelCommand = vscode.commands.registerCommand('devopsAdvisor.showPanel', () => {
        if (!devOpsPanel) {
            devOpsPanel = new DevOpsPanel_1.DevOpsPanel(context.extensionUri);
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
    context.subscriptions.push(analyzeCommand, generatePipelineCommand, showPanelCommand, scanSecurityCommand, analyzeCostsCommand);
}
exports.activate = activate;
async function analyzeRepository(context, repoScanner, securityScanner, costAdvisor) {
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
    }, async (progress) => {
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
                devOpsPanel = new DevOpsPanel_1.DevOpsPanel(context.extensionUri);
            }
            devOpsPanel.updateResults({
                repoAnalysis,
                securityResults,
                costAnalysis,
                timestamp: new Date().toISOString()
            });
            devOpsPanel.show();
            vscode.window.showInformationMessage('Repository analysis complete! Check the DevOps Panel for results.');
        }
        catch (error) {
            vscode.window.showErrorMessage(`Analysis failed: ${error}`);
        }
    });
}
async function generatePipeline(context, repoScanner, pipelineGenerator, docWriter) {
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
    }, async (progress) => {
        try {
            progress.report({ increment: 0, message: "Analyzing repository..." });
            const repoAnalysis = await repoScanner.scanRepository(workspacePath);
            progress.report({ increment: 40, message: "Generating pipeline configuration..." });
            const pipelineConfig = await pipelineGenerator.generatePipeline(repoAnalysis, pipelineType);
            progress.report({ increment: 80, message: "Generating documentation..." });
            const documentation = await docWriter.generatePipelineDocumentation(pipelineConfig, repoAnalysis);
            progress.report({ increment: 100, message: "Pipeline generated!" });
            // Show generated files and ask if user wants to save them
            const choice = await vscode.window.showInformationMessage('Pipeline configuration generated! Would you like to save it to your workspace?', 'Save Pipeline', 'Show Preview', 'Cancel');
            if (choice === 'Save Pipeline') {
                await savePipelineFiles(workspacePath, pipelineConfig, documentation, pipelineType);
            }
            else if (choice === 'Show Preview') {
                await showPipelinePreview(pipelineConfig, documentation);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`Pipeline generation failed: ${error}`);
        }
    });
}
async function scanSecurity(context, securityScanner) {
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
    }, async (progress) => {
        try {
            const results = await securityScanner.scanForVulnerabilities(workspacePath);
            if (!devOpsPanel) {
                devOpsPanel = new DevOpsPanel_1.DevOpsPanel(context.extensionUri);
            }
            devOpsPanel.updateSecurityResults(results);
            devOpsPanel.show();
            const criticalIssues = results.filter(r => r.severity === 'critical').length;
            const message = criticalIssues > 0
                ? `Security scan found ${criticalIssues} critical issues!`
                : 'Security scan completed successfully.';
            vscode.window.showInformationMessage(message);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Security scan failed: ${error}`);
        }
    });
}
async function analyzeCosts(context, costAdvisor, repoScanner) {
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
    }, async (progress) => {
        try {
            const repoAnalysis = await repoScanner.scanRepository(workspacePath);
            const costAnalysis = await costAdvisor.analyzeCosts(repoAnalysis);
            if (!devOpsPanel) {
                devOpsPanel = new DevOpsPanel_1.DevOpsPanel(context.extensionUri);
            }
            devOpsPanel.updateCostAnalysis(costAnalysis);
            devOpsPanel.show();
            vscode.window.showInformationMessage('Cost analysis completed! Check the DevOps Panel for recommendations.');
        }
        catch (error) {
            vscode.window.showErrorMessage(`Cost analysis failed: ${error}`);
        }
    });
}
async function savePipelineFiles(workspacePath, pipelineConfig, documentation, pipelineType) {
    try {
        const fs = require('fs');
        const path = require('path');
        let fileName;
        let subDir = '';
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
    }
    catch (error) {
        vscode.window.showErrorMessage(`Failed to save pipeline files: ${error}`);
    }
}
async function showPipelinePreview(pipelineConfig, documentation) {
    // Create a new document with the pipeline configuration
    const doc = await vscode.workspace.openTextDocument({
        content: pipelineConfig,
        language: 'yaml'
    });
    await vscode.window.showTextDocument(doc);
}
function deactivate() {
    if (devOpsPanel) {
        devOpsPanel.dispose();
    }
}
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map