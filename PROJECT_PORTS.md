# wenzifabu Ports

This file is managed by Local Project Launcher.

## Port Table

| Role | Port | URL |
| --- | ---: | --- |
| Frontend | 3109 | http://localhost:3109 |
| Backend API | 8109 | http://localhost:8109 |
| Media service | 8209 | http://localhost:8209 |
| Admin | 9109 | http://localhost:9109 |
| WebSocket | 8309 | ws://localhost:8309 |

## Local Paths

- Media root: C:/codex/codex/wenzifabu/.data/media
- Obsidian test vault: C:/codex/codex/wenzifabu/.data/obsidian-vault

## Commands

- Start: `npm run dev:safe`
- Check ports: use Local Project Launcher or `node scripts/check-ports.js` if generated.
- Repair ports: use Local Project Launcher and confirm before applying changes.

## Do Not Use

- 3000
- 5173
- 8000
- 8080
- 5000
- 3306
- 5432
- 6379

Do not automatically kill unknown processes.
