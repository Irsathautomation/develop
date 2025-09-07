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
exports.DevOpsPanel = void 0;
const vscode = __importStar(require("vscode"));
class DevOpsPanel {
    static createOrShow(extensionUri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        if (DevOpsPanel.currentPanel) {
            DevOpsPanel.currentPanel._panel.reveal(column);
            return;
        }
        DevOpsPanel.currentPanel = new DevOpsPanel(extensionUri);
    }
    constructor(extensionUri) {
        this._disposables = [];
        this._currentResults = null;
        this._extensionUri = extensionUri;
        this._panel = vscode.window.createWebviewPanel('devopsAdvisor', 'DevOps Advisor', vscode.ViewColumn.Two, {
            enableScripts: true,
            retainContextWhenHidden: true,
            localResourceRoots: [extensionUri]
        });
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._panel.webview.html = this._getHtmlForWebview();
        this._panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'refreshAnalysis':
                    vscode.commands.executeCommand('devopsAdvisor.analyze');
                    break;
                case 'generatePipeline':
                    vscode.commands.executeCommand('devopsAdvisor.generatePipeline');
                    break;
                case 'exportResults':
                    this.exportResults();
                    break;
                case 'fixVulnerability':
                    this.fixVulnerability(message.vulnerability);
                    break;
                case 'applyCostOptimization':
                    this.applyCostOptimization(message.optimization);
                    break;
            }
        }, null, this._disposables);
    }
    show() {
        this._panel.reveal(vscode.ViewColumn.Two);
    }
    updateResults(results) {
        this._currentResults = results;
        this._panel.webview.postMessage({
            command: 'updateResults',
            results: results
        });
    }
    updateSecurityResults(vulnerabilities) {
        this._panel.webview.postMessage({
            command: 'updateSecurity',
            vulnerabilities: vulnerabilities
        });
    }
    updateCostAnalysis(costAnalysis) {
        this._panel.webview.postMessage({
            command: 'updateCosts',
            costAnalysis: costAnalysis
        });
    }
    async exportResults() {
        if (!this._currentResults) {
            vscode.window.showWarningMessage('No analysis results to export');
            return;
        }
        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('devops-analysis-results.json'),
            filters: {
                'JSON': ['json'],
                'Markdown': ['md']
            }
        });
        if (uri) {
            try {
                let content;
                if (uri.path.endsWith('.md')) {
                    content = this.generateMarkdownReport(this._currentResults);
                }
                else {
                    content = JSON.stringify(this._currentResults, null, 2);
                }
                await vscode.workspace.fs.writeFile(uri, Buffer.from(content, 'utf8'));
                vscode.window.showInformationMessage(`Results exported to ${uri.path}`);
            }
            catch (error) {
                vscode.window.showErrorMessage(`Failed to export results: ${error}`);
            }
        }
    }
    generateMarkdownReport(results) {
        let report = `# DevOps Analysis Report\n\n`;
        report += `**Generated:** ${new Date(results.timestamp).toLocaleString()}\n`;
        report += `**Project:** ${results.repoAnalysis.projectName}\n\n`;
        // Project Overview
        report += `## Project Overview\n\n`;
        report += `- **Languages:** ${results.repoAnalysis.techStack.languages.join(', ')}\n`;
        report += `- **Frameworks:** ${results.repoAnalysis.techStack.frameworks.join(', ')}\n`;
        report += `- **Files:** ${results.repoAnalysis.size.files}\n`;
        report += `- **Lines of Code:** ${results.repoAnalysis.size.linesOfCode.toLocaleString()}\n\n`;
        // Security Results
        if (results.securityResults.length > 0) {
            report += `## Security Analysis\n\n`;
            const critical = results.securityResults.filter(v => v.severity === 'critical').length;
            const high = results.securityResults.filter(v => v.severity === 'high').length;
            const medium = results.securityResults.filter(v => v.severity === 'medium').length;
            const low = results.securityResults.filter(v => v.severity === 'low').length;
            report += `**Issues Found:** ${results.securityResults.length}\n`;
            report += `- 🔴 Critical: ${critical}\n`;
            report += `- 🟠 High: ${high}\n`;
            report += `- 🟡 Medium: ${medium}\n`;
            report += `- 🟢 Low: ${low}\n\n`;
            if (critical > 0 || high > 0) {
                report += `### Critical and High Severity Issues\n\n`;
                results.securityResults
                    .filter(v => v.severity === 'critical' || v.severity === 'high')
                    .forEach(vuln => {
                    const emoji = vuln.severity === 'critical' ? '🔴' : '🟠';
                    report += `${emoji} **${vuln.title}**\n`;
                    report += `- File: \`${vuln.file || 'N/A'}\`${vuln.line ? ` (Line ${vuln.line})` : ''}\n`;
                    report += `- Description: ${vuln.description}\n`;
                    if (vuln.fix) {
                        report += `- Fix: ${vuln.fix}\n`;
                    }
                    report += `\n`;
                });
            }
        }
        // Cost Analysis
        if (results.costAnalysis) {
            report += `## Cost Analysis\n\n`;
            report += `**Estimated Monthly Cost:** $${results.costAnalysis.totalEstimatedMonthlyCost}\n`;
            report += `**Provider:** ${results.costAnalysis.provider.toUpperCase()}\n\n`;
            if (results.costAnalysis.breakdown.length > 0) {
                report += `### Cost Breakdown\n\n`;
                report += `| Service | Category | Monthly Cost |\n`;
                report += `|---------|----------|-------------|\n`;
                results.costAnalysis.breakdown.forEach(item => {
                    report += `| ${item.service} | ${item.category} | $${item.monthlyCost} |\n`;
                });
                report += `\n`;
            }
            if (results.costAnalysis.optimizations.length > 0) {
                report += `### Cost Optimization Recommendations\n\n`;
                results.costAnalysis.optimizations.forEach(opt => {
                    const emoji = opt.impact === 'high' ? '🔥' : opt.impact === 'medium' ? '🟡' : '🟢';
                    report += `${emoji} **${opt.title}** (${opt.impact} impact)\n`;
                    report += `- Potential Saving: $${opt.potentialSaving}/month\n`;
                    report += `- ${opt.description}\n`;
                    report += `- Implementation: ${opt.implementation}\n\n`;
                });
            }
        }
        return report;
    }
    async fixVulnerability(vulnerability) {
        if (!vulnerability.file) {
            vscode.window.showWarningMessage('Cannot fix vulnerability: no file specified');
            return;
        }
        try {
            const document = await vscode.workspace.openTextDocument(vulnerability.file);
            await vscode.window.showTextDocument(document);
            if (vulnerability.line) {
                const editor = vscode.window.activeTextEditor;
                if (editor) {
                    const line = Math.max(0, vulnerability.line - 1);
                    const position = new vscode.Position(line, 0);
                    editor.selection = new vscode.Selection(position, position);
                    editor.revealRange(new vscode.Range(position, position));
                }
            }
            if (vulnerability.fix) {
                vscode.window.showInformationMessage(`Recommended fix: ${vulnerability.fix}`, 'Apply Fix').then(selection => {
                    if (selection === 'Apply Fix') {
                        // Here you could implement automatic fixes for common vulnerabilities
                        vscode.window.showInformationMessage('Automatic fix implementation coming soon!');
                    }
                });
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to open file: ${error}`);
        }
    }
    async applyCostOptimization(optimization) {
        const choice = await vscode.window.showInformationMessage(`Apply cost optimization: ${optimization.title}?\n\nPotential saving: $${optimization.potentialSaving}/month`, 'Learn More', 'Apply', 'Cancel');
        switch (choice) {
            case 'Learn More':
                vscode.env.openExternal(vscode.Uri.parse('https://docs.aws.amazon.com/cost-management/'));
                break;
            case 'Apply':
                vscode.window.showInformationMessage(`To apply this optimization: ${optimization.implementation}`, 'Got it');
                break;
        }
    }
    _getHtmlForWebview() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevOps Advisor</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            padding: 20px;
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
        }
        
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 1px solid var(--vscode-panel-border);
        }
        
        .actions {
            display: flex;
            gap: 10px;
        }
        
        .btn {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
        }
        
        .btn:hover {
            background: var(--vscode-button-hoverBackground);
        }
        
        .btn-secondary {
            background: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        
        .btn-secondary:hover {
            background: var(--vscode-button-secondaryHoverBackground);
        }
        
        .section {
            margin-bottom: 30px;
            padding: 15px;
            border: 1px solid var(--vscode-panel-border);
            border-radius: 6px;
        }
        
        .section h2 {
            margin-top: 0;
            color: var(--vscode-textLink-foreground);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: bold;
        }
        
        .badge-critical { background: #f85149; color: white; }
        .badge-high { background: #fd7e14; color: white; }
        .badge-medium { background: #ffc107; color: black; }
        .badge-low { background: #28a745; color: white; }
        
        .metric {
            display: inline-block;
            margin: 5px 10px 5px 0;
            padding: 8px 12px;
            background: var(--vscode-badge-background);
            color: var(--vscode-badge-foreground);
            border-radius: 4px;
            font-size: 12px;
        }
        
        .vulnerability-item {
            border-left: 4px solid;
            padding: 10px;
            margin: 10px 0;
            background: var(--vscode-textBlockQuote-background);
        }
        
        .vulnerability-critical { border-left-color: #f85149; }
        .vulnerability-high { border-left-color: #fd7e14; }
        .vulnerability-medium { border-left-color: #ffc107; }
        .vulnerability-low { border-left-color: #28a745; }
        
        .cost-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid var(--vscode-panel-border);
        }
        
        .cost-item:last-child {
            border-bottom: none;
        }
        
        .optimization-item {
            padding: 12px;
            margin: 8px 0;
            background: var(--vscode-textBlockQuote-background);
            border-radius: 4px;
            border-left: 4px solid var(--vscode-textLink-foreground);
        }
        
        .tech-stack {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin: 10px 0;
        }
        
        .tech-badge {
            padding: 4px 8px;
            background: var(--vscode-textLink-foreground);
            color: var(--vscode-textLink-activeForeground);
            border-radius: 12px;
            font-size: 11px;
        }
        
        .loading {
            text-align: center;
            padding: 40px;
            color: var(--vscode-descriptionForeground);
        }
        
        .empty-state {
            text-align: center;
            padding: 40px;
            color: var(--vscode-descriptionForeground);
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin: 15px 0;
        }
        
        .card {
            padding: 15px;
            border: 1px solid var(--vscode-panel-border);
            border-radius: 6px;
            background: var(--vscode-editor-background);
        }
        
        .card h3 {
            margin-top: 0;
            margin-bottom: 10px;
            font-size: 14px;
        }
        
        .progress-bar {
            width: 100%;
            height: 6px;
            background: var(--vscode-progressBar-background);
            border-radius: 3px;
            margin: 8px 0;
        }
        
        .progress-fill {
            height: 100%;
            background: var(--vscode-progressBar-foreground);
            border-radius: 3px;
            transition: width 0.3s ease;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔧 DevOps Advisor</h1>
        <div class="actions">
            <button class="btn" onclick="refreshAnalysis()">🔄 Refresh Analysis</button>
            <button class="btn" onclick="generatePipeline()">⚡ Generate Pipeline</button>
            <button class="btn btn-secondary" onclick="exportResults()">💾 Export Results</button>
        </div>
    </div>

    <div id="content">
        <div class="empty-state">
            <h2>Welcome to DevOps Advisor! 🚀</h2>
            <p>Click "Refresh Analysis" to analyze your repository and get AI-powered DevOps recommendations.</p>
            <button class="btn" onclick="refreshAnalysis()">Start Analysis</button>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        
        let currentResults = null;

        function refreshAnalysis() {
            vscode.postMessage({ command: 'refreshAnalysis' });
            showLoading();
        }

        function generatePipeline() {
            vscode.postMessage({ command: 'generatePipeline' });
        }

        function exportResults() {
            vscode.postMessage({ command: 'exportResults' });
        }

        function fixVulnerability(vulnerability) {
            vscode.postMessage({ 
                command: 'fixVulnerability', 
                vulnerability: vulnerability 
            });
        }

        function applyCostOptimization(optimization) {
            vscode.postMessage({ 
                command: 'applyCostOptimization', 
                optimization: optimization 
            });
        }

        function showLoading() {
            document.getElementById('content').innerHTML = 
                '<div class="loading"><h2>🔍 Analyzing Repository...</h2><p>Please wait while we scan your project.</p></div>';
        }

        function updateResults(results) {
            currentResults = results;
            renderResults(results);
        }

        function renderResults(results) {
            const content = document.getElementById('content');
            
            let html = '<div class="grid">';
            
            // Project Overview Card
            html += '<div class="card">';
            html += '<h3>📊 Project Overview</h3>';
            html += \`<div><strong>\${results.repoAnalysis.projectName}</strong></div>\`;
            html += \`<div class="metric">Files: \${results.repoAnalysis.size.files}</div>\`;
            html += \`<div class="metric">LOC: \${results.repoAnalysis.size.linesOfCode.toLocaleString()}</div>\`;
            html += \`<div class="metric">Size: \${formatFileSize(results.repoAnalysis.size.totalSize)}</div>\`;
            html += '</div>';
            
            // Tech Stack Card
            html += '<div class="card">';
            html += '<h3>🛠️ Technology Stack</h3>';
            html += '<div class="tech-stack">';
            results.repoAnalysis.techStack.languages.forEach(lang => {
                html += \`<span class="tech-badge">\${lang}</span>\`;
            });
            results.repoAnalysis.techStack.frameworks.forEach(framework => {
                html += \`<span class="tech-badge">\${framework}</span>\`;
            });
            html += '</div>';
            html += '</div>';
            
            // Security Overview Card
            html += '<div class="card">';
            html += '<h3>🔒 Security Status</h3>';
            const critical = results.securityResults.filter(v => v.severity === 'critical').length;
            const high = results.securityResults.filter(v => v.severity === 'high').length;
            const medium = results.securityResults.filter(v => v.severity === 'medium').length;
            const low = results.securityResults.filter(v => v.severity === 'low').length;
            
            html += \`<div class="metric">Total Issues: \${results.securityResults.length}</div>\`;
            if (critical > 0) html += \`<span class="badge badge-critical">\${critical} Critical</span> \`;
            if (high > 0) html += \`<span class="badge badge-high">\${high} High</span> \`;
            if (medium > 0) html += \`<span class="badge badge-medium">\${medium} Medium</span> \`;
            if (low > 0) html += \`<span class="badge badge-low">\${low} Low</span>\`;
            html += '</div>';
            
            // Cost Overview Card  
            if (results.costAnalysis) {
                html += '<div class="card">';
                html += '<h3>💰 Cost Analysis</h3>';
                html += \`<div class="metric">Monthly: $\${results.costAnalysis.totalEstimatedMonthlyCost}</div>\`;
                html += \`<div class="metric">Provider: \${results.costAnalysis.provider.toUpperCase()}</div>\`;
                html += \`<div class="metric">Optimizations: \${results.costAnalysis.optimizations.length}</div>\`;
                html += '</div>';
            }
            
            html += '</div>';
            
            // Detailed Sections
            if (results.securityResults.length > 0) {
                html += renderSecuritySection(results.securityResults);
            }
            
            if (results.costAnalysis) {
                html += renderCostSection(results.costAnalysis);
            }
            
            content.innerHTML = html;
        }

        function renderSecuritySection(vulnerabilities) {
            let html = '<div class="section">';
            html += '<h2>🔒 Security Vulnerabilities</h2>';
            
            vulnerabilities.forEach(vuln => {
                html += \`<div class="vulnerability-item vulnerability-\${vuln.severity}">\`;
                html += \`<div style="display: flex; justify-content: space-between; align-items: center;">\`;
                html += \`<strong>\${vuln.title}</strong>\`;
                html += \`<span class="badge badge-\${vuln.severity}">\${vuln.severity.toUpperCase()}</span>\`;
                html += \`</div>\`;
                html += \`<p>\${vuln.description}</p>\`;
                if (vuln.file) {
                    html += \`<small>📁 \${vuln.file}\${vuln.line ? \` (Line \${vuln.line})\` : ''}</small><br>\`;
                }
                if (vuln.fix) {
                    html += \`<small>💡 <strong>Fix:</strong> \${vuln.fix}</small><br>\`;
                }
                html += \`<button class="btn btn-secondary" onclick="fixVulnerability(\${JSON.stringify(vuln).replace(/"/g, '&quot;')})">🔧 Fix</button>\`;
                html += \`</div>\`;
            });
            
            html += '</div>';
            return html;
        }

        function renderCostSection(costAnalysis) {
            let html = '<div class="section">';
            html += '<h2>💰 Cost Analysis</h2>';
            
            html += \`<div class="metric">Total Monthly Cost: <strong>$\${costAnalysis.totalEstimatedMonthlyCost}</strong></div>\`;
            
            if (costAnalysis.breakdown.length > 0) {
                html += '<h3>Cost Breakdown</h3>';
                costAnalysis.breakdown.forEach(item => {
                    html += '<div class="cost-item">';
                    html += \`<div><strong>\${item.service}</strong><br><small>\${item.category}</small></div>\`;
                    html += \`<div><strong>$\${item.monthlyCost}</strong></div>\`;
                    html += '</div>';
                });
            }
            
            if (costAnalysis.optimizations.length > 0) {
                html += '<h3>💡 Cost Optimization Recommendations</h3>';
                costAnalysis.optimizations.forEach(opt => {
                    html += '<div class="optimization-item">';
                    html += \`<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">\`;
                    html += \`<strong>\${opt.title}</strong>\`;
                    html += \`<span style="color: #28a745; font-weight: bold;">-$\${opt.potentialSaving}/mo</span>\`;
                    html += \`</div>\`;
                    html += \`<p>\${opt.description}</p>\`;
                    html += \`<small><strong>Implementation:</strong> \${opt.implementation}</small><br><br>\`;
                    html += \`<button class="btn btn-secondary" onclick="applyCostOptimization(\${JSON.stringify(opt).replace(/"/g, '&quot;')})">Apply Optimization</button>\`;
                    html += '</div>';
                });
            }
            
            html += '</div>';
            return html;
        }

        function formatFileSize(bytes) {
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            if (bytes === 0) return '0 Bytes';
            const i = Math.floor(Math.log(bytes) / Math.log(1024));
            return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
        }

        // Listen for messages from the extension
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.command) {
                case 'updateResults':
                    updateResults(message.results);
                    break;
                case 'updateSecurity':
                    // Update only security section
                    break;
                case 'updateCosts':
                    // Update only cost section
                    break;
            }
        });
    </script>
</body>
</html>`;
    }
    dispose() {
        DevOpsPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}
exports.DevOpsPanel = DevOpsPanel;
//# sourceMappingURL=DevOpsPanel.js.map