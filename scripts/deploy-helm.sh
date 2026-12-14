#!/usr/bin/env bash
# Deploy one environment. Supply IMAGE_REPOSITORY, IMAGE_TAG and DB_PASSWORD.
set -euo pipefail
ENVIRONMENT="${1:-dev}"
case "$ENVIRONMENT" in dev|staging|prod) ;; *) echo "Usage: $0 dev|staging|prod"; exit 2 ;; esac
: "${IMAGE_REPOSITORY:?Set IMAGE_REPOSITORY, e.g. docker.io/yourname/sweet-crumb}"
: "${IMAGE_TAG:?Set IMAGE_TAG, e.g. a commit SHA}"
: "${DB_PASSWORD:?Set a strong DB_PASSWORD}"
helm upgrade --install sweet-crumb ./helm/bakery --namespace bakery --create-namespace \
  -f "helm/bakery/values-${ENVIRONMENT}.yaml" \
  --set api.image.repository="${IMAGE_REPOSITORY}-api" --set api.image.tag="$IMAGE_TAG" \
  --set web.image.repository="${IMAGE_REPOSITORY}-web" --set web.image.tag="$IMAGE_TAG" \
  --set-string mysql.auth.password="$DB_PASSWORD" --wait --timeout 5m
kubectl get pods,svc -n bakery
