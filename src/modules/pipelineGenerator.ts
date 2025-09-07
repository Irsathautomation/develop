import * as path from 'path';
import { RepoAnalysis, PipelineConfig, AIPromptContext } from '../types';
import { AIService } from '../services/aiService';

export class PipelineGenerator {
    constructor(private aiService: AIService) {}

    async generatePipeline(repoAnalysis: RepoAnalysis, pipelineType: string): Promise<string> {
        const context: AIPromptContext = {
            repoAnalysis,
            pipelineType
        };

        // First try AI-generated pipeline
        if (this.aiService.isReady()) {
            try {
                const aiPipeline = await this.aiService.generatePipelineConfig(context, pipelineType);
                if (aiPipeline && aiPipeline.trim()) {
                    return aiPipeline;
                }
            } catch (error) {
                console.warn('AI pipeline generation failed, falling back to template:', error);
            }
        }

        // Fallback to template-based generation
        return this.generateFromTemplate(repoAnalysis, pipelineType);
    }

    private generateFromTemplate(repoAnalysis: RepoAnalysis, pipelineType: string): string {
        switch (pipelineType) {
            case 'GitHub Actions':
                return this.generateGitHubActions(repoAnalysis);
            case 'Jenkins':
                return this.generateJenkinsfile(repoAnalysis);
            case 'AWS CodePipeline':
                return this.generateAWSCodePipeline(repoAnalysis);
            case 'GitLab CI':
                return this.generateGitLabCI(repoAnalysis);
            default:
                throw new Error(`Unsupported pipeline type: ${pipelineType}`);
        }
    }

    private generateGitHubActions(repoAnalysis: RepoAnalysis): string {
        const hasNodeJS = repoAnalysis.techStack.languages.includes('JavaScript') || 
                         repoAnalysis.techStack.languages.includes('TypeScript');
        const hasPython = repoAnalysis.techStack.languages.includes('Python');
        const hasDocker = repoAnalysis.techStack.containerization.includes('Docker');
        const hasAWS = repoAnalysis.techStack.cloudServices.includes('AWS');

        let workflow = `name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  NODE_VERSION: '18'
  PYTHON_VERSION: '3.9'

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Cache dependencies
      uses: actions/cache@v3
      with:
        path: |
          ~/.npm
          ~/.cache/pip
        key: \${{ runner.os }}-deps-\${{ hashFiles('**/package-lock.json', '**/requirements.txt') }}
        restore-keys: |
          \${{ runner.os }}-deps-
`;

        if (hasNodeJS) {
            workflow += `
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: \${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run linting
      run: npm run lint
      
    - name: Run tests
      run: npm test
      
    - name: Build application
      run: npm run build`;
        }

        if (hasPython) {
            workflow += `
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: \${{ env.PYTHON_VERSION }}
        
    - name: Install Python dependencies
      run: |
        python -m pip install --upgrade pip
        pip install -r requirements.txt
        
    - name: Run Python tests
      run: pytest
      
    - name: Run Python linting
      run: |
        pip install flake8
        flake8 .`;
        }

        workflow += `
        
  security-scan:
    runs-on: ubuntu-latest
    needs: lint-and-test
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Run security audit
      run: |
        ${hasNodeJS ? 'npm audit --audit-level=high' : ''}
        ${hasPython ? 'pip install safety && safety check' : ''}
        
    - name: Run CodeQL Analysis
      uses: github/codeql-action/init@v2
      with:
        languages: ${repoAnalysis.techStack.languages.map(l => l.toLowerCase()).join(', ')}
        
    - name: Run CodeQL Analysis
      uses: github/codeql-action/analyze@v2`;

        if (hasDocker) {
            workflow += `
      
  build-docker:
    runs-on: ubuntu-latest
    needs: [lint-and-test, security-scan]
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
      
    - name: Build Docker image
      uses: docker/build-push-action@v5
      with:
        context: .
        push: false
        tags: \${{ github.repository }}:latest
        cache-from: type=gha
        cache-to: type=gha,mode=max`;
        }

        if (hasAWS) {
            workflow += `
        
  deploy:
    runs-on: ubuntu-latest
    needs: [lint-and-test, security-scan${hasDocker ? ', build-docker' : ''}]
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v4
      with:
        aws-access-key-id: \${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: \${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
        
    - name: Deploy to AWS
      run: |
        # Add your deployment commands here
        echo "Deploying to AWS..."`;
        }

        return workflow;
    }

