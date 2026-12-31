# satellite-capacity-allocation

Next.js app (`src/app/`) that maps synthetic satellite demand, supply and capacity allocation with deck.gl. The data in `public/data/mock/` is written by the Python generators in `scripts/`.

## Commands

Fresh worktree: run `pnpm bootstrap` first. It needs Node 24 (`.nvmrc`) and uv; run `corepack enable` once so `pnpm` matches `packageManager`.

| Command                  | Does                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `pnpm bootstrap`         | installs pnpm packages and the uv Python environment                                                    |
| `pnpm dev`               | Next.js dev server                                                                                      |
| `pnpm lint`              | format check and lint for TypeScript (Prettier, ESLint) and Python (Ruff), plus doc frontmatter         |
| `pnpm format`            | rewrites files with Prettier and Ruff                                                                   |
| `pnpm typecheck`         | `tsc` for the app, Pyright (basic mode) for `scripts/`                                                  |
| `pnpm test`              | Vitest: every dataset the control panel can select (`src/app/config/scenarios.ts`) loads from `public/` |
| `pnpm verify`            | lint, typecheck, test; CI runs it on every PR                                                           |
| `pnpm generate-all-data` | rewrites `public/data/mock/` (`generate-*-py` scripts run one generator)                                |

- One command surface: Python is tooling for the data, so its checks run inside the pnpm scripts (no Makefile). Python deps live in `pyproject.toml` and `uv.lock`; run scripts with `uv run`.
- `public/data/mock/` is generated, so `.prettierignore` skips it. Regenerate it rather than editing it by hand.

<!-- dev-home:standards:start -->
<!-- Managed by dev-home sync-standards.sh. Edit repo-rules.md in dev-home, not here. -->

## Standards

Shared across Blake's repos. Repo-specific sections of this file override these rules.

### Commands

Exact commands are listed elsewhere in this file. Every repo has `bootstrap`, `dev`, `lint`, `format`, `typecheck`, `test`, `verify`; `services` if it has backing services.

- Fresh worktree or sandbox: run `bootstrap` first. It never starts services. Never run `pnpm setup` (pnpm builtin; edits shell config).
- Start services only when the task needs them (`services`, or `dev`).
- Never hardcode ports. HTTP via portless (`PORT`); databases via `*_URL` vars in `.env`.
- Agents and sandboxes run `dev` with `PORTLESS_HTTPS=0` (no local CA or sudo) or `PORTLESS=0` (no proxy).
- Run `format` before committing; `lint` fails on unformatted files. Never hand-format or argue style: the formatter's defaults win.
- Run `verify` before claiming done.
- Package managers: pnpm for JS (`packageManager` field, `pnpm-lock.yaml`; never npm or yarn), uv for Python. Commands run as `pnpm <script>`.

### Testing

- Add a test only when it catches a failure nothing else catches. Extend an existing test before adding one.
- No tautological tests: no asserting mocks, restating the implementation, or testing the framework or type checker.
- Test behavior through public interfaces. A bug fix comes with a test that fails without it.
- Prove a new check bites: make it fail once on a planted violation before trusting it. A check that warns and exits 0 checks nothing.
- Every check runs in `verify` (or CI). A check script nothing runs rots; wire it in or delete it.

### Git and PRs

