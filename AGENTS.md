# Repository instructions

These instructions apply to every task in this repository unless the user explicitly requests otherwise.

## Before starting a task

- Check the current branch, working tree, and configured GitHub remote.
- Run `git fetch origin` before implementation or other task work.
- Compare the local branch with its upstream, or `origin/main` if no upstream is configured. Inspect any incoming commits before editing.
- If a clean branch is behind its upstream, fast-forward it before making changes. Preserve existing local work when resolving any divergence.

## Before finishing a task

- Complete the requested work and run checks appropriate to the changes. Documentation-only changes need a diff review and whitespace check.
- Review the final diff, stage only files belonging to the task, and commit the changes with a descriptive message.
- Always push the completed work to GitHub on the current branch. Use `git push origin HEAD`, or `git push -u origin HEAD` when an upstream needs to be established.
- Fetching, committing, and pushing task changes are already authorized. Do not ask for confirmation for these routine operations.
- Verify that the remote branch points to the local commit and inspect the final working-tree status. Report the pushed commit in the final response.
- If there are no new changes, do not create an empty commit; still check the push result and report that the branch is up to date.
- If synchronization, required checks, or pushing fails, resolve the problem where possible and clearly report any remaining blocker. Do not claim that unpushed work was pushed.

Never discard unrelated work or force-push unless the user explicitly requests it.
