# Zed

This folder has the Zed configuration.

| File | Live location |
|---|---|
| `settings.json` | `%APPDATA%\Zed\settings.json` |
| `AGENTS.md` | `%APPDATA%\Zed\AGENTS.md` |

## Removed from the repo copy

The backup script removes the `context_servers` block from `settings.json`. This block holds the MCP servers for work and an API token. The live file keeps the block.

After you copy `settings.json` to a new machine, add your own `context_servers` block if necessary.

## Settings

- `cli_default_open_behavior` is `existing_window`. When you run `zed <file>`, the file opens in the Zed window that is open. Yazi uses `zed` to open text files (see `yazi/README.md`).
- `use_podman` is `true`. Dev containers use Podman, not Docker.
- The project, outline, collaboration, and git panels are on the right. The agent panel is on the left.
- The agent server `claude-acp` starts in `auto` mode, with `fast` on.
- Telemetry is off.
- Theme: "Carbonfox - blurred" (dark). Icon theme: "Symbols Icon Theme". Both come from Zed extensions.
- Font sizes: UI 16, editor 15.

## Paths for this machine

Two settings point to files on this laptop. On a different machine, change or remove them:

- `dap.netcoredbg.binary`: netcoredbg 3.2.0-1092, the .NET debug adapter. The `zed-netcoredbg` dev extension uses it. This version supports .NET 10.
- `lsp.rmv.settings.server_path`: the language server of the RMV dev extension. Zed runs it with its own Node.js.

## Version

Zed 1.31.0, installed with winget to `%LOCALAPPDATA%\Programs\Zed`. See `packages.md`.

## Extensions

Install these extensions from the Zed extension page (Ctrl+Shift+X). The versions are the installed versions on 2026-12-03.

Extensions that the settings use:

- `nvim-nightfox` 0.10.6: gives the theme "Carbonfox - blurred".
- `symbols` 1.2.0: gives the icon theme "Symbols Icon Theme".

Languages and tools:

- `csharp` 1.3.0
- `powershell` 0.4.3
- `terraform` 0.1.9
- `dockerfile` 0.3.0
- `html` 0.3.2
- `csv` 0.0.3
- `rainbow-csv` 1.1.0
- `postgres-language-server` 0.1.1
- `codebook` 0.2.15

Other themes:

- `catppuccin` 0.2.27
- `dracula` 1.1.2
- `github-dark-default` 1.0.10
- `github-theme` 0.1.9
- `kanagawa-themes` 0.1.2
- `macos-classic` 0.4.0
- `material-dark` 0.0.3
- `nord` 0.1.7
- `one-dark-pro` 0.0.11
- `snazzy` 0.1.3
- `the-dark-side` 0.3.0
- `tokyo-night` 0.10.0

Other icon themes:

- `bearded-icon-theme` 0.4.0
- `catppuccin-icons` 1.24.0
- `charmed-icons` 0.10.0
- `colored-zed-icons-theme` 0.3.1
- `jetbrains-new-ui-icons` 2.2.1
- `material-icon-theme` 1.3.2
- `monospace-icon-theme` 0.1.6
- `phosphor-icons-theme` 0.1.0
- `seti-icons` 0.0.1

## Dev extensions

Two extensions are dev extensions. They are not on the Zed extension page.

`netcoredbg` 1.0.0 gives the .NET debug adapter:

1. Install rustup, then run `rustup default stable`.
2. Clone https://github.com/qwadrox/zed-netcoredbg to `%LOCALAPPDATA%\zed-dev-extensions\zed-netcoredbg`. The installed commit is `ebba62d`.
3. In Zed, open the extension page and click "Install Dev Extension". Then select the cloned folder.
4. Download netcoredbg 3.2.0-1092 from https://github.com/Samsung/netcoredbg/releases. Extract it to `%LOCALAPPDATA%\netcoredbg\3.2.0-1092\`, so that `netcoredbg.exe` is in that folder.

Version 3.2.0-1092 supports .NET 10. An older netcoredbg 3.1.3-1 is in `%LOCALAPPDATA%\netcoredbg\netcoredbg\`, and this folder is in the user PATH. Zed does not use it, because `dap.netcoredbg.binary` sets the path.

`rmv` 0.1.0 is a local project in `%USERPROFILE%\RiderProjects\rmv-zed`. It has no commits and no remote, so you cannot install it from a repo. If you do not have the project, remove the `lsp.rmv` block from `settings.json`.

## AGENTS.md

`AGENTS.md` holds the instructions for commit messages that the Zed agent writes.
