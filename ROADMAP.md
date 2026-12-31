# Tesktop Multitool — Roadmap

## Current stable release
- 6.3.0 — Unification.

## 6.3.0 Unification — scope and follow-up
Original approved scope below. Unchecked items are not individually verified; see RELEASE_6.3.0.md for shipped changes and limitations.

### Tool consolidation
- [ ] Rename Desktop Banner to Banner; preserve existing settings and shortcuts.
- [ ] Gaming Center: merge game library and FPS/diagnostics; share activity tracking, game profiles and resource monitoring.
- [ ] Personalization Center: merge wallpapers, cursors, live wallpapers and theme editor.
- [ ] PC Control: merge Quick Panel, desktop profiles and Mouse Manager; shared favorites, quick actions and hotkeys.
- [ ] CS Center: merge Helper CS and FACEIT.
- [ ] Productivity Center: merge Notes and Schedule.
- [ ] Community Center: consolidate profile, cases, achievements, rankings and seasons.
- [ ] Reorganize main menu, unify UI, remove duplicate functionality and optimize startup/RAM.

### Tool improvements
- [ ] Banner: weather, timer, stopwatch, upcoming events.
- [ ] Productivity Center: tasks, reminders, configurable Pomodoro.
- [ ] PC Control: sound, power, startup management, multi-app launch and profile switching.
- [ ] Windows Manager: fix window cropping; save window layouts and placement templates.
- [ ] Storage Manager: large files/folders, duplicates, temporary files, empty folders, file-type sorting, disk usage history, operation history, cleanup preview and reversible operations where possible; use Recycle Bin for recoverable deletions.
- [ ] Activity Manager: screen time, daily/weekly/monthly statistics, categories, focus mode and break reminders.
- [ ] Stream Tools: stream timer, soundboard, equipment checks and shared hotkeys.
- [ ] Personalization Center: automatic wallpaper changes, theme scheduling, appearance packs and import/export.

### Wallpaper collections
- [ ] Replace low-quality AI-generated wallpapers with curated Nature, Space, Minimalism, Cities, Cars and Anime collections.
- [ ] 2–3 images per collection (12–18 total), genuine 2K/4K, no watermarks or artificial upscaling; verify redistribution licenses.
- [ ] Collection browsing, previews, light/dark options, on-demand downloads and additional VIP collections.

### Game Center
- [ ] Retain reaction, accuracy, matching pairs, numbers in order and tic-tac-toe.
- [ ] Add chess, snake, 2048, battleship, ping-pong and Flappy Bird-style game with original assets.
- [ ] Chess: Chess.com-inspired visual layout with original/licensed assets, green/cream board, classic pieces, animations, move history, legal move highlights, color choice, local two-player, undo, clocks, save/resume, statistics and offline bots at approximate Elo 100, 250, 400, 500, 750, 1000, 1500, 2000.
- [ ] Challenges, achievements, difficulty, records, progress, favorites, offline play and game time statistics.
- Excluded: checkers, minesweeper, sudoku, sliding puzzle, connect four, reversi, arkanoid.

### VIP and roles
- [ ] VIP: exclusive themes/wallpapers/cursors, animated avatar/profile background, interface effects, gold badge, game cosmetics, advanced statistics, cloud settings sync, additional desktop templates, bonus keys from tasks and advanced theme editor.
- [ ] USER: core tools, all 11 games and chess bot levels, standard themes, achievements and rankings.
- [ ] BETA TESTER: early access, badge and tester achievements.
- [ ] MODERATOR: content and complaint moderation.
- [ ] ADMIN: user/moderator and server event management.
- [ ] CREATOR: VIP benefits, unique appearance and project administration.
- [ ] Verify existing role implementation before migration; enforce permissions server-side, independently of VIP. No paid competitive advantage.

### Community
- [ ] Daily rewards, activity calendar, rare medals, gifts to friends, seasonal events, in-app notifications, achievement showcase, contributor badges and remaining VIP time.
- VIP acquisition history is excluded.

### Release
- [ ] Verify settings migration, security, clean installation and upgrade from stable 6.2.0.
- [ ] Test tools and games; build installer; update website and documentation; publish stable only after verification.

## Future updates
No additional approved items yet.

## Known issues
- Window cropping works poorly according to the project owner; reproduce and fix during 6.3.0 development.

## Completed milestones
- [x] Publish 6.2.0 Beyond Desktop.
- [x] Publish 6.3.0 Unification ZIP and stable update feed.
- [x] Add AGENTS.md with ECO/NORMAL development rules.
- [x] Create ROADMAP.md.
- [x] Record approved 6.3.0 roadmap.

## Maintenance
- Record approved plans only; distinguish proposals from commitments.
- Mark completed items only after verification.
- Update affected sections only. Keep this file concise.
- ECO/Instant for simple work; NORMAL/Medium for complex implementation, security, Supabase and release work. PRO is not used.