    private generateJenkinsfile(repoAnalysis: RepoAnalysis): string {
        const hasNodeJS = repoAnalysis.techStack.languages.includes('JavaScript') || 
                         repoAnalysis.techStack.languages.includes('TypeScript');
        const hasPython = repoAnalysis.techStack.languages.includes('Python');
        const hasDocker = repoAnalysis.techStack.containerization.includes('Docker');

        let jenkinsfile = `pipeline {
    agent any
    
    environment {
        NODE_VERSION = '18'
        PYTHON_VERSION = '3.9'
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Setup') {
            parallel {`;

        if (hasNodeJS) {
            jenkinsfile += `
                stage('Setup Node.js') {
                    steps {
                        sh 'nvm use $NODE_VERSION'
                        sh 'npm ci'
                    }
                }`;
        }

        if (hasPython) {
            jenkinsfile += `
                stage('Setup Python') {
                    steps {
                        sh 'python$PYTHON_VERSION -m pip install --upgrade pip'
                        sh 'pip install -r requirements.txt'
                    }
                }`;
        }

        jenkinsfile += `
            }
        }
        
        stage('Lint and Test') {
            parallel {`;

        if (hasNodeJS) {
            jenkinsfile += `
                stage('Node.js Tests') {
                    steps {
                        sh 'npm run lint'
                        sh 'npm test'
                        sh 'npm run build'
                    }
                    post {
                        always {
                            publishTestResults 'test-results.xml'
                            publishHTML([
                                allowMissing: false,
                                alwaysLinkToLastBuild: true,
                                keepAll: true,
                                reportDir: 'coverage',
                                reportFiles: 'index.html',
                                reportName: 'Coverage Report'
                            ])
                        }
                    }
                }`;
        }

        if (hasPython) {
            jenkinsfile += `
                stage('Python Tests') {
                    steps {
                        sh 'flake8 .'
                        sh 'pytest --junitxml=pytest-results.xml'
                    }
                    post {
                        always {
                            publishTestResults 'pytest-results.xml'
                        }
                    }
                }`;
        }

        jenkinsfile += `
            }
        }
        
        stage('Security Scan') {
            steps {
                ${hasNodeJS ? "sh 'npm audit --audit-level=high'" : ''}
                ${hasPython ? "sh 'safety check'" : ''}
                
                // SonarQube analysis
                script {
                    def scannerHome = tool 'SonarQubeScanner'
                    withSonarQubeEnv('SonarQube') {
                        sh "\${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }`;

        if (hasDocker) {
            jenkinsfile += `
        
        stage('Build Docker Image') {
            when {
                anyOf {
                    branch 'main'
                    branch 'develop'
                }
            }
            steps {
                script {
                    def image = docker.build("\${env.JOB_NAME}:\${env.BUILD_NUMBER}")
                    docker.withRegistry('https://registry.hub.docker.com', 'dockerhub-credentials') {
                        image.push()
                        image.push('latest')
                    }
                }
            }
        }`;
        }

        jenkinsfile += `
        
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                script {
                    // Add deployment logic here
                    echo 'Deploying application...'
                    
                    // Example: Deploy to staging first
                    sh 'echo "Deploying to staging..."'
                    
                    // Wait for approval
                    input message: 'Deploy to production?', ok: 'Deploy'
                    
                    // Deploy to production
                    sh 'echo "Deploying to production..."'
                }
            }
        }
    }
    
    post {
        always {
            cleanWs()
        }
        success {
            emailext (
                subject: "✅ Build Successful: \${env.JOB_NAME} - \${env.BUILD_NUMBER}",
                body: "The build was successful. Check console output at \${env.BUILD_URL}",
                to: "\${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
        failure {
            emailext (
                subject: "❌ Build Failed: \${env.JOB_NAME} - \${env.BUILD_NUMBER}",
                body: "The build failed. Check console output at \${env.BUILD_URL}",
                to: "\${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
    }
}`;

        return jenkinsfile;
    }

