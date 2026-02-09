#!/bin/bash
echo "Stopping old backend service..."
pkill -f "node server.cjs" || true
sleep 2
echo "Starting backend..."
cd /root/CodeBuddy/pve/projects
nohup node server.cjs > production.log 2>&1 &
echo "Backend restarted on port 5000"