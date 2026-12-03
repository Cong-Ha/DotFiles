# WezTerm

This folder has the WezTerm configuration for the work laptop (Windows 11).

| File | Live location |
|---|---|
| `.wezterm.lua` | `%USERPROFILE%\.wezterm.lua` |
| `.wezterm-theme` | `%USERPROFILE%\.wezterm-theme` |

## Version: nightly, not stable

Use a nightly build. Do not use the latest stable release.

- Installed build: `20261108-035604-458a100c` (nightly).
- Latest stable release: `20240203-110809-5046fc22` (February 2024). In December 2026, this is still the latest stable release on GitHub.

The stable `wezterm-mux-server` stops with a stack overflow (`0xc00000fd`) on Windows. The fault is in the process-info code. The code follows parent process IDs and does not stop when it finds a cycle. Many Claude Code panes make this cycle happen. The nightly build has a guard for the cycle.

Stay on nightly until a stable release after `20240203` includes this guard.

### Install the same build

The nightly download URL always gives the newest nightly build. It does not give `20261108-035604-458a100c`. For the same build, use the saved installer:

- File: `WezTerm-nightly-setup.exe`, 45,572,748 bytes.
- SHA-256: `3b810445119dd5360bcd98f4420fa0998bc70f86759bceb1ca03c891588f7833`
- Saved copy on the work laptop: `%USERPROFILE%\Downloads\wezterm-nightly\`. The repo does not hold the installer.
- Source commit: `458a100c` in https://github.com/wezterm/wezterm.

Before you run the saved installer, make sure that the checksum is correct:

```powershell
(Get-FileHash .\WezTerm-nightly-setup.exe -Algorithm SHA256).Hash
```

If the saved installer is not available, use the newest nightly from https://wezterm.org/install/windows.html. A newer nightly also has the guard for the process ID cycle. After the install, run `wezterm --version` to see the build.

The installer puts WezTerm in `C:\Program Files\WezTerm`.

CAUTION: At the end of setup, clear "Launch WezTerm". If the installer starts WezTerm, WezTerm and every pane get the RedirectionGuard policy from the installer. Then directory junctions fail with "untrusted mount point", and pnpm fails. If this occurs, stop WezTerm and `wezterm-mux-server.exe`. Then start WezTerm from the Start menu or Explorer.

## Session persistence

The GUI connects to a local mux server through a unix domain:

```lua
config.unix_domains = { { name = "unix" } }
config.default_gui_startup_args = { "connect", "unix" }
```

The panes run in `wezterm-mux-server.exe`, not in the window. When you close the window, the panes continue to run. The next WezTerm window attaches to them again. To end all sessions, close the panes, or stop `wezterm-mux-server.exe`.

## Shell

WezTerm starts Git Bash (`C:\Program Files\Git\bin\bash.exe -i -l`) in `%USERPROFILE%`.

Zellij is not the default program. A multiplexer layer blocks the image protocol that yazi uses for previews. Zellij is still installed. Type `zellij` to start it.

## GlazeWM

The configuration sets the OpenGL renderer through EGL:

```lua
config.front_end = "OpenGL"
config.prefer_egl = true
```

The default renderer races with GlazeWM. GlazeWM resizes the window before the GPU surface is ready, and WezTerm does not start. With OpenGL, WezTerm does not need a GlazeWM `window_rules` entry.

## Appearance

- Font: Hack Nerd Font, size 11.
- Cursor: blinking bar.
- Background: Windows "Tabbed" backdrop, with window opacity 0.
- Color scheme: the scheme in `.wezterm-theme`. If this file is empty or missing, WezTerm uses "Ayu Mirage".

## Claude Code tab badges

The tab title shows the state of Claude Code:

- 🔴: Claude Code waits for input.
- 🟢: Claude Code is done.

The hook script `claude/hooks/wez-state.sh` sets the badge with `wezterm cli set-tab-title`. The `format-tab-title` handler in `.wezterm.lua` shows the badge before the pane title.

The script does not use OSC user variables. On Windows, hook processes have no tty, so OSC sequences from a hook do not get to WezTerm.

## Key bindings

The configuration disables all default key bindings. Only these bindings are active:

| Keys | Action |
|---|---|
| Ctrl+V | Paste from the clipboard |
| Ctrl+Shift+\ | Split the pane, new pane on the right |
| Ctrl+Shift+- | Split the pane, new pane below |
| Ctrl+Shift+Arrow | Move focus to the pane in that direction |
| Ctrl+Shift+Alt+Arrow | Resize the pane by 3 cells |
| Ctrl+Shift+Z | Zoom the pane to the full window, or back |
| Ctrl+Shift+I | Select a pane by label and focus it |
| Ctrl+Shift+X | Swap the pane with a pane that you select |
| Ctrl+Tab / Ctrl+Shift+Tab | Next tab / previous tab |
| Ctrl+Shift+T | Open a new tab |
| Ctrl+Shift+W | Close the pane (asks first) |
| Ctrl+Shift+P | Open the command palette |
| Ctrl+Shift+S | Select a WezTerm color scheme. The choice goes into `.wezterm-theme`. |
| Ctrl+Shift+O | Select an oh-my-posh prompt theme. The choice goes into `~/.poshtheme`. |

The splits use physical keys (`phys:Backslash`, `phys:Minus`). With Shift, the mapped keys become `|` and `_`.

Ctrl+Shift+O types a command into the focused pane. Use it only at a bash prompt.

## Mouse

- Right-click: if text is selected, copy it. If no text is selected, paste from the clipboard.
- Triple-click: select the full semantic zone, for example the output of one command.

## Make changes

Before you change the live `.wezterm.lua`, make a copy and do a test of the copy:

```bash
wezterm --config-file /path/to/copy.lua show-keys
```

If the command shows an error, do not copy the file to `%USERPROFILE%`.
