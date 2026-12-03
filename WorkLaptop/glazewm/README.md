# GlazeWM

This folder has the GlazeWM configuration and two PowerShell scripts.

| File | Live location |
|---|---|
| `config.yaml` | `%USERPROFILE%\.glzr\glazewm\config.yaml` |
| `dynamic-bindings.ps1` | `%USERPROFILE%\.glzr\glazewm\dynamic-bindings.ps1` |
| `capture-zebar-state.ps1` | `%USERPROFILE%\.glzr\glazewm\capture-zebar-state.ps1` |

## dynamic-bindings.ps1: monitor detection

GlazeWM 3.x binds a workspace to a monitor index. The index is the position of the monitor from left to right. At each desk, the same index is on a different screen. Thus a fixed `workspaces` list in `config.yaml` does not work at more than one desk.

`dynamic-bindings.ps1` starts GlazeWM, and not the GlazeWM installer shortcut. The script does these steps:

1. It starts GlazeWM with no workspace bindings, so that it can read all monitors.
2. It makes a signature from the `hardwareId` of each connected monitor.
3. It finds the desk profile for this signature in the `$deskProfiles` table at the top of the script.
4. It writes the workspaces between the `GENERATED-WORKSPACES-START` and `GENERATED-WORKSPACES-END` markers in `config.yaml`.
5. It starts GlazeWM again with the new bindings.
6. It stays in the background as a supervisor.

The desk profiles:

- `home`: laptop panel, LG ULTRAGEAR+, GN32DB, and LG ULTRAGEAR in portrait. Workspaces: 0 laptop, 1 to 7 ULTRAGEAR+, 8 GN32DB, 9 portrait.
- `office`: laptop panel and two 4K monitors. Workspaces: 1 to 8 laptop, 9 left 4K, 0 right 4K.
- No match: the laptop gets 0, 1, 2, 3, 7, 8, and 9. The external monitors get 4, 5, and 6 from left to right.

To add a desk, add an entry to `$deskProfiles`. Do not edit the workspaces between the markers in `config.yaml`. The script writes over them.

The supervisor does these tasks:

- It starts Zebar after GlazeWM is ready. `startup_commands` in `config.yaml` is empty for this reason.
- If GlazeWM stops, it starts GlazeWM again. After 5 crashes in 5 minutes, it stops and writes a note in the log.
- It reads the display layout every 5 seconds. If the layout changes and then stays the same for 10 seconds, it runs the script again. This occurs when you dock or undock.

To detect the monitors again by hand, push Alt+Shift+M. This key runs the script.

The script writes `supervisor.log` and `supervisor.pid` in the same folder. These files are not in the repo.

### Start at login

A shortcut in the Startup folder runs the script at login. The shortcut is not in the repo. To make it again, run this command in PowerShell:

```powershell
$lnk = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\GlazeWM (dynamic bindings).lnk"
$s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
$s.TargetPath = "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe"
$s.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$env:USERPROFILE\.glzr\glazewm\dynamic-bindings.ps1`""
$s.WorkingDirectory = "$env:USERPROFILE\.glzr\glazewm"
$s.WindowStyle = 7
$s.Save()
```

## capture-zebar-state.ps1

This script is a diagnostic tool for the fault where Zebar is missing from some monitors. Run it while the fault is visible. It only reads state. It adds a snapshot to `zebar-diagnostics.log` in the same folder.

## Notes

- Keep `config.yaml` ASCII only. The script reads and writes the file again, and Windows PowerShell 5.1 can change non-ASCII characters.
- `config.yaml` contains the path `C:\Users\CongHa\.glzr\glazewm\dynamic-bindings.ps1` for the Alt+Shift+M key. On a different account, change this path.
- WezTerm uses the OpenGL renderer so that it starts correctly under GlazeWM. See `wezterm/README.md`.
