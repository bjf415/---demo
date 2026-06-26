#!/bin/bash
cd "$(dirname "$0")"
export PORT=${PORT:-3000}
export HOSTNAME=${HOSTNAME:-0.0.0.0}
echo "启动易达AI私教 Demo，端口 $PORT ..."
exec node server.js
