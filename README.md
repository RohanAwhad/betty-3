# betty-3

OpenCode plugin that suggests follow-up messages after the agent responds, appending them into the TUI prompt window.

## Structure

- `opencode_plugin/` — OpenCode plugin (hooks `experimental.text.complete`)
- `suggestion_server/` — (planned) backend for generating suggestions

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

Restart opencode to load the plugin.