    private generateAWSCodePipeline(repoAnalysis: RepoAnalysis): string {
        const hasNodeJS = repoAnalysis.techStack.languages.includes('JavaScript') || 
                         repoAnalysis.techStack.languages.includes('TypeScript');
        const hasPython = repoAnalysis.techStack.languages.includes('Python');

        let buildspec = `version: 0.2

env:
  variables:
    NODE_VERSION: "18"
    PYTHON_VERSION: "3.9"

phases:
  install:
    runtime-versions:`;

        if (hasNodeJS) {
            buildspec += `
      nodejs: 18`;
        }

        if (hasPython) {
            buildspec += `
      python: 3.9`;
        }

        buildspec += `
    commands:
      - echo "Installing dependencies..."`;

        if (hasNodeJS) {
            buildspec += `
      - npm install -g npm@latest
      - npm ci`;
        }

        if (hasPython) {
            buildspec += `
      - python -m pip install --upgrade pip
      - pip install -r requirements.txt`;
        }

        buildspec += `
      
  pre_build:
    commands:
      - echo "Running pre-build steps..."
      - echo "Running security scans..."`;

        if (hasNodeJS) {
            buildspec += `
      - npm audit --audit-level=high
      - npm run lint`;
        }

        if (hasPython) {
            buildspec += `
      - pip install safety flake8
      - safety check
      - flake8 .`;
        }

        buildspec += `
      
  build:
    commands:
      - echo "Starting build..."`;

        if (hasNodeJS) {
            buildspec += `
      - npm test
      - npm run build`;
        }

        if (hasPython) {
            buildspec += `
      - pytest`;
        }

        buildspec += `
      - echo "Build completed on \`date\`"
      
  post_build:
    commands:
      - echo "Running post-build steps..."
      - echo "Build completed successfully"

artifacts:
  files:`;

        if (hasNodeJS) {
            buildspec += `
    - '**/*'
  base-directory: 'dist'`;
        } else {
            buildspec += `
    - '**/*'`;
        }

        buildspec += `
  name: \${AWS_DEFAULT_REGION}-\${CODEBUILD_BUILD_NUMBER}

cache:
  paths:`;

        if (hasNodeJS) {
            buildspec += `
    - 'node_modules/**/*'`;
        }

        if (hasPython) {
            buildspec += `
    - '/root/.cache/pip/**/*'`;
        }

        return buildspec;
    }

    private generateGitLabCI(repoAnalysis: RepoAnalysis): string {
        const hasNodeJS = repoAnalysis.techStack.languages.includes('JavaScript') || 
                         repoAnalysis.techStack.languages.includes('TypeScript');
        const hasPython = repoAnalysis.techStack.languages.includes('Python');
        const hasDocker = repoAnalysis.techStack.containerization.includes('Docker');

        let gitlabCI = `stages:
  - test
  - security
  - build
  - deploy

variables:
  NODE_VERSION: "18"
  PYTHON_VERSION: "3.9"

cache:
  paths:`;

        if (hasNodeJS) {
            gitlabCI += `
    - node_modules/`;
        }

        if (hasPython) {
            gitlabCI += `
    - .cache/pip/`;
        }

        if (hasNodeJS) {
            gitlabCI += `

# Node.js jobs
test:node:
  stage: test
  image: node:\${NODE_VERSION}
  before_script:
    - npm ci
  script:
    - npm run lint
    - npm test
    - npm run build
  artifacts:
    reports:
      junit: test-results.xml
      coverage: coverage/
    paths:
      - dist/
    expire_in: 1 hour
  coverage: '/Lines\\s*:\\s*(\\d+\\.?\\d*)%/'`;
        }

        if (hasPython) {
            gitlabCI += `

# Python jobs
test:python:
  stage: test
  image: python:\${PYTHON_VERSION}
  before_script:
    - pip install --upgrade pip
    - pip install -r requirements.txt
  script:
    - flake8 .
    - pytest --junitxml=pytest-results.xml --cov=.
  artifacts:
    reports:
      junit: pytest-results.xml
      coverage: coverage.xml`;
        }

        gitlabCI += `

# Security scanning
security:scan:
  stage: security
  image: docker:latest
  services:
    - docker:dind
  script:`;

        if (hasNodeJS) {
            gitlabCI += `
    - npm audit --audit-level=high`;
        }

        if (hasPython) {
            gitlabCI += `
    - pip install safety
    - safety check`;
        }

        gitlabCI += `
    - echo "Security scan completed"
  allow_failure: false`;

        if (hasDocker) {
            gitlabCI += `

# Docker build
build:docker:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  before_script:
    - docker login -u \$CI_REGISTRY_USER -p \$CI_REGISTRY_PASSWORD \$CI_REGISTRY
  script:
    - docker build -t \$CI_REGISTRY_IMAGE:\$CI_COMMIT_SHA .
    - docker push \$CI_REGISTRY_IMAGE:\$CI_COMMIT_SHA
    - docker tag \$CI_REGISTRY_IMAGE:\$CI_COMMIT_SHA \$CI_REGISTRY_IMAGE:latest
    - docker push \$CI_REGISTRY_IMAGE:latest
  only:
    - main
    - develop`;
        }

        gitlabCI += `

# Deployment
deploy:staging:
  stage: deploy
  script:
    - echo "Deploying to staging environment..."
    # Add your staging deployment commands here
  environment:
    name: staging
    url: https://staging.example.com
  only:
    - develop

deploy:production:
  stage: deploy
  script:
    - echo "Deploying to production environment..."
    # Add your production deployment commands here
  environment:
    name: production
    url: https://example.com
  when: manual
  only:
    - main`;

        return gitlabCI;
    }
} 