# Approved UI components

This table is the source of truth for which UI library components are approved.
Claude builds forms, pages, modules and sections only from components listed here.
If a story's title or tag disagrees with this file, this file wins.

| Component | Role | Date approved | Notes |
| --- | --- | --- | --- |

## How to approve

1. Review the component in Storybook under `Library/Proposed/<Role>` (and `Library/Proposed/Forms/*` for form controls).
   `Library/Overview` lists every role with its call-site count.
2. Approve, reject or ask for a change. Only the owner approves; Claude adds a row here only on the owner's explicit word.
3. When a row is added, in the same commit: move the component file out of `library/proposed/` into its final folder
   (`ui/primitives`, `ui/forms`, …), change its story `title` from `Library/Proposed/…` to `Library/Approved/…`, and change
   its story `tags` from `proposed` to `approved`.
4. A rejected component gets no row; its proposal is removed or reworked.
5. Components rebuilt in Step 4 stay proposed until review pass 2; the row records the reviewed version.
