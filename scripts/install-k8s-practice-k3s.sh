#!/usr/bin/env bash
# Optional single-node K3s install for a learning EC2 host; not a production EKS substitute.
set -euo pipefail
curl -sfL https://get.k3s.io | sh -
sudo chmod 644 /etc/rancher/k3s/k3s.yaml
mkdir -p "$HOME/.kube"
sudo cp /etc/rancher/k3s/k3s.yaml "$HOME/.kube/config"
sudo chown "$USER":"$USER" "$HOME/.kube/config"
echo "K3s installed. Restrict API port 6443 in the EC2 security group to your admin IP only."
