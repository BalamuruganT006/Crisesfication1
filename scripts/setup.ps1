# Rapid Crisis Response - Local Development Setup
# Run this script to start the entire stack locally

param(
    [string]$Action = "start"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot

function Start-Development {
    Write-Host "=== Starting Crisis Response Development Environment ===" -ForegroundColor Cyan

    # Check prerequisites
    Write-Host "`nChecking prerequisites..." -ForegroundColor Yellow

    $docker = Get-Command docker -ErrorAction SilentlyContinue
    if (-not $docker) {
        Write-Host "ERROR: Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
        exit 1
    }

    Write-Host "Docker: Found" -ForegroundColor Green

    # Start services
    Write-Host "`nStarting services..." -ForegroundColor Yellow

    Push-Location "$ProjectRoot\infra\docker"
    try {
        docker compose -f docker-compose.local.yml up -d
        if ($LASTEXITCODE -ne 0) {
            throw "Docker Compose failed"
        }
    }
    finally {
        Pop-Location
    }

    Write-Host "`n=== Services Started ===" -ForegroundColor Green
    Write-Host ""
    Write-Host "Services:" -ForegroundColor White
    Write-Host "  - API:        http://localhost:8000" -ForegroundColor White
    Write-Host "  - API Docs:  http://localhost:8000/docs" -ForegroundColor White
    Write-Host "  - ML:        http://localhost:8001" -ForegroundColor White
    Write-Host "  - Web:       http://localhost:3000" -ForegroundColor White
    Write-Host "  - PostgreSQL: localhost:5432" -ForegroundColor White
    Write-Host "  - Redis:     localhost:6379" -ForegroundColor White
    Write-Host ""
    Write-Host "To stop: .\setup.ps1 stop" -ForegroundColor Cyan
}

function Stop-Development {
    Write-Host "=== Stopping Crisis Response Services ===" -ForegroundColor Cyan

    Push-Location "$ProjectRoot\infra\docker"
    try {
        docker compose -f docker-compose.local.yml down
    }
    finally {
        Pop-Location
    }

    Write-Host "Services stopped." -ForegroundColor Green
}

function Status-Development {
    Write-Host "=== Checking Service Status ===" -ForegroundColor Cyan

    Push-Location "$ProjectRoot\infra\docker"
    try {
        docker compose -f docker-compose.local.yml ps
    }
    finally {
        Pop-Location
    }
}

function Rebuild-Services {
    Write-Host "=== Rebuilding Services ===" -ForegroundColor Cyan

    Push-Location "$ProjectRoot\infra\docker"
    try {
        docker compose -f docker-compose.local.yml build --no-cache
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed"
        }
    }
    finally {
        Pop-Location
    }

    Write-Host "Build complete." -ForegroundColor Green
}

function View-Logs {
    param([string]$Service = "")
    Write-Host "=== Viewing Logs ===" -ForegroundColor Cyan

    Push-Location "$ProjectRoot\infra\docker"
    try {
        if ($Service) {
            docker compose -f docker-compose.local.yml logs -f $Service
        } else {
            docker compose -f docker-compose.local.yml logs -f
        }
    }
    finally {
        Pop-Location
    }
}

# Main
switch ($Action) {
    "start" { Start-Development }
    "stop" { Stop-Development }
    "restart" { Stop-Development; Start-Development }
    "status" { Status-Development }
    "rebuild" { Rebuild-Services }
    "logs" { View-Logs }
    default {
        Write-Host "Usage: .\setup.ps1 <command>" -ForegroundColor White
        Write-Host ""
        Write-Host "Commands:" -ForegroundColor White
        Write-Host "  start    - Start all services" -ForegroundColor White
        Write-Host "  stop    - Stop all services" -ForegroundColor White
        Write-Host "  restart - Restart all services" -ForegroundColor White
        Write-Host "  status  - Show service status" -ForegroundColor White
        Write-Host "  rebuild - Rebuild Docker images" -ForegroundColor White
        Write-Host "  logs    - View logs" -ForegroundColor White
    }
}