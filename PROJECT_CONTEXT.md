# Tesktop Multitool — Project context

## Overview
Windows 10/11 desktop multitool. Stable baseline: 6.3.0 Unification. Beta is separate. Follow AGENTS.md; approved plans live in ROADMAP.md.

## Repository map
- `update.json`: stable update manifest (TesktopUpdateV1, version, name, package path, size, SHA-256, changes).
- `releases/Tesktop_multitool_6.3.0.zip`: stable application package; root inside archive is `Tesktop_multitool_6_3_0/`.
- `installer/Setup.cs`: C# Windows installer source.
- `.github/workflows/build-setup.yml`: Windows build (push or manual), verification and installer publication.
- `docs/index.html`, `docs/app.js`: project website files.
- `RELEASE_6.3.0.md`: current release notes and verification limitations. README.md provides the current public overview; update.json is the authoritative stable version manifest.

## Application and local data
Verified package entry names from installer CI: `Manifest.json`, `Launch.ps1`, `OnlineUpdateBridge.cs`, `UpdateFromZip.ps1`, `ReactionTrainer.ps1`, `Community62.ps1`, `Assets/CursorScheme_Diamond_16.json`. Application uses PowerShell and C# components. Installed app: `%LOCALAPPDATA%/DesktopBannerWidget/App`; settings: `%LOCALAPPDATA%/DesktopBannerWidget/settings.json`; backups: `%LOCALAPPDATA%/DesktopBannerWidget/Backups`. Preserve user data during upgrades.

6.2 features include games, achievements, cursor schemes, wallpapers, Quick Panel/hotkeys, desktop/game profiles, disk analysis, local app activity statistics, community profiles, medals, weekly tasks, ratings, seasons, moderated gallery, themes and Glass Mode. Live wallpapers pause on fullscreen or battery; glass has opaque fallback.

6.3 adds consolidated centers, local game records, wallpaper collections on demand and reminders. Legacy tool IDs remain for compatibility.

## Backend
Supabase/PostgreSQL supports server-side case accounting. Release notes confirm test DB checks and creator grant of 25 keys; ordinary free major-update key activation is separate after publication. Live activation status is not verified here. Keys are free, not purchasable or exchangeable. Verify actual schema, policies and RPCs before modifying backend; never put privileged secrets in client or docs.

## Build and update
ZIP installation uses Install.cmd. Existing stable users update from main menu via update.json; preserve settings and backups. CI verifies ZIP SHA-256, compiles Setup.cs using .NET Framework C# compiler with Windows Forms and embeds ZIP as Tesktop.Package.zip. EXE supports --verify and --test-install. CI checks fresh no-launch install and headless upgrade from 6.2.0, then publishes installer-6.3.0 with checksum if absent. Installer is unsigned. Keep manifest, package hash, installer and website consistent; publish only with authorization.

## Verification and scope
6.3 CI verified package hashes, Windows preflight (0 failures), fresh install and headless 6.2.0 upgrade with preserved settings and backup. Interactive Windows 11 and complete backend authorization checks remain necessary. This is a compact baseline derived from README.md, RELEASE_6.2.0.md, update.json, release commit and build-setup.yml, not a complete source audit. Internal package source, full repository tree and live database schema have not been inspected for this document. Inspect relevant implementation before edits; update only affected sections as facts are verified.
