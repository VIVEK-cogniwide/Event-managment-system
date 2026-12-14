pipeline {
    agent {
        label 'macos'
    }

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
    }

    triggers {
        pollSCM('H/2 * * * *')
    }


    environment {
        REPOSITORY_URL = 'https://github.com/VIVEK-cogniwide/Event-managment-system.git'
        IMAGE_REPOSITORY = 'vivek836/ems'
        NAMESPACE = 'ems'
        DOCKERHUB_CREDENTIALS_ID = 'dockerhub-creds'
        KUBECONFIG_CREDENTIALS_ID = 'docker-desktop-kubeconfig'
    }

    stages {
        stage('Checkout source branches') {
            steps {
                dir('frontend/Event-managment-system') {
                    checkout([
                        $class: 'GitSCM',
                        branches: [[name: '*/main']],
                        userRemoteConfigs: [[url: env.REPOSITORY_URL]]
                    ])
                }
                dir('backend/Event-managment-system') {
                    checkout([
                        $class: 'GitSCM',
                        branches: [[name: '*/master']],
                        userRemoteConfigs: [[url: env.REPOSITORY_URL]]
                    ])
                }
            }
        }

        stage('Validate tools and charts') {
            steps {
                sh '''
                    set -eu
                    docker info >/dev/null
                    kubectl version --client
                    helm version --short
                    helm lint frontend/Event-managment-system/ems-frontend
                    helm lint backend/Event-managment-system/ems-backend
                '''
            }
        }

        stage('Build and push images') {
            steps {
                script {
                    def frontendCommit = sh(
                        script: 'git -C frontend/Event-managment-system rev-parse --short=12 HEAD',
                        returnStdout: true
                    ).trim()
                    def backendCommit = sh(
                        script: 'git -C backend/Event-managment-system rev-parse --short=12 HEAD',
                        returnStdout: true
                    ).trim()

                    env.FRONTEND_TAG = "frontend-${env.BUILD_NUMBER}-${frontendCommit}"
                    env.BACKEND_TAG = "backend-${env.BUILD_NUMBER}-${backendCommit}"
                }

                withCredentials([
                    usernamePassword(
                        credentialsId: env.DOCKERHUB_CREDENTIALS_ID,
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu
                        set +x
                        printf '%s' "$DOCKERHUB_TOKEN" |
                            docker login --username "$DOCKERHUB_USER" --password-stdin
                    '''
                }
                script {
                    env.DOCKERHUB_LOGGED_IN = 'true'
                }

                sh '''
                    set -eu
                    docker build --pull \
                        -t "$IMAGE_REPOSITORY:$FRONTEND_TAG" \
                        -f frontend/Event-managment-system/Dockerfile frontend/Event-managment-system
                    docker push "$IMAGE_REPOSITORY:$FRONTEND_TAG"
                    docker image rm "$IMAGE_REPOSITORY:$FRONTEND_TAG"

                    docker build --pull \
                        -t "$IMAGE_REPOSITORY:$BACKEND_TAG" \
                        -f backend/Event-managment-system/Dockerfile backend/Event-managment-system
                    docker push "$IMAGE_REPOSITORY:$BACKEND_TAG"
                    docker image rm "$IMAGE_REPOSITORY:$BACKEND_TAG"
                '''
            }
            post {
                always {
                    sh '''
                        set -eu
                        for image_tag in "${FRONTEND_TAG:-}" "${BACKEND_TAG:-}"; do
                            [ -n "$image_tag" ] || continue
                            image_ref="$IMAGE_REPOSITORY:$image_tag"
                            image_id="$(docker image ls -q "$image_ref")"
                            if [ -n "$image_id" ]; then
                                docker image rm "$image_ref"
                            fi
                        done
                    '''
                }
            }
        }

        stage('Deploy to Docker Desktop') {
            steps {
                withCredentials([
                    file(
                        credentialsId: env.KUBECONFIG_CREDENTIALS_ID,
                        variable: 'KUBECONFIG'
                    )
                ]) {
                    sh '''
                        set -eu

                        context="$(kubectl config current-context)"
                        if [ "$context" != "docker-desktop" ]; then
                            echo "Expected Kubernetes context docker-desktop; found $context" >&2
                            exit 1
                        fi

                        kubectl get secret ems-auth my-postgres-postgresql \
                            --namespace "$NAMESPACE" >/dev/null

                        helm upgrade --install ems-backend backend/Event-managment-system/ems-backend \
                            --namespace "$NAMESPACE" \
                            --set-string image.repository="$IMAGE_REPOSITORY" \
                            --set-string image.tag="$BACKEND_TAG" \
                            --wait --rollback-on-failure --timeout 5m

                        helm upgrade --install ems-frontend frontend/Event-managment-system/ems-frontend \
                            --namespace "$NAMESPACE" \
                            --set-string image.repository="$IMAGE_REPOSITORY" \
                            --set-string image.tag="$FRONTEND_TAG" \
                            --wait --rollback-on-failure --timeout 5m
                    '''
                }
            }
        }
    }

    post {
        always {
            script {
                if (env.DOCKERHUB_LOGGED_IN == 'true') {
                    sh 'docker logout'
                }
            }
        }
    }
}
