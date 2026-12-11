#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund --loglevel=error
npm run build --silent
exec node dist/src/index.js
