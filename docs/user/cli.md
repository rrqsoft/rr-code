# CLI reference (`rrw`)

The `rrw` command runs and manages rrw servers, background services, remote access, threads, workflows, and diagnostics. Run `rrw --help` or `rrw <command> --help` for full flags.

See [Install rrw](./install.md#command-line) for installation (`curl -fsSL https://t3.codes/install.sh | sh`, `irm https://t3.codes/install.ps1 | iex`, or `npx rrw@latest`).

## Running and connecting

| Command                    | Description                                                                                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `rrw [path]` / `rrw start` | Start a foreground server and open the web app (optionally in a project directory).                                               |
| `rrw serve`                | Start the server without opening a browser (`--lan`, `--tailscale-serve`, `--host`, `--port`, `--base-dir`).                      |
| `rrw app [path]`           | Open a directory as a project/thread in the running desktop app.                                                                  |
| `rrw up`                   | Interactive setup for remote access (rrw Connect and/or LAN) plus background service (`--connect`, `--lan`, `--no-lan`, `--yes`). |
| `rrw connect`              | Manage rrw Connect (`rrw connect`, `--for <email>`, `request`, `status`, `login`, `logout`, `link`, `unlink`).                    |
| `rrw status`               | Show how other devices can reach this host (`--json`).                                                                            |
| `rrw pair`                 | Generate a one-time pairing URL / QR code (`--tailscale`, `--scope <scope>`).                                                     |

## Background service and updates

| Command                         | Description                                                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rrw service`                   | Manage the background service (`install`, `status`, `restart`, `uninstall`, `protect [--undo]`). See [Background service](./background-service.md). |
| `rrw update [version]`          | Update `rrw` and the service (`--channel nightly`, `--allow-downgrade`, `--yes`).                                                                   |
| `rrw install` / `rrw uninstall` | Install or remove the `rrw` launcher and background service (keeps `~/.rrw/userdata`).                                                              |

## Threads, projects, and workflows

| Command        | Description                                                                                                                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rrw thread`   | Script threads on the host (`start`, `send`, `show`, `list`; supports `--wait`, `--json`, `--worktree`, `--provider`, `--model`, `--option`). See [Host scripts](./outside-agents.md#host-scripts-rrw-thread). |
| `rrw project`  | Manage projects on the host (e.g. `rrw project add <path> --track <folder>`).                                                                                                                                  |
| `rrw workflow` | Start and steer durable workflows (`start`, `list`, `show`, `resume`, `cancel`, `questions`, `signal`, `withdraw`, `hooks`, `store`). See [Workflows](./workflows.md).                                         |

## Environments, auth, themes, and policy

| Command           | Description                                                                                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rrw environment` | Name this environment on every device (`rrw environment name "Big Box"`, `--reset`), or link peer environments (`link <addr> --pairing-code <code> --access <mode>`, `--from <file>`). |
| `rrw auth`        | Manage pairing codes, sessions, and rrw Connect device approvals (`pairing create`, `session list/revoke/issue`, `connect-device list/approve/revoke`).                                |
| `rrw theme`       | Manage server-published themes (`set <id>`, `clear`, `show`). See [Appearance](./appearance.md#environment-themes).                                                                    |
| `rrw policy`      | Validate, inspect, and generate MDM/GPO templates for [managed policies](./managed-policy.md) (`check`, `show`, `settings`, `templates`).                                              |

## Diagnostics and maintenance

| Command             | Description                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `rrw doctor`        | Inspect database size and reclaim disk space (`--dry-run`, `--fix`); names a settings file it cannot read. |
| `rrw browser setup` | One-time Linux host setup (AppArmor sandbox profile, libraries, fonts) for the headless preview browser.   |
| `rrw trace summary` | Summarize local server trace latency and errors (`--since 30m`, `--limit 50`).                             |
| `rrw triage`        | Launch Claude Code, Codex, or Antigravity in your terminal with the rrw triage playbook.                   |
| `rrw feedback`      | Send or inspect agent feedback reports (`list [--json]`, `--kind`, `--subject`, `--expected`, `--actual`). |
