# NextBlock — Electron Tetris

## Stack

- **Runtime:** Node.js, Electron `^42.0.1` (devDependency only)
- **Renderer:** HTML + CSS + vanilla JS (no framework detected)
- **Type:** CommonJS (`"type": "commonjs"`)
- **Entrypoint:** `index.js` (Electron main process)

## Commands

| Command | Usage |
|---|---|
| `npm start` | Launch Electron app (must define yourself; no script exists yet) |
| `npm test` | Placeholder: `echo "Error: no test specified"` |

No lint, format, typecheck, or build scripts configured.

## Project state

The repo is a **fresh scaffold** — only the initial commit with `package.json`, `package-lock.json`, `.gitignore`, `LICENSE`, and `node_modules/` exist. No application source code (`index.js`, HTML files, or game logic) has been committed yet.

## File conventions

- `index.js` — Electron main process entrypoint (must be created)
- No renderer entrypoint convention established yet

## Notes

- Electron is installed only as `devDependencies`; when packaging, ensure your bundler/package config accounts for this.
- `npm run` has no useful scripts — you will likely need to add a `"start"` script like `"electron ."` before the app can launch.
- No CI, pre-commit hooks, or linter config detected.
