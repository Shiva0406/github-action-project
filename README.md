# Sweet Crumb — 3-tier bakery store 

A practice-ready bakery application with a React frontend, Node/Express API, and MySQL database. 
It includes Docker Compose for local testing, GitHub Actions CI/CD, SonarQube configuration,   
Trivy image/filesystem scanning, Kubernetes manifests, and a Helm chart for dev/staging/prod.     
     
## Architecture   
- **Web tier:** React + Vite, served by Nginx. Product catalogue, cart, checkout, order receipt.    
- **API tier:** Node.js + Express REST API. Products, orders, health endpoint.    
- **Data tier:** MySQL 8.0 with an initialization schema and persistent volume. 
- **Delivery:** GitHub Actions builds/tests/scans images and deploys a Helm release to EKS or 
  another reachable Kubernetes cluster. An EC2-hosted Kubernetes cluster can be used for practice, 
  but production Kubernetes is best hosted on EKS.

## Quick start (Docker Compose)
Requirements: Docker Engine and Docker Compose v2.

```bash
cp .env.example .env
docker compose up --build
```
Open http://localhost:8080. API health: http://localhost:3000/health.
The first MySQL startup imports `database/init/001-schema.sql` and sample products.
Stop with `docker compose down`; retain database data. To reset data:
`docker compose down -v` (this deletes the local database volume).

## Local development without containers
1. Start MySQL 8 and create a database/user using `database/init/001-schema.sql`.
2. In `backend/`: `npm ci && npm run dev`.
3. In `frontend/`: `npm ci && npm run dev`.
4. Set `VITE_API_BASE_URL=http://localhost:3000` in `frontend/.env.local`.

## Deploy to Kubernetes with Helm
See [docs/EXECUTION.md](docs/EXECUTION.md). Set a real image registry, database credentials,
and ingress hostname before deployment. Helm values are split by environment:
`helm/bakery/values-dev.yaml`, `values-staging.yaml`, and `values-prod.yaml`.

## GitHub Actions
Configure repository secrets:
- `REGISTRY_USERNAME`, `REGISTRY_PASSWORD` (Docker Hub example)
- `KUBE_CONFIG` (base64-encoded kubeconfig for the target cluster)
- `SONAR_TOKEN`, `SONAR_HOST_URL` (SonarQube server/token)
- `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD` (deployment database credentials)

Configure repository variables:
- `IMAGE_REPOSITORY` (e.g. `docker.io/yourname/sweet-crumb`)
- `K8S_NAMESPACE` (optional; defaults to `bakery`)

Workflow runs on pushes and pull requests. Pushes to `main` deploy `dev`; manual workflow
dispatch supports `dev`, `staging`, and `prod`. Protect production with GitHub Environment
approvals and branch protection. Do not commit secrets or kubeconfig files.

## Important practice notes 
- This is a learning baseline, not a payment processor. Checkout creates an order and records
  a `pending` payment status; integrate a PCI-compliant provider (e.g. Stripe/Razorpay) before
  accepting real payments. Never store card numbers/CVV.
- Change environment-specific UI text/colors in `frontend/src/config.js` and pass
  `VITE_APP_ENV` at frontend build time. The Helm chart also supports environment labels.
- For production, use managed MySQL (RDS), TLS ingress, external secret management, image signing,
  backups, resource tuning, and private networking. Avoid exposing MySQL publicly.
