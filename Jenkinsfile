// 프론트엔드 CI/CD (repo: phos20/frontend)
// Jenkins Kubernetes Cloud Pod Template 'es-build' (jnlp + kaniko + kubectl) 사용
pipeline {
  agent {
    kubernetes {
      inheritFrom ' '
      defaultContainer 'jnlp'
      yaml '''
apiVersion: v1
kind: Pod
spec:
  imagePullSecrets:
    - name: harbor-cred
  containers:
    - name: jnlp
      image: harbor.10.10.10.200.nip.io/es/base/jenkins-agent:jdk21
      resources:
        requests:
          cpu: 256m
          memory: 256Mi
    - name: kaniko
      image: gcr.io/kaniko-project/executor:debug
      command: ["/busybox/cat"]
      tty: true
      volumeMounts:
        - name: kaniko-docker-config
          mountPath: /kaniko/.docker
      resources:
        requests:
          cpu: 500m
          memory: 1Gi
    - name: kubectl
      image: dtzar/helm-kubectl:latest
      command: ["cat"]
      tty: true
      resources:
        requests:
          cpu: 100m
          memory: 128Mi
  volumes:
    - name: kaniko-docker-config
      secret:
        secretName: kaniko-docker-config
'''
    }
  }

  environment {
    REGISTRY  = "harbor.10.10.10.200.nip.io"
    PROJECT   = "es"
    IMAGE     = "frontend"
    NAMESPACE = "es"
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Resolve build context') {
      steps {
        script {
          env.GIT_SHORT_SHA = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()
          env.TARGET_BRANCH = resolveBranchName()

          if (env.TARGET_BRANCH == 'main') {
            env.IMAGE_TAG = "prod"
            env.PUBLISH_IMAGE = "true"
          } else {
            env.IMAGE_TAG = "verify"
            env.PUBLISH_IMAGE = "false"
          }
          env.KANIKO_PUSH_ARGS = env.PUBLISH_IMAGE == 'true' ? '' : '--no-push'

          echo "Branch=${env.TARGET_BRANCH}  Commit=${env.GIT_SHORT_SHA}  Tag=${env.IMAGE_TAG}  Publish=${env.PUBLISH_IMAGE}"
        }
      }
    }

    stage('Kaniko build/push') {
      steps {
        container('kaniko') {
          sh '''
            set -eux
            /kaniko/executor \
              --context "dir://${WORKSPACE}" \
              --dockerfile "${WORKSPACE}/Dockerfile" \
              --destination "${REGISTRY}/${PROJECT}/${IMAGE}:${IMAGE_TAG}" \
              --insecure --skip-tls-verify \
              --cleanup \
              ${KANIKO_PUSH_ARGS}
          '''
        }
      }
    }

    stage('Deploy') {
      when {
        expression { env.TARGET_BRANCH == 'main' && env.PUBLISH_IMAGE == 'true' }
      }
      steps {
        container('kubectl') {
          withCredentials([file(credentialsId: 'kubeconfig-es', variable: 'KUBECONFIG')]) {
            sh '''
              set -x
              kubectl version --client
              if kubectl get deployment/frontend -n ${NAMESPACE} >/dev/null 2>&1; then
                kubectl rollout restart deployment/frontend -n ${NAMESPACE}
                kubectl rollout status  deployment/frontend -n ${NAMESPACE} --timeout=300s
              else
                echo "deployment/frontend 없음 — ArgoCD가 최초 생성 예정. rollout 건너뜀."
              fi
            '''
          }
        }
      }
    }
  }
}

String resolveBranchName() {
  String branch = env.BRANCH_NAME ?: env.GIT_BRANCH ?: ''
  branch = branch.replaceFirst('^origin/', '')
  branch = branch.replaceFirst('^refs/heads/', '')
  return branch
}
