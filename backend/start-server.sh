#!/bin/bash
cd "$(dirname "$0")"

echo "🔍 Checking dependencies..."
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

echo "🚀 Starting backend server..."
node src/server.js

