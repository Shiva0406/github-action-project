#!/usr/bin/env bash
# Start a practice SonarQube Community instance with Docker Compose.
# For durable use, keep its volumes and put it behind authenticated TLS.
set -euo pipefail
mkdir -p "$HOME/sonarqube-data"
docker run -d --name sonarqube --restart unless-stopped \
  -p 9000:9000 \
  -v "$HOME/sonarqube-data/data:/opt/sonarqube/data" \
  -v "$HOME/sonarqube-data/extensions:/opt/sonarqube/extensions" \
  -v "$HOME/sonarqube-data/logs:/opt/sonarqube/logs" \
  sonarqube:community
echo "SonarQube starting at http://localhost:9000 (initial login admin/admin). Change password immediately."
