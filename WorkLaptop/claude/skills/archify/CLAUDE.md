# archify (local copy)

This folder is a clone of the public repository `https://github.com/tt-a1i/archify`, checked out at tag `v3.1.0`. `~/.claude/skills/archify` is a symlink to this folder.

## Never push

- Never push to the public archify repository on GitHub. These changes are for local use only.
- Never open a pull request, issue or fork against `tt-a1i/archify`.
- Do not commit unless the user asks. Keep the local changes as working-tree edits or local commits only.

## Local changes

- `references/delivery-contract.md`: the "Multi-diagram overview pages" section. An overview page that embeds several diagrams uses an in-page Expand button, not new-tab links. An Artifact host blocks new windows from its sandboxed frame with `NS_ERROR_DOM_COOP_FAILED`.
- `SKILL.md`: the Output rules point to that section.
- `CLAUDE.md`: this file.

## Updates

Before you check out a newer upstream tag, stash the local changes. After the checkout, apply the stash again and resolve any conflicts.