- Conventional Commits: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.
- Never push, force-push, or commit directly to the default branch. Every change lands through a PR, squash-merged. Applies even where GitHub doesn't enforce it.
- Branch `<type>/<slug>`. Rename agent-prefixed branches (`claude/`, `cursor/`, `codex/`) before the first push.
- Commit subject `<type>(<scope>): <summary>`, imperative, lowercase, no period. Body says why.
- Issue titles are plain prose naming the outcome. Never a type prefix (`feat:`, `docs:`, `epic:`): the `epic`/`feature`/`task` label and sub-issue links carry type and hierarchy. The prefix belongs to commits, branches and PR titles only.
- Before opening a PR, run `/code-review` then `/simplify` on the diff and apply what they find. If the change touches auth, secrets, permissions or CI, also run `/security-review`. Re-run `verify` afterward. Say in the PR body (Testing) which ran. Skip only for a docs-only or typo change, and say so.
- Review rounds: at most 3 rounds of review fixes per PR. After the third, stop patching and reconsider the approach with Blake.
- Repeated findings: when a review flags the same thing twice, move it into `REVIEW.md`, these rules, or a lint rule, so it stops coming back.
- `REVIEW.md` tells reviewers what matters in the repo. Its managed block is synced from dev-home `review-rules.md`; repo-specific lines go below the block.
- Open PRs ready for review, not as drafts, even if the agent's default says otherwise.
- Merge mode: every task is "merge when checks pass" (the default) or "ask me first". Blake sets it in words, at the start or any time before the merge; the latest word wins. In "ask me first", add the `ask-first` label to the PR (create it if missing) and wait for Blake's yes. The label records the mode; only Blake's own words approve a merge or lift "ask me first".
- Always ask first, unless Blake said to merge that specific change: a merge that deploys or publishes; deleting, migrating or reformatting stored data; auth, secrets or permissions; new costs; CI workflows or branch rules; shared agent rules (not their synced copies); a repo with no checks; a change that outgrew the request, or that you are unsure about.
- Otherwise squash-merge your own PR without asking, once `verify` (or the repo's own checks, where it has no `verify`) passes on its latest commit, in CI or in the session with the output in the PR, with no conflicts or unanswered review comments. Pin the merge to the commit you checked (`gh pr merge --squash --match-head-commit <sha>`, or `sha` in the API). Never merge with a failing, missing or pending check, even where admin rights allow it. The one exception: a job GitHub never started because Actions minutes or billing ran out counts as not run, not failed, so run the same check in the session and say so in the PR. Then tell Blake what merged, with a link.
- PR title uses the commit subject format. PR body follows `.github/pull_request_template.md`: Why, What, Testing, Risk, How to revert, Evidence, Notes.
- New issues and PRs reach the Dev Board project through `.github/workflows/dev-board.yml`. If it didn't run (no secret yet), add the item: `gh project item-add 1 --owner BlakeCrowther --url <url>` (skip if `gh` lacks the `project` scope).
- Evidence: screenshots and a short recording for UI changes; command and output for API/CLI/data changes. Media goes on the PR, never in git (`.artifacts/` is gitignored).

### Code comments

Comments are for humans. Default: none.

- Why, not what. Rename before commenting.
- No stale facts: counts, versions, dates, line numbers, caller names, "currently". Point at the source of truth.
- No history ("new", "fixed", "now"); that goes in commits.
- Contract at the boundary: inputs, outputs, invariants, errors, units.
- Tag debt: `TODO(issue):`, `FIXME:`, `HACK:` (why + exit condition), `NOTE:`.
- No dead or commented-out code. Update comments with the code.

### Naming and explaining

Written for a reader who switches in cold: the name or the first line should be enough.

- Names say what a thing is or does, in plain words. No bare codes or numbers as identity (`G5`, `g23`, `tmp2`); a number may count things, never name them.
- One name per concept everywhere (code, files, docs, UI), and one concept per name. Never reuse a name for a second thing. Rename when the meaning drifts, and update every reader in the same change.
- Renames stop at persisted data (db collections and fields, storage keys, published paths) unless the same change ships a migration.
- Refer to a GitHub item as a link with kind, repo, number and title: `[PR lifeboard#34: add pnpm verify](url)`, `[epic lifeboard#20: lifeboard for anyone](url)`. Kind is `PR`, or the issue's `epic`/`feature`/`task` label (`issue` if none). Never a bare `#N`. Shorten long titles; keep the number.
- Files and tools are named for their job (`render_contact_sheet`, not `qa_render`). Siblings follow one verb pattern.
- Define each project term once in the repo's glossary. Gloss it at first use in any doc or plan.
- Any pipeline or system of three or more stages gets a map (diagram plus table) in the repo, kept in step with renames.
- Plans, reports and status: first line is the goal or result in plain words. Say what changed, what is verified, what is not. Restate where things stand; assume the reader forgot. Use a table or diagram over a paragraph for stages and comparisons.

### Public-safe repos

Every repo may go public, and history is public with it.

- No absolute or home paths in tracked files (`/Users/...`). Use repo-relative paths; `~` or `$HOME` only in docs and setup scripts.
- The repo ships code and synthetic data, never the owner's real data. Defaults, seeds, fixtures and mocks are made up. Real snapshots and backups stay gitignored or outside the repo.
- Owner-specific labels (places, pet or people names shown in the UI) come from the app's own data or untracked config, not hardcoded. Names in docs, copy and examples are fine.
- Never commit secrets, tokens, account or artifact IDs. Use placeholders (`<id>`) and env vars.
- Verify with synthetic data. If a real-data check is needed, run it locally and commit only the result, not the data.
- Every clone runs the check on each commit: `dev-home/install-hooks.sh` installs a pre-commit hook that blocks staged lines with home paths, personal emails, artifact IDs, keys or private words (`--no-verify` only when it is meant to be public).
- Before a repo goes public: `dev-home/public-check.sh <repo> --history` must be clean. If history has hits, publish a fresh repo from a squashed commit (or rewrite history) before flipping visibility.
- Private words to scan for (names, places) go in `~/.config/dev-home/private-words`, never in a repo.

### Docs

- Decision records (`docs/adr/`) and design docs (`docs/design/`) use OKF frontmatter with a `type`; `GLOSSARY.md` stays plain. Format and status mapping: dev-home `STANDARDS.md`, "Docs convention".

### Plugins and sessions

- Personal plugin packs (pstack, Pocock, EGM, model-selector) are enabled in user settings (`~/.claude/settings.json`), so they load in every repo. Never add them to a repo's `.claude/settings.json`; declare a plugin there only if the repo can't be worked on without it.
- Start a session in the repo you're changing, so its skills, `.claude/launch.json` and `AGENTS.md` load. Start from dev-home only for work that spans repos.

<!-- dev-home:standards:end -->
