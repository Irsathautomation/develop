# 🚀 DevOps Advisor - Quick Reference

## ⚡ Essential Commands

| Action | Command | Shortcut |
|--------|---------|----------|
| **Open DevOps Panel** | `DevOps Advisor: Show DevOps Panel` | `Ctrl+Shift+P` |
| **Analyze Project** | `DevOps Advisor: Analyze Repository` | `Ctrl+Shift+P` |
| **Generate Pipeline** | `DevOps Advisor: Generate CI/CD Pipeline` | `Ctrl+Shift+P` |
| **Security Scan** | `DevOps Advisor: Security Scan` | `Ctrl+Shift+P` |
| **Cost Analysis** | `DevOps Advisor: Analyze Cloud Costs` | `Ctrl+Shift+P` |

## 🔧 Initial Setup (5 minutes)

1. **Install Extension** → Open VS Code Extensions → Search "DevOps Advisor"
2. **Get OpenAI API Key** → Visit https://platform.openai.com/api-keys
3. **Configure** → VS Code Settings → `devopsAdvisor.openaiApiKey` → Paste your key
4. **Test** → Open any project → `Ctrl+Shift+P` → "DevOps Advisor: Analyze Repository"

## 📊 Typical Workflow

```mermaid
graph LR
    A[Open Project] --> B[Run Analysis]
    B --> C[Review Results]
    C --> D{Issues Found?}
    D -->|Yes| E[Fix Security Issues]
    D -->|No| F[Generate Pipeline]
    E --> F
    F --> G[Export Documentation]
```

## 🎯 Common Use Cases

### 🆕 **New Project Setup**
1. Create your project structure
2. Run: **"DevOps Advisor: Analyze Repository"**
3. Click: **"⚡ Generate Pipeline"** → Choose platform
4. Review generated files → Click **"Save Pipeline"**

### 🔒 **Security Audit**
1. Run: **"DevOps Advisor: Security Scan"**
2. Review critical/high severity issues
3. Click **"🔧 Fix"** buttons for each issue
4. Re-run scan to verify fixes

### 💰 **Cost Optimization**
1. Run: **"DevOps Advisor: Analyze Cloud Costs"**
2. Review monthly estimate breakdown
3. Click optimization recommendations
4. Implement suggested changes

## 📋 Panel Quick Actions

| Button | Action |
|--------|--------|
| **🔄 Refresh Analysis** | Re-scan current project |
| **⚡ Generate Pipeline** | Create CI/CD configuration |
| **💾 Export Results** | Save analysis as JSON/Markdown |
| **🔧 Fix** | Navigate to and fix security issue |

## ⚙️ Essential Settings

```json
{
  "devopsAdvisor.openaiApiKey": "your-openai-key",
  "devopsAdvisor.awsRegion": "us-east-1",
  "devopsAdvisor.enableSecurityScan": true
}
```

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| **"No workspace folder open"** | Open a folder (not just files) |
| **"OpenAI not initialized"** | Check API key in settings |
| **Analysis stuck** | Wait 2-3 min for large projects |
| **No results** | Ensure project has config files |

## 📊 Supported Technologies

### Languages
`JavaScript` `TypeScript` `Python` `Java` `C#` `Go` `Rust` `PHP` `Ruby`

### Platforms  
`GitHub Actions` `Jenkins` `GitLab CI` `AWS CodePipeline`

### Cloud Providers
`AWS` `Google Cloud` `Microsoft Azure`

## 🎯 Pro Tips

- **Use keyboard shortcuts** for faster workflow
- **Export reports** for team sharing  
- **Run weekly security scans** during development
- **Generate pipelines early** in project lifecycle
- **Review cost estimates** before cloud deployment

---

**Need detailed help?** → See `USAGE_GUIDE.md` for comprehensive documentation 