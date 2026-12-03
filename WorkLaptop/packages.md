# Packages

These are the tools that the configs in this folder need. The versions are the versions on the work laptop on 2026-12-03. To get the same setup, install these exact versions.

Run the commands in PowerShell 7. Run the `choco` commands in an Administrator shell.

## 1. Package managers

- winget: part of Windows 11 (App Installer).
- Chocolatey 2.5.0: https://chocolatey.org/install

## 2. winget packages

```powershell
$pkgs = @(
  @{ Id = 'Microsoft.PowerShell';      Version = '7.6.10.0' }
  @{ Id = 'glzr-io.glazewm';           Version = '3.10.1' }
  @{ Id = 'ZedIndustries.Zed';         Version = '1.31.0' }
  @{ Id = 'sxyazi.yazi';               Version = '26.9.1' }
  @{ Id = 'Zellij.Zellij';             Version = '0.44.3' }
  @{ Id = 'JanDeDobbeleer.OhMyPosh';   Version = '29.9.2' }
  @{ Id = 'junegunn.fzf';              Version = '0.74.4' }
  @{ Id = 'sharkdp.fd';                Version = '10.5.0' }
  @{ Id = 'jqlang.jq';                 Version = '1.8.2' }
  @{ Id = 'BurntSushi.ripgrep.MSVC';   Version = '15.2.0' }
  @{ Id = 'Gyan.FFmpeg';               Version = '9.0.1' }
  @{ Id = 'oschwartz10612.Poppler';    Version = '25.07.0-0' }
  @{ Id = 'ImageMagick.ImageMagick';   Version = '7.1.2.31' }
  @{ Id = 'charmbracelet.glow';        Version = '3.0.0' }
  @{ Id = 'JesseDuffield.lazygit';     Version = '0.66.1' }
  @{ Id = 'RedHat.Podman';             Version = '5.6.1' }
  @{ Id = 'Python.PythonInstallManager'; Version = '25.2.240.0' }
)
foreach ($p in $pkgs) {
  winget install --id $p.Id --version $p.Version --exact --accept-package-agreements --accept-source-agreements
}
```

If winget no longer has a version, it shows an error for that package. Then install the nearest version, and do a test of the config for that tool.

Zed updates itself. To stop the update, add `"auto_update": false` to `zed/settings.json`.

The GlazeWM installer can also install Zebar. If it does not, install Zebar 3.1.1 from https://github.com/glzr-io/zebar/releases/tag/v3.1.1.

After you install Python Install Manager, install Python 3.14.0:

```powershell
py install 3.14
```

The dotfiles backup script uses Python.

## 3. Chocolatey packages

```powershell
choco install git.install --version 2.50.1 -y
choco install nvm.install --version 1.2.2.20251229 -y
choco install zoxide --version 0.9.2 -y
choco install ripgrep --version 14.1.0 -y
choco install vim --version 9.2.110 -y
```

- Git for Windows 2.50.1 gives Git Bash. WezTerm starts `C:\Program Files\Git\bin\bash.exe`. Yazi uses `file.exe` from Git (see Environment variables).
- Two ripgrep versions are installed. In Git Bash, `C:\ProgramData\chocolatey\bin` comes first in PATH, so `rg` is 14.1.0 from Chocolatey.

After you install nvm, install Node.js 24.6.0. The Claude Code status line needs `node`.

```powershell
nvm install 24.6.0
nvm use 24.6.0
```

## 4. Other installers

- WezTerm nightly `20261108-035604-458a100c`. Do not install the stable release. For the installer and its checksum, see `wezterm/README.md`.
- Hack Nerd Font. WezTerm uses it. Install it with oh-my-posh:

  ```powershell
  oh-my-posh font install Hack
  ```

- Claude Code 2.1.335. Use the native installer. It installs to `%USERPROFILE%\.local\bin\claude.exe`:

  ```powershell
  & ([scriptblock]::Create((irm https://claude.ai/install.ps1))) 2.1.335
  ```

  Claude Code updates itself after the install.

- netcoredbg 3.2.0-1092, the .NET debug adapter for Zed. See `zed/README.md`.

## 5. Environment variables

Set these user variables. The installers set some of them.

| Name | Value | Set by |
|---|---|---|
| `YAZI_FILE_ONE` | `C:\Program Files\Git\usr\bin\file.exe` | You. Yazi needs it to find the file type. |
| `POSH_THEMES_PATH` | `C:\Program Files (x86)\oh-my-posh\themes\` | The oh-my-posh installer (machine variable). |
| `NVM_HOME` | `C:\ProgramData\nvm` | The nvm installer. |
| `NVM_SYMLINK` | `C:\nvm4w\nodejs` | The nvm installer. |

```powershell
[Environment]::SetEnvironmentVariable('YAZI_FILE_ONE', 'C:\Program Files\Git\usr\bin\file.exe', 'User')
```

The user PATH must include these folders:

- `%USERPROFILE%\.local\bin`: `claude` and the `keys` script.
- `%LOCALAPPDATA%\Programs\Zed\bin`: the `zed` command. Yazi opens text files with it.
- `%LOCALAPPDATA%\Zellij\`
- `C:\ProgramData\nvm` and `C:\nvm4w\nodejs`

winget adds the folders for yazi, fd, fzf, jq, ripgrep, FFmpeg, Poppler, glow, and lazygit.

## 6. Install order

1. Do the steps in sections 1 to 5.
2. Copy the files in this folder to their live paths. See the file map in `README.md`.
3. Make the GlazeWM login shortcut. See `glazewm/README.md`.
4. Install the Zed extensions. See `zed/README.md`.
5. Install the yazi plugins with `ya pkg install`. See `yazi/README.md`.
6. Install the Zebar widget packs. See `zebar/README.md`.
7. Install the Claude Code plugins and merge `claude/plugins.json`. See `README.md`.
8. Sign out and sign in again. Then the login shortcut starts GlazeWM and Zebar.
