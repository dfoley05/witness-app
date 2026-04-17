#!/bin/bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_PORT=${APP_PORT:-3001}

echo "Building frontend..."
cd "$DIR/frontend"
npm run build

echo "Starting backend on port $APP_PORT..."
cd "$DIR/backend"
PORT=$APP_PORT node index.js
