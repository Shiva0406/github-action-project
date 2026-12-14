# Execution guide — Ubuntu EC2 / Kubernetes

## 1. Create an EC2 practice host
Use Ubuntu Server 22.04 or 24.04, at least 2 vCPU and 4–8 GB RAM for Docker, SonarQube,
Trivy and a small single-node K3s lab. Attach an IAM role only when AWS APIs are needed.
Security group: SSH (22) restricted to your IP; storefront/ingress ports 80/443 as required;
SonarQube 9000 restricted to your IP. Never expose MySQL 3306 or Kubernetes API 6443 publicly.

## 2. Install tools
```bash
git clone <your-repository-url>
cd <repository-folder>
chmod +x scripts/*.sh
./scripts/install-tools-ubuntu.sh
# Log out and reconnect so the docker group takes effect.
./scripts/install-sonarqube-docker.sh
# Optional single-node Kubernetes lab:
./scripts/install-k8s-practice-k3s.sh
```
For AWS EKS instead of K3s, install AWS CLI v2 and configure IAM access, create/choose an EKS
cluster, then use `aws eks update-kubeconfig --region REGION --name CLUSTER`.

## 3. Test before Kubernetes (required practice)
```bash
cp .env.example .env
# Edit .env and set unique local passwords.
./scripts/build-local.sh
docker compose logs -f
curl http://localhost:3000/health
```
Open `http://EC2_PUBLIC_IP:8080` only if port 8080 is temporarily allowed in the EC2 security group.
For local workstation testing, use `http://localhost:8080`. Add a product, open the bag, submit
checkout details, and verify the order is stored:
```bash
docker compose exec db mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"   -e "SELECT id,customer_name,total_cents,payment_status FROM orders ORDER BY id DESC LIMIT 5;"
```
Stop with `docker compose down`; reset the lab database with `docker compose down -v`.

## 4. Deploy to Kubernetes
Set image names and push built images to a registry:
```bash
export IMAGE_REPOSITORY=docker.io/YOUR_DOCKERHUB_USER/sweet-crumb
export IMAGE_TAG=$(git rev-parse --short=12 HEAD)
docker build -t "${IMAGE_REPOSITORY}-api:${IMAGE_TAG}" ./backend
docker build --build-arg VITE_API_BASE_URL=/api --build-arg VITE_APP_ENV=dev   -t "${IMAGE_REPOSITORY}-web:${IMAGE_TAG}" ./frontend
docker push "${IMAGE_REPOSITORY}-api:${IMAGE_TAG}"
docker push "${IMAGE_REPOSITORY}-web:${IMAGE_TAG}"
export DB_PASSWORD='use-a-strong-secret-here'
./scripts/deploy-helm.sh dev
kubectl get all -n bakery
```
For K3s, the API and web images must be available to the node via a registry or imported into
containerd. To test without DNS/Ingress, use `kubectl port-forward svc/sweet-crumb-web 8080:80 -n bakery`
and open `http://localhost:8080`.

## 5. Environment promotion
- **dev:** deploy automatically from `main` in the sample workflow.
- **staging:** select `staging` in `workflow_dispatch`, or deploy from `develop`.
- **prod:** select `prod` manually after tests pass. Configure the GitHub `prod` Environment with
  required reviewers. Use separate production DB, secrets, registry policy, hostname and TLS.
Edit only `frontend/src/config.js` for app copy/branding; the `VITE_APP_ENV` build arg adds an
environment label. Build one image per environment if frontend content differs by environment.
Never share a production database or secret between environments.

## 6. GitHub repository settings
Add secrets `REGISTRY_USERNAME`, `REGISTRY_PASSWORD`, `KUBE_CONFIG`, `SONAR_TOKEN`,
`SONAR_HOST_URL`, `MYSQL_PASSWORD`. Add variable `IMAGE_REPOSITORY`. The kubeconfig secret must
be base64 text from a least-privilege service account or cluster identity. Configure GitHub
Environments named `dev`, `staging`, `prod`; require approval for prod. The sample workflow
uses Docker Hub; adjust registry login and image tags if using ECR.

## 7. SonarQube and Trivy
Open SonarQube on port 9000 through an SSH tunnel or restricted security group. Create a project
and token, then set `SONAR_HOST_URL` and `SONAR_TOKEN`. CI runs filesystem and image scans and
fails on HIGH/CRITICAL vulnerabilities. Review findings and update base images/dependencies;
do not blindly suppress scanner results.

## 8. Production hardening checklist
- Replace the demo pending-payment flow with a PCI-compliant payment provider; do not store card data.
- Move MySQL to Amazon RDS, enable backups, encryption, private subnet access and monitoring.
- Use AWS Secrets Manager/External Secrets instead of Helm plaintext values.
- Add TLS ingress/ALB, DNS, WAF, rate limiting and strict CORS.
- Use separate namespaces/accounts/clusters or strong isolation for each environment.
- Add API authorization, input validation, email verification, order access controls and audit logs.
- Pin GitHub Actions and container images to immutable versions/digests; add SBOM and image signing.
