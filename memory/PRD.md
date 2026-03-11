# Jarvis AI Employee Dashboard - PRD

## Original Problem Statement
Build a Jarvis-style AI Employee on laptop that can actually do tasks - combining AI agent + automation tools + browser control. Architecture includes:
- Core Brain (Local AI Assistant via Ollama)
- AI Agent Layer (Open Interpreter style task execution)
- Automation Engine (n8n style workflows)
- Browser Control capability
- Voice interface (optional)

## User Choices
- No-cost setup (mock AI, ready for Ollama)
- Text-based interface
- Dark cyberpunk theme

## What's Been Implemented (Jan 2026)

### Backend (FastAPI + MongoDB)
- System status API with live metrics
- Tasks CRUD with execution simulation
- Workflows CRUD with node/edge structure
- AI Chat with mock responses (Ollama-ready)
- Activity logging system
- All APIs at /api/* prefix

### Frontend (React + Tailwind)
- Cyberpunk "Command Center" dashboard
- System status cards (AI Brain, Automation, Browser Control)
- KPI cards (Tasks, Completed, Workflows)
- Resource monitoring (CPU/Memory)
- AI Chat interface with message history
- Task Manager with create/run/delete
- Workflow Builder with visualization
- Activity Logs with terminal style
- Responsive sidebar navigation

### Design System
- Electric & Neon cyberpunk theme
- Space Grotesk + JetBrains Mono fonts
- Glassmorphism effects
- Cyan/Purple accent colors
- Grid background patterns

## User Personas
1. **Tech Enthusiast**: Wants personal AI assistant for automation
2. **Freelancer**: Automate repetitive tasks, find gigs
3. **Automation Beginner**: Learning workflow automation

## Core Requirements
- [x] Dashboard with system overview
- [x] Task management system
- [x] Workflow builder
- [x] AI chat interface
- [x] Activity logging
- [x] Cyberpunk visual design

## Backlog / Future Features

### P0 (Next)
- Real Ollama integration for local AI
- Task scheduling (cron-style)

### P1
- Browser automation with Playwright
- n8n-style visual workflow editor
- Webhook triggers

### P2
- Voice interface (Whisper)
- Multi-agent collaboration
- External integrations (Gmail, Sheets)

## Tech Stack
- Frontend: React 19, Tailwind CSS, Lucide Icons
- Backend: FastAPI, MongoDB, Motor
- Design: Cyberpunk/Electric Neon theme
