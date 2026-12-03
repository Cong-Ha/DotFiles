# Yazi

This folder has the yazi configuration.

| File | Live location |
|---|---|
| `config/yazi.toml` | `%APPDATA%\yazi\config\yazi.toml` |
| `config/keymap.toml` | `%APPDATA%\yazi\config\keymap.toml` |
| `config/init.lua` | `%APPDATA%\yazi\config\init.lua` |
| `config/package.toml` | `%APPDATA%\yazi\config\package.toml` |
| `config/plugins/` | `%APPDATA%\yazi\config\plugins\` |

## yazi.toml

- The column widths are 1, 3, and 4 (parent, current, preview).
- The `git` plugin shows the git status of each file and folder.
- The `piper` plugin shows Markdown files with `glow` in the preview pane.
- Text files open in Zed (`zed %*`). Without this opener, yazi on Windows opens text files in VS Code.

## keymap.toml

| Keys | Action |
|---|---|
| T | Maximize the preview pane, or restore it |
| g i | Open lazygit in the current folder |

## Plugins

`package.toml` lists the plugins and their pinned versions:

- `githead`: shows the git branch and status in the header.
- `git`: shows the git status of each file.
- `toggle-pane`: the T key.
- `piper`: previews from a shell command.

`init.lua` starts `githead` and `git`.

The `plugins/` folder is a copy of the installed plugins. To install the plugins from `package.toml`, run this command:

```sh
ya pkg install
```

## Shell integration

These files outside this folder are also part of the yazi setup:

- `bash/.bashrc`: the `y` function. When you quit yazi, the shell changes to the last directory.
- `powershell/Microsoft.PowerShell_profile.ps1`: the same `y` function for PowerShell.
- `keys/config/yazi.tsv`: the yazi keybindings that the `keys` command shows.

For previews, yazi uses fd, ripgrep, fzf, jq, zoxide, FFmpeg, Poppler, and glow. The `g i` key needs lazygit. See `packages.md`.

Image previews need the terminal image protocol. A multiplexer such as Zellij blocks it. For this reason, WezTerm starts Git Bash directly, not Zellij.
