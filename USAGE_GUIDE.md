# 📋 Intelligent DevOps Pipeline Advisor - Usage Guide

## 🚀 Quick Start Guide

### Prerequisites
- **VS Code**: Version 1.74.0 or higher
- **Node.js**: Version 14 or higher
- **OpenAI API Key**: For AI-powered features (get one at https://platform.openai.com/api-keys)

---

## 📦 Installation & Setup

### Step 1: Install the Extension

#### Option A: From VS Code Marketplace (When Published)
1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X`)
3. Search for "Intelligent DevOps Pipeline Advisor"
4. Click **Install**

#### Option B: Install from Source (Current)
1. Clone/download this project
2. Open terminal in project directory
3. Run: `npm install`
4. Run: `npm run compile`
5. Press `F5` to launch Extension Development Host

### Step 2: Configure OpenAI API Key
1. Open VS Code Settings (`Ctrl + ,`)
2. Search for "DevOps Advisor"
3. Enter your OpenAI API key in `devopsAdvisor.openaiApiKey`

**Alternative Configuration:**
```json
{
  "devopsAdvisor.openaiApiKey": "your-api-key-here",
  "devopsAdvisor.awsRegion": "us-east-1",
  "devopsAdvisor.gcpProjectId": "your-gcp-project",
  "devopsAdvisor.enableSecurityScan": true
}
```

---

## 🎯 How to Use

### 🔍 **Analyzing Your Project**

#### Method 1: Command Palette
1. Open your project in VS Code
2. Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
3. Type: **"DevOps Advisor: Analyze Repository"**
4. Wait for analysis to complete (30 seconds - 2 minutes)

#### Method 2: DevOps Panel
1. Press `Ctrl+Shift+P`
2. Type: **"DevOps Advisor: Show DevOps Panel"**
3. Click **"🔄 Refresh Analysis"**

### ⚡ **Generating CI/CD Pipelines**

1. **After Analysis**: Click **"⚡ Generate Pipeline"** in DevOps Panel
2. **Direct Command**: `Ctrl+Shift+P` → **"DevOps Advisor: Generate CI/CD Pipeline"**
3. **Choose Platform**:
   - GitHub Actions
   - Jenkins
   - AWS CodePipeline  
   - GitLab CI
4. **Review Generated Config**
5. **Choose Action**:
   - **Save Pipeline**: Saves to your project
   - **Show Preview**: Opens in editor
   - **Cancel**: Discard

---

## 📊 Understanding the DevOps Panel

### 📈 **Project Overview Card**
- **Project Name**: Detected from folder/package.json
- **Files**: Total file count
- **LOC**: Lines of code
- **Size**: Project size in KB/MB/GB

### 🛠️ **Technology Stack Card**
- **Languages**: Detected programming languages
- **Frameworks**: Web frameworks and libraries
- **Databases**: Database technologies found
- **Cloud Services**: AWS/GCP/Azure integrations

### 🔒 **Security Status Card**
- **Total Issues**: Number of vulnerabilities found
- **Severity Breakdown**: Critical, High, Medium, Low counts
- **Quick Actions**: Fix buttons for each issue

### 💰 **Cost Analysis Card**
- **Monthly Estimate**: Predicted cloud infrastructure costs
- **Provider**: Primary cloud provider
- **Optimizations**: Number of cost-saving opportunities

---

## 🛠️ Available Commands

| Command | Shortcut | Description |
|---------|----------|-------------|
| **DevOps Advisor: Analyze Repository** | `Ctrl+Shift+P` | Full project analysis |
| **DevOps Advisor: Generate CI/CD Pipeline** | `Ctrl+Shift+P` | Create pipeline configs |
| **DevOps Advisor: Show DevOps Panel** | `Ctrl+Shift+P` | Open main interface |
| **DevOps Advisor: Security Scan** | `Ctrl+Shift+P` | Security-focused scan |
| **DevOps Advisor: Analyze Cloud Costs** | `Ctrl+Shift+P` | Cost estimation only |

---

## 🔍 Detailed Feature Guide

### 🕵️ **Repository Analysis**

**What it detects:**
- **Languages**: JavaScript, TypeScript, Python, Java, C#, Go, Rust, PHP, Ruby, Swift, Kotlin
- **Frameworks**: React, Vue, Angular, Express, Django, Flask, Spring Boot, .NET Core
- **Databases**: MongoDB, PostgreSQL, MySQL, Redis, SQLite
- **Cloud Services**: AWS, Google Cloud, Microsoft Azure
- **Build Tools**: npm, Maven, Gradle, Cargo, Composer
- **Containerization**: Docker, Kubernetes, Docker Compose

**Example Analysis Result:**
```
✅ Detected: Node.js + Express.js application
✅ Frontend: React with TypeScript
✅ Database: PostgreSQL + Redis
✅ Containerization: Docker + Kubernetes
✅ Cloud: AWS (S3, EC2, RDS detected)
```

### 🔒 **Security Scanning**

**Security Issues Detected:**
- **Secrets**: API keys, tokens, passwords in code
- **Vulnerable Dependencies**: Outdated packages with known CVEs
- **Configuration Issues**: Insecure Docker/Kubernetes configs
- **Code Patterns**: Debug modes, weak CORS policies

**Security Report Example:**
```
🔴 CRITICAL (2 issues)
- AWS Access Key found in config.js:15
- Database password hardcoded in app.py:23

🟠 HIGH (1 issue)  
- Vulnerable lodash version (CVE-2019-10744)

🟡 MEDIUM (3 issues)
- Debug mode enabled in production
- Missing security headers
- Overly permissive CORS policy
```

### 💰 **Cost Analysis**

**Cost Breakdown Example:**
```
💰 MONTHLY COST ESTIMATE: $127.50

📊 Breakdown:
- EC2 t3.medium: $30.37
- RDS PostgreSQL: $12.41  
- S3 Storage (100GB): $2.30
- Application Load Balancer: $16.20
- ElastiCache Redis: $15.30

💡 OPTIMIZATIONS (Save $38.25/month):
- Use Reserved Instances: -$12.15/month
- Right-size EC2 to t3.small: -$15.19/month  
- Implement S3 Lifecycle: -$0.58/month
- Auto-scaling setup: -$10.33/month
```

### ⚡ **Pipeline Generation**

**GitHub Actions Example Output:**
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
    - run: npm ci
    - run: npm test
    - run: npm run build
    
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
    - name: Deploy to Production
      run: echo "Deploying..."
```

---

## 🎯 Usage Examples

### 📝 **Example 1: New Node.js Project**

1. **Open Project**: Open your Node.js project in VS Code
2. **Run Analysis**: `Ctrl+Shift+P` → "DevOps Advisor: Analyze Repository"
3. **Review Results**: 
   - Tech stack: Node.js + Express detected
   - Security: 3 medium issues found
   - Cost: $45/month estimated
4. **Generate Pipeline**: Click "Generate Pipeline" → Choose "GitHub Actions"
5. **Fix Security**: Click "Fix" buttons for security issues
6. **Export Report**: Click "💾 Export Results" → Choose Markdown

### 📝 **Example 2: Python Django Project**

1. **Analysis Results**:
   ```
   Languages: Python
   Frameworks: Django, Django REST Framework  
   Database: PostgreSQL
   Testing: pytest
   ```
2. **Security Findings**:
   ```
   🔴 Secret key in settings.py
   🟡 Debug=True in production settings
   🟢 Dependencies up to date
   ```
3. **Generated Pipeline**: GitLab CI with Python testing and Django deployment

### 📝 **Example 3: Microservices Project**

1. **Detection**:
   ```
   Architecture: Multi-service (3 services detected)
   - Frontend: React + TypeScript  
   - API: Node.js + Express
   - Auth: Python + FastAPI
   Containerization: Docker + Kubernetes
   ```
2. **Cost Analysis**:
   ```
   Total: $156/month
   - Kubernetes cluster: $73/month
   - 3 service instances: $45/month  
   - Load balancers: $32/month
   - Storage: $6/month
   ```

---

## ⚠️ Troubleshooting

### 🚫 **Common Issues**

#### **"No workspace folder is open"**
**Solution**: Open a folder/project in VS Code, not just individual files

#### **"OpenAI service not initialized"**
**Solutions**:
1. Check API key in settings (`devopsAdvisor.openaiApiKey`)
2. Verify API key is valid at https://platform.openai.com
3. Check internet connection
4. Restart VS Code

#### **"Analysis failed" / No results**
**Solutions**:
1. Ensure project has recognizable files (package.json, requirements.txt, etc.)
2. Check project isn't empty
3. Try with a smaller test project first

#### **Extension not appearing**
**Solutions**:
1. Reload VS Code window (`Ctrl+Shift+P` → "Developer: Reload Window")
2. Check VS Code version (must be 1.74.0+)
3. Reinstall extension

### 🔧 **Performance Issues**

#### **Analysis taking too long**
**Solutions**:
- Large projects (10,000+ files) may take 2-5 minutes
- Close other heavy applications
- Exclude unnecessary directories in `.gitignore`

#### **VS Code running slowly**
**Solutions**:
- Close DevOps panel when not needed
- Reduce other active extensions
- Increase VS Code memory limit

---

## 🎛️ Advanced Configuration

### ⚙️ **Custom Settings**

```json
{
  // Required for AI features
  "devopsAdvisor.openaiApiKey": "sk-your-key-here",
  
  // Cloud provider settings
  "devopsAdvisor.awsRegion": "us-west-2",
  "devopsAdvisor.gcpProjectId": "my-gcp-project-123",
  
  // Feature toggles
  "devopsAdvisor.enableSecurityScan": true,
  
  // Analysis behavior
  "devopsAdvisor.maxFileSize": 1048576,
  "devopsAdvisor.excludePatterns": [
    "node_modules/**",
    "dist/**",
    "build/**"
  ]
}
```

### 🔐 **Security Best Practices**

1. **Never commit API keys** to your repository
2. **Use environment variables** for sensitive configuration
3. **Regularly rotate** your OpenAI API key
4. **Review generated pipelines** before committing
5. **Test in staging** before production deployment

---

## 📊 **Supported File Types & Detection**

### **Configuration Files**
- `package.json` (Node.js)
- `requirements.txt` (Python)
- `pom.xml` (Maven/Java)
- `build.gradle` (Gradle)
- `Cargo.toml` (Rust)
- `composer.json` (PHP)
- `Gemfile` (Ruby)

### **Infrastructure Files**
- `Dockerfile`
- `docker-compose.yml`
- `*.tf` (Terraform)
- `*.yaml`, `*.yml` (Kubernetes)
- CloudFormation templates

### **CI/CD Files**
- `.github/workflows/*.yml` (GitHub Actions)
- `Jenkinsfile`
- `.gitlab-ci.yml`
- `buildspec.yml` (AWS CodeBuild)

---

## 🆘 **Getting Help**

### 📞 **Support Channels**
- **GitHub Issues**: Report bugs and feature requests
- **Documentation**: Check README.md for latest updates
- **Community**: Share experiences and tips

### 🐛 **Reporting Issues**
When reporting issues, include:
1. **VS Code version**
2. **Extension version** 
3. **Project type** (Node.js, Python, etc.)
4. **Error messages** (if any)
5. **Steps to reproduce**

---

## 🚀 **Tips & Best Practices**

### ✅ **For Best Results**
1. **Organize your project** with clear structure
2. **Include configuration files** (package.json, requirements.txt)
3. **Use consistent naming** for files and folders
4. **Keep dependencies updated**
5. **Run analysis regularly** during development

### 🎯 **Workflow Recommendations**
1. **Start of project**: Run initial analysis
2. **Weekly**: Security scans during development  
3. **Before deployment**: Full analysis + pipeline generation
4. **Monthly**: Cost analysis and optimization review

### 💡 **Power User Tips**
- **Export reports** for team sharing
- **Save pipeline configs** to version control
- **Use keyboard shortcuts** for faster workflow
- **Combine with other DevOps tools** for complete pipeline

---

## 🔄 **Version History & Updates**

### **v0.0.1** (Current)
- ✅ Initial release
- ✅ All core features implemented
- ✅ GitHub Actions, Jenkins, GitLab CI support
- ✅ AWS, GCP, Azure cost analysis
- ✅ Comprehensive security scanning

### **Roadmap**
- 🔄 CircleCI and Travis CI support
- 🔄 Real-time cost monitoring
- 🔄 Team collaboration features
- 🔄 Custom security rules
- 🔄 Integration with cloud cost management tools

---

## 📚 **Additional Resources**

- **DevOps Best Practices**: https://docs.microsoft.com/en-us/devops/
- **CI/CD Guidelines**: https://docs.github.com/en/actions
- **Cloud Cost Optimization**: https://aws.amazon.com/economics/
- **Security Guidelines**: https://owasp.org/

---

**Happy DevOps-ing! 🚀**

*For the latest updates and documentation, visit the project repository.* 