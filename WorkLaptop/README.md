# WorkLaptop

Snapshot of the configs on the work laptop (Windows 11, user `CongHa`). The files are copied verbatim, so some contain `C:\Users\CongHa` and `C:\Program Files` paths.

Sync is manual. To apply a file, copy it to its live path.

## Set up a new laptop

To get the same setup on a new laptop, do the steps in `packages.md`, section 6 (Install order). That file gives the exact version of each tool. Each tool folder has a README with the remaining setup steps:

- `wezterm/README.md`: the nightly build, the installer checksum, and the key bindings.
- `glazewm/README.md`: monitor detection, desk profiles, and the login shortcut.
- `zebar/README.md`: the widget packs.
- `yazi/README.md`: the plugins and the Zed opener.
- `zed/README.md`: the extensions, the dev extensions, and netcoredbg.

## File map

| Repo file | Live path |
|---|---|
| `wezterm/.wezterm.lua` | `%USERPROFILE%\.wezterm.lua` |
| `wezterm/.wezterm-theme` | `%USERPROFILE%\.wezterm-theme` |
| `glazewm/config.yaml` | `%USERPROFILE%\.glzr\glazewm\config.yaml` |
| `glazewm/dynamic-bindings.ps1` | `%USERPROFILE%\.glzr\glazewm\dynamic-bindings.ps1` |
| `glazewm/capture-zebar-state.ps1` | `%USERPROFILE%\.glzr\glazewm\capture-zebar-state.ps1` |
| `zebar/settings.json` | `%USERPROFILE%\.glzr\zebar\settings.json` |
| `zebar/.marketplace/*.json` | `%USERPROFILE%\.glzr\zebar\.marketplace\` |
| `keys/bin/keys` | `%USERPROFILE%\.local\bin\keys` |
| `keys/config/` | `%USERPROFILE%\.config\keys\` |
| `bash/.bashrc` | `%USERPROFILE%\.bashrc` |
| `bash/.bash_profile` | `%USERPROFILE%\.bash_profile` |
| `bash/.poshtheme` | `%USERPROFILE%\.poshtheme` |
| `powershell/Microsoft.PowerShell_profile.ps1` | `%USERPROFILE%\Documents\PowerShell\Microsoft.PowerShell_profile.ps1` |
| `powershell/powershell.config.json` | `%USERPROFILE%\Documents\PowerShell\powershell.config.json` |
| `zellij/config.kdl` | `%APPDATA%\Zellij\config\config.kdl` |
| `git/.gitconfig` | `%USERPROFILE%\.gitconfig` |
| `git/ignore` | `%USERPROFILE%\.config\git\ignore` |
| `windows-terminal/settings.json` | `%LOCALAPPDATA%\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState\settings.json` |
| `yazi/config/` | `%APPDATA%\yazi\config\` |
| `zed/settings.json` | `%APPDATA%\Zed\settings.json` |
| `zed/AGENTS.md` | `%APPDATA%\Zed\AGENTS.md` |
| `claude/statusline.mjs` | `%USERPROFILE%\.claude\statusline.mjs` |
| `claude/hooks/wez-state.sh` | `%USERPROFILE%\.claude\hooks\wez-state.sh` |
| `claude/skills/*` | `%USERPROFILE%\.claude\skills\` |
| `claude/plugins.json` | Merge into `%USERPROFILE%\.claude\settings.json` |

Notes:
- `git/.gitconfig` has the email replaced with `<your-email>`. Set it after you copy the file.
- `wezterm/.wezterm-theme` and `bash/.poshtheme` are state files. The theme pickers in WezTerm (Ctrl+Shift+S and Ctrl+Shift+O) write them.
- WezTerm must be a nightly build. See `wezterm/README.md`.
- GlazeWM starts from `dynamic-bindings.ps1`, which sets the workspaces for each desk. The login shortcut is not in the repo. See `glazewm/README.md`.
- `zed/settings.json` has the `context_servers` block removed. See `zed/README.md`.
- For the yazi setup, see `yazi/README.md`.
- Zebar pack files are not in the repo. See `zebar/README.md`.
- To install the tools, see `packages.md`.

## Claude Code plugins

`claude/plugins.json` holds these keys from `settings.json`:

- `statusLine`: runs `node ~/.claude/statusline.mjs`. The status line needs `node` on PATH.
- `hooks`: the `UserPromptSubmit`, `Notification`, and `Stop` hooks run `claude/hooks/wez-state.sh`. The script shows the Claude Code state in the WezTerm tab title. See `wezterm/README.md`.
- `enabledPlugins` and `extraKnownMarketplaces`.

Merge these keys into `%USERPROFILE%\.claude\settings.json`. Then install the plugins:

```sh
claude plugin marketplace add anthropics/claude-plugins-official
claude plugin marketplace add ayghri/i-have-adhd
claude plugin install superpowers@claude-plugins-official
claude plugin install claude-md-management@claude-plugins-official
claude plugin install csharp-lsp@claude-plugins-official
claude plugin install typescript-lsp@claude-plugins-official
claude plugin install clangd-lsp@claude-plugins-official
claude plugin install rust-analyzer-lsp@claude-plugins-official
claude plugin install postman@claude-plugins-official
claude plugin install i-have-adhd@i-have-adhd
```

## Not in this folder

- Secrets: the Zellij `tokens.db`, `.config\containers\auth.json`, `.claude\.credentials.json`, and `.claude.json`.
- Generated files: logs, `.bak` copies, Zebar downloads, and oh-my-posh caches.
- Company data: work skills, commands, rules, MCP servers, telemetry settings, and work plugins.
