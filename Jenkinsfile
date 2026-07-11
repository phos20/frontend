// 프론트엔드 CI 파이프라인 (repo: phos20/frontend)
// Jenkins Job: "Pipeline script from SCM" → Repository = phos20/frontend, Script Path = Jenkinsfile
pipeline {
  agent any

  environment {
    REGISTRY = 'harbor.10.10.10.200.nip.io'
    IMAGE    = 'es/frontend'
    GIT_HOST = 'github.com/phos20/frontend.git'
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Build & Push Image') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'harbor',
              usernameVariable: 'HUSER', passwordVariable: 'HPASS')]) {
          sh '''
            echo "$HPASS" | docker login $REGISTRY -u "$HUSER" --password-stdin
            docker build -t $REGISTRY/$IMAGE:$BUILD_NUMBER .
            docker push $REGISTRY/$IMAGE:$BUILD_NUMBER
          '''
        }
      }
    }

    stage('Update Manifest & Push') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'github',
              usernameVariable: 'GUSER', passwordVariable: 'GTOKEN')]) {
          sh '''
            sed -i "s|$REGISTRY/$IMAGE:.*|$REGISTRY/$IMAGE:$BUILD_NUMBER|" k8s/frontend.yaml
            git config user.email "jenkins@es.local"
            git config user.name  "jenkins"
            git add k8s/frontend.yaml
            git commit -m "ci: frontend image $BUILD_NUMBER" || echo "no change"
            git push https://$GUSER:$GTOKEN@$GIT_HOST HEAD:main
          '''
        }
      }
    }
  }
}
