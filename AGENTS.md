# Tesktop Multitool — AI development rules

## Modes
- ECO is default: small fixes, UI changes, documentation and straightforward features.
- Automatically use NORMAL for complex changes, authentication, Supabase, security, installers and releases. PRO is not used.
- Prefer Instant for ECO; recommend Medium when needed for NORMAL. Do not claim to switch the user's model automatically.

## Token economy
- Read only relevant files and sections. Use targeted searches; avoid repeated reads and full repository dumps.
- Make minimal focused changes; preserve unrelated working code and existing conventions.
- Keep responses concise, avoid repeating requirements or printing full files unnecessarily.
- Ask only blocking questions. Batch related operations where practical.

## Quality and safety
- Verify the changed behavior and affected dependencies. Expand checks when risk warrants it; never skip necessary security checks to save tokens.
- Never expose secrets or weaken authentication, authorization or data protection.
- Do not publish releases or perform destructive operations without user authorization.
- Report changes, checks actually performed, and remaining limitations briefly.

## Project context
- Consult relevant sections of PROJECT_CONTEXT.md and ROADMAP.md when available; verify against current code.
- Update only affected documentation sections. Do not invent architecture or roadmap commitments.
