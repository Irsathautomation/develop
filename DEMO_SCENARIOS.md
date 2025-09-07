# 🎬 DevOps Advisor - Demo Scenarios

## 🚀 Live Demo Walkthrough

### 📱 **Scenario 1: React + Node.js E-commerce App**

#### Project Structure:
```
ecommerce-app/
├── frontend/
│   ├── package.json (React + TypeScript)
│   ├── src/components/
│   └── Dockerfile
├── backend/
│   ├── package.json (Express + Node.js)
│   ├── server.js
│   └── config/database.js
├── docker-compose.yml
└── terraform/
    ├── main.tf
    └── variables.tf
```

#### **Demo Steps:**

**Step 1: Initial Analysis**
```bash
Command: "DevOps Advisor: Analyze Repository"
Expected Results:
✅ Languages: JavaScript, TypeScript
✅ Frameworks: React, Express.js  
✅ Containerization: Docker, Docker Compose
✅ Infrastructure: Terraform (AWS)
✅ Files: 156 files, 12,847 LOC
```

**Step 2: Security Scan Results**
```bash
🔴 CRITICAL (1): Database password in config/database.js:12
🟠 HIGH (2): 
  - Outdated Express version (CVE-2022-24999)
  - Docker running as root user
🟡 MEDIUM (4):
  - Debug mode enabled
  - Missing CORS configuration
  - No input validation on API endpoints
  - Weak JWT secret
```

**Step 3: Cost Analysis**
```bash
💰 Monthly Estimate: $89.50
📊 Breakdown:
  - EC2 t3.small (2 instances): $30.36
  - RDS PostgreSQL: $12.41
  - Application Load Balancer: $16.20  
  - S3 Storage: $2.30
  - CloudFront CDN: $15.00

💡 Optimization Opportunities (-$26.85/month):
  - Reserved Instances: -$12.15
  - Auto-scaling setup: -$9.70
  - S3 Lifecycle policies: -$0.50
  - Right-size RDS: -$4.50
```

**Step 4: Pipeline Generation (GitHub Actions)**
```yaml
# Generated .github/workflows/deploy.yml
name: E-commerce CI/CD

on:
  push:
    branches: [main, develop]

jobs:
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      - run: cd frontend && npm ci
      - run: cd frontend && npm run test
      - run: cd frontend && npm run build
      
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      - run: cd backend && npm ci
      - run: cd backend && npm test
      
  security-scan:
    runs-on: ubuntu-latest
    needs: [frontend-tests, backend-tests]
    steps:
      - uses: actions/checkout@v4
      - name: Run Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
          
  deploy:
    needs: [frontend-tests, backend-tests, security-scan]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to AWS
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
```

---

### 🐍 **Scenario 2: Python Django API with ML Models**

#### Project Structure:
```
ml-api/
├── requirements.txt
├── Dockerfile
├── models/
│   ├── train.py
│   └── predict.py  
├── api/
│   ├── settings.py
│   ├── urls.py
│   └── views.py
├── tests/
└── k8s/
    ├── deployment.yaml
    └── service.yaml
```

#### **Demo Results:**

**Analysis:**
```bash
✅ Languages: Python
✅ Frameworks: Django, Django REST Framework
✅ ML Libraries: scikit-learn, tensorflow, pandas
✅ Testing: pytest
✅ Containerization: Docker + Kubernetes
✅ Files: 89 files, 8,234 LOC
```

**Security Issues:**
```bash
🔴 CRITICAL (2):
  - Django SECRET_KEY hardcoded in settings.py
  - Database credentials in plain text

🟠 HIGH (1):
  - Vulnerable Pillow version (CVE-2023-4863)

🟡 MEDIUM (3):
  - DEBUG=True in production settings
  - Missing rate limiting on API endpoints
  - No input sanitization for ML model inputs
```

**Generated GitLab CI Pipeline:**
```yaml
# .gitlab-ci.yml
stages:
  - test
  - security
  - build
  - deploy

variables:
  PYTHON_VERSION: "3.9"

test:python:
  stage: test
  image: python:$PYTHON_VERSION
  before_script:
    - pip install -r requirements.txt
  script:
    - flake8 .
    - pytest tests/ --cov=api
    - python manage.py test
  artifacts:
    reports:
      coverage: coverage.xml

security:scan:
  stage: security
  script:
    - pip install safety bandit
    - safety check -r requirements.txt
    - bandit -r . -f json -o bandit-report.json
  artifacts:
    reports:
      security: bandit-report.json

build:docker:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA

deploy:k8s:
  stage: deploy
  image: bitnami/kubectl:latest
  script:
    - kubectl apply -f k8s/
    - kubectl set image deployment/ml-api api=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  only:
    - main
```

---

### ☕ **Scenario 3: Java Spring Boot Microservices**

#### Project Structure:
```
microservices/
├── user-service/
│   ├── pom.xml
│   └── src/main/java/
├── order-service/
│   ├── pom.xml  
│   └── src/main/java/
├── gateway/
│   ├── pom.xml
│   └── src/main/java/
├── docker-compose.yml
└── k8s/
    └── *.yaml
```

