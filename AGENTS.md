# AGENTS.md

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues (`eeee0717/nsh-neobrutalism`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at repo root). See `docs/agents/domain.md`.

## Upstream NSH feedback

When you hit an upstream `longbridge/nsh` bug, platform discrepancy, or primitive gap that we work around locally, log it in `docs/upstream-nsh-issues.md` and highlight it in your summary so the maintainer can prepare an upstream PR.
