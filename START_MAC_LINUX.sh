#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
echo "Festomuhely: http://localhost:8080"
exec node src/server.js