#### **Demo Results:**

**Analysis:**
```bash
✅ Languages: Java
✅ Frameworks: Spring Boot, Spring Cloud Gateway
✅ Build Tool: Maven
✅ Databases: PostgreSQL, Redis
✅ Architecture: Microservices (3 services)
✅ Containerization: Docker + Kubernetes
```

**Cost Analysis (Higher complexity):**
```bash
💰 Monthly Estimate: $234.75
📊 Breakdown:
  - EKS Cluster: $73.00
  - EC2 instances (3 nodes): $91.08  
  - RDS PostgreSQL: $24.82
  - ElastiCache Redis: $30.60
  - Load Balancer: $15.25
  
💡 Major Optimizations (-$78.40/month):
  - Spot instances for dev/staging: -$45.54
  - Reserved RDS instances: -$9.93
  - Cluster auto-scaling: -$18.23
  - Storage optimization: -$4.70
```

**Generated Jenkins Pipeline:**
```groovy
pipeline {
    agent any
    
    tools {
        maven 'Maven-3.8.1'
        jdk 'OpenJDK-11'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Build & Test') {
            parallel {
                stage('User Service') {
                    steps {
                        dir('user-service') {
                            sh 'mvn clean test'
                            sh 'mvn package -DskipTests'
                        }
                    }
                }
                stage('Order Service') {
                    steps {
                        dir('order-service') {
                            sh 'mvn clean test'
                            sh 'mvn package -DskipTests'
                        }
                    }
                }
                stage('Gateway') {
                    steps {
                        dir('gateway') {
                            sh 'mvn clean test'
                            sh 'mvn package -DskipTests'
                        }
                    }
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                sh 'mvn org.owasp:dependency-check-maven:check'
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: true,
                    reportDir: 'target',
                    reportFiles: 'dependency-check-report.html',
                    reportName: 'Security Report'
                ])
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    def services = ['user-service', 'order-service', 'gateway']
                    services.each { service ->
                        dir(service) {
                            def image = docker.build("${service}:${env.BUILD_NUMBER}")
                            docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                                image.push()
                                image.push('latest')
                            }
                        }
                    }
                }
            }
        }
        
        stage('Deploy to K8s') {
            when {
                branch 'main'
            }
            steps {
                withKubeConfig([credentialsId: 'k8s-config']) {
                    sh 'kubectl apply -f k8s/'
                    sh 'kubectl rollout restart deployment/user-service'
                    sh 'kubectl rollout restart deployment/order-service'  
                    sh 'kubectl rollout restart deployment/gateway'
                }
            }
        }
    }
    
    post {
        always {
            publishTestResults testResultsPattern: '**/target/surefire-reports/*.xml'
            cleanWs()
        }
    }
}
```

---

## 🎥 **Live Demo Script (5 minutes)**

### **Introduction (30 seconds)**
"Today I'll demonstrate our AI-powered DevOps advisor that analyzes any codebase and generates production-ready CI/CD pipelines."

### **Demo Flow:**

**1. Open Sample Project (30 seconds)**
- Open VS Code with React+Node.js project
- Show project structure in explorer

**2. Run Analysis (60 seconds)**
- `Ctrl+Shift+P` → "DevOps Advisor: Analyze Repository"  
- Show progress indicator
- Wait for results to appear in panel

**3. Review Results (90 seconds)**
- **Project Overview**: "Detected React frontend with Express backend"
- **Security Issues**: "Found 7 issues including hardcoded API key"
- **Cost Analysis**: "$89/month with $26 optimization potential"
- **Tech Stack**: "JavaScript, TypeScript, Docker, AWS"

**4. Generate Pipeline (60 seconds)**
- Click "Generate Pipeline" → Choose "GitHub Actions"
- Show generated workflow file
- Click "Save Pipeline" → See files created

**5. Fix Security Issue (30 seconds)**
- Click "Fix" on critical security issue
- Show navigation to problematic line
- Demonstrate quick fix suggestion

**6. Export Documentation (30 seconds)**
- Click "Export Results" → Choose Markdown
- Show generated comprehensive report

### **Closing (30 seconds)**
"In 5 minutes, we've analyzed the project, generated a production pipeline, identified security issues, and estimated cloud costs - all powered by AI."

---

## 📊 **Expected Demo Metrics**

### **Analysis Performance:**
- **Small Project** (< 100 files): 15-30 seconds
- **Medium Project** (100-1000 files): 30-90 seconds  
- **Large Project** (1000+ files): 1-3 minutes

### **Detection Accuracy:**
- **Language Detection**: 95%+ accuracy
- **Framework Detection**: 90%+ accuracy  
- **Security Issues**: 85%+ true positive rate
- **Cost Estimates**: ±20% of actual costs

### **Pipeline Quality:**
- **Compilation**: 100% valid syntax
- **Best Practices**: Security scanning, caching, multi-stage
- **Platform-Specific**: Optimized for each CI/CD platform

---

**Ready to demo? Use these scenarios to showcase the full power of your DevOps Advisor! 🚀** 