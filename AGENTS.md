# AGENTS.md

## What this is

An OpenCode plugin (`opencode_plugin/`) that hooks `experimental.text.complete` to suggest follow-up messages in the TUI prompt. Runs inside the OpenCode plugin runtime (Bun).

## Architecture

- `opencode_plugin/index.ts` — single plugin entry point. Exports `Betty3Plugin`. Uses `@opencode-ai/plugin` types.
- `suggestion_server/` — planned backend (not yet implemented).
- Plugin is loaded via symlink: `~/.config/opencode/plugins/betty-3.ts` -> `opencode_plugin/index.ts`
- Types resolve from `~/.config/opencode/node_modules/@opencode-ai/plugin`

## Plugin gotchas

- The `plugin` config array in `opencode.json` resolves from `~/.cache/opencode/node_modules/`, NOT `~/.config/opencode/node_modules/`. For local dev, use the symlink approach into `~/.config/opencode/plugins/`.
- Plugin loading is not logged at INFO level. To verify the hook fires, test with a message and check if text appears in the TUI prompt area.
- Must restart opencode after any plugin file changes.

## Testing

No test suite. Manual testing only: launch opencode, send a message, verify the prompt area gets populated with a suggestion after the agent responds.
