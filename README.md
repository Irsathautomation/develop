# Intelligent DevOps Pipeline Advisor

🚀 An AI-powered VS Code extension that analyzes your repository, generates optimized CI/CD pipelines, provides cost analysis, and identifies security vulnerabilities.

## Features

### 🔍 **Repository Analysis**
- Automatically detects tech stack, languages, and frameworks
- Identifies deployment targets and infrastructure components
- Analyzes project structure and dependencies
- Provides comprehensive project insights

### ⚡ **AI-Powered Pipeline Generation**
- Generates optimized CI/CD configurations for:
  - GitHub Actions
  - Jenkins
  - AWS CodePipeline
  - GitLab CI
- Includes best practices for testing, security, and deployment
- Customized based on your specific tech stack

### 💰 **Cloud Cost Analysis**
- Estimates monthly cloud infrastructure costs
- Provides cost optimization recommendations
- Supports AWS, GCP, and Azure
- Identifies potential savings opportunities

### 🔒 **Security Scanning**
- Detects secrets and credentials in code
- Identifies vulnerable dependencies
- Scans infrastructure configurations
- Provides actionable security fixes

### 📝 **AI Documentation Generation**
- Creates comprehensive project documentation
- Generates pipeline explanations
- Provides setup and deployment guides
- Includes troubleshooting sections

## Quick Start

### Prerequisites
- Node.js 14 or higher
- VS Code 1.74.0 or higher
- OpenAI API key (for AI features)

### Installation

1. Install the extension from the VS Code Marketplace
2. Open your project in VS Code
3. Configure your OpenAI API key:
   - Go to Settings → Extensions → DevOps Advisor
   - Set your OpenAI API key

### Basic Usage

1. **Open DevOps Panel**: 
   - Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
   - Type "DevOps Advisor: Show DevOps Panel"

2. **Analyze Repository**:
   - Click "Refresh Analysis" in the DevOps panel
   - Or use command palette: "DevOps Advisor: Analyze Repository"

3. **Generate Pipeline**:
   - Click "Generate Pipeline" in the panel
   - Or use command palette: "DevOps Advisor: Generate CI/CD Pipeline"
   - Choose your preferred platform (GitHub Actions, Jenkins, etc.)

## Configuration

### OpenAI API Key
The extension uses OpenAI's GPT-4 for intelligent analysis and generation. Configure your API key in VS Code settings:

```json
{
  "devopsAdvisor.openaiApiKey": "your-openai-api-key-here"
}
```

### Other Settings
```json
{
  "devopsAdvisor.awsRegion": "us-east-1",
  "devopsAdvisor.gcpProjectId": "your-gcp-project",
  "devopsAdvisor.enableSecurityScan": true
}
```

## Supported Technologies

### Languages
- JavaScript/TypeScript
- Python
- Java
- C#
- Go
- Rust
- PHP
- Ruby
- And more...

### Frameworks
- React, Vue.js, Angular
- Express, FastAPI, Django
- Spring Boot, .NET Core
- And many others...

### Cloud Platforms
- AWS (EC2, RDS, S3, Lambda, etc.)
- Google Cloud Platform
- Microsoft Azure

### CI/CD Platforms
- GitHub Actions
- Jenkins
- AWS CodePipeline
- GitLab CI/CD
- Azure DevOps

## Commands

| Command | Description |
|---------|-------------|
| `DevOps Advisor: Analyze Repository` | Performs comprehensive repository analysis |
| `DevOps Advisor: Generate CI/CD Pipeline` | Creates optimized pipeline configuration |
| `DevOps Advisor: Show DevOps Panel` | Opens the main analysis panel |
| `DevOps Advisor: Security Scan` | Runs security vulnerability scan |
| `DevOps Advisor: Analyze Cloud Costs` | Estimates infrastructure costs |

## Example Output

### Generated GitHub Actions Pipeline
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
    - run: npm ci
    - run: npm run lint
    - run: npm test
    - run: npm run build
```

### Security Analysis Results
- 🔴 **Critical**: AWS credentials found in source code
- 🟠 **High**: Vulnerable dependency: lodash@4.17.11
- 🟡 **Medium**: Debug mode enabled in production config
- 🟢 **Low**: Missing security headers

### Cost Analysis
- **Total Monthly Cost**: $127.50
- **Optimization Potential**: Save $38.25/month (30%)
- **Top Recommendation**: Use reserved instances for predictable workloads

## Privacy & Security

- Your code analysis is performed locally
- Only high-level project metadata is sent to OpenAI
- No sensitive code or credentials are transmitted
- Security scanning is performed locally

## Troubleshooting

### Common Issues

**Extension not working?**
- Ensure you have a valid OpenAI API key configured
- Check that you're in a workspace folder (not just a single file)
- Verify your internet connection for AI features

**Analysis taking too long?**
- Large repositories may take several minutes to analyze
- Consider excluding unnecessary directories (node_modules, .git, etc.)

**Pipeline generation failed?**
- Check your OpenAI API key and quota
- Ensure your project has recognizable structure and files
- Try again with a smaller, more focused project

### Support

- [GitHub Issues](https://github.com/your-repo/intelligent-devops-advisor/issues)
- [Documentation](https://github.com/your-repo/intelligent-devops-advisor/wiki)
- [Feature Requests](https://github.com/your-repo/intelligent-devops-advisor/discussions)

## Roadmap

- [ ] Integration with more CI/CD platforms (CircleCI, Travis CI)
- [ ] Enhanced Terraform and Kubernetes support
- [ ] Real-time cost monitoring integrations
- [ ] Custom security rule configurations
- [ ] Team collaboration features
- [ ] Integration with popular cloud cost management tools

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with TypeScript and the VS Code Extension API
- Powered by OpenAI GPT-4 for intelligent analysis
- Inspired by the DevOps community's need for automation
- Thanks to all contributors and users for their feedback

---

**Made with ❤️ for the DevOps community** 