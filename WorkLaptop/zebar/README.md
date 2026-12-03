# Zebar

Zebar 3.1.1 is the status bar. It is in `C:\Program Files\glzr.io\Zebar`.

| File | Live location |
|---|---|
| `settings.json` | `%USERPROFILE%\.glzr\zebar\settings.json` |
| `.marketplace/*.json` | `%USERPROFILE%\.glzr\zebar\.marketplace\` |

## Widget packs

`settings.json` starts one widget at startup: the `neon` widget, preset `default`, from the pack `echosonusharma.neon`.

These packs are installed:

- `echosonusharma.neon` 1.0.1: the active bar.
- `glzr-io.starter` 0.0.0: the starter pack. It is not active.

The `.marketplace` files record the pack ID and version only. The pack files are in `%APPDATA%\zebar\downloads\` and are not in the repo. To install a pack, open the Zebar marketplace from the Zebar tray icon. Then find the pack and install it.

## Start

Do not start Zebar from GlazeWM or from the Windows startup apps. `dynamic-bindings.ps1` starts Zebar after GlazeWM is ready, and starts it again if it stops. See `glazewm/README.md`.
