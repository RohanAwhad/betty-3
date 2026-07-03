# betty-3

OpenCode plugin that suggests follow-up messages after the agent responds, appending them into the TUI prompt window.

## Structure

- `opencode_plugin/` — OpenCode plugin (hooks `experimental.text.complete`)
- `suggestion_server/` — FastAPI backend that generates suggestions (Python, port 4444)

## Install

Symlink the plugin into the global opencode plugins directory:

```bash
ln -sf "$(pwd)/opencode_plugin/index.ts" ~/.config/opencode/plugins/betty-3.ts
```

Add the dependency to `~/.config/opencode/package.json` for type resolution:

```json
{
  "dependencies": {
    "betty-3": "file:/path/to/betty-3/opencode_plugin"
  }
}
```

## Run

```bash
# Terminal 1: start the suggestion server
cd suggestion_server && uv run uvicorn main:app --port 4444

# Terminal 2: restart opencode (plugin picks up changes on restart)
```

The plugin will POST to `localhost:4444/suggest` after each agent response and append the returned suggestion to the TUI prompt.
