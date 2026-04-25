#!/bin/bash

# Rapid Crisis Response - Local Development Setup
# Usage: ./setup.sh <command>

set -e

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_ROOT/infra/docker"

COMPOSE_FILE="docker-compose.local.yml"

case "$1" in
    start)
        echo "=== Starting Crisis Response Development Environment ==="
        docker compose -f $COMPOSE_FILE up -d
        echo ""
        echo "=== Services Started ==="
        echo "API:        http://localhost:8000"
        echo "API Docs:   http://localhost:8000/docs"
        echo "ML:        http://localhost:8001"
        echo "Web:      http://localhost:3000"
        echo "PostgreSQL: localhost:5432"
        echo "Redis:    localhost:6379"
        ;;
    stop)
        echo "=== Stopping Services ==="
        docker compose -f $COMPOSE_FILE down
        ;;
    restart)
        echo "=== Restarting Services ==="
        docker compose -f $COMPOSE_FILE restart
        ;;
    status)
        docker compose -f $COMPOSE_FILE ps
        ;;
    rebuild)
        echo "=== Rebuilding Services ==="
        docker compose -f $COMPOSE_FILE build --no-cache
        ;;
    logs)
        if [ -n "$2" ]; then
            docker compose -f $COMPOSE_FILE logs -f "$2"
        else
            docker compose -f $COMPOSE_FILE logs -f
        fi
        ;;
    *)
        echo "Usage: $0 <command>"
        echo ""
        echo "Commands:"
        echo "  start    - Start all services"
        echo "  stop    - Stop all services"
        echo "  restart - Restart all services"
        echo "  status  - Show service status"
        echo "  rebuild - Rebuild Docker images"
        echo "  logs    - View logs (optional: service name)"
        ;;
esac