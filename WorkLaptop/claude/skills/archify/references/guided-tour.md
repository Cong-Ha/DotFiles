# Guided tour

A guided tour (`meta.tour`) walks the reader through a diagram one step at a time. Each step focuses some nodes and relationships, dims the rest, and shows a panel with text, sources, and a Back/Next control. Every diagram type accepts it.

## When to add a tour

Add a tour when the reader must learn how something works, not only what it contains:

- The user wants to understand, onboard to, or ramp up on a system or codebase.
- The user wants to explain a request path, a pipeline, or another flow step by step.
- The user wants to explain a planned design, such as an epic or a set of stories that are not built yet. See [Planned designs](#planned-designs).

Do not add a tour to a diagram of an everyday subject, a single small flow of three or fewer steps, or a diagram that the user asked for as a picture only.

## Step rules

Write 5 to 12 steps. Follow the main path of the diagram in order. End with failure paths, or with open items for a planned design.

Each step has these fields:

| Field | Rule |
|---|---|
| `id` | Unique in the tour. The reader can link to it with `#tour=<id>`. |
| `title` | A short name for the step. Do not put a number in it. The panel numbers the steps. |
| `what` | Required. One sentence that gives the purpose of the focused part. It answers "what is this, and why does it exist". Write it before any mechanism. |
| `focus` | Node ids, relationship ids, or both. Every id must exist. A relationship id lights up the relationship and both of its ends. To focus a relationship, give it an `id` in the diagram. |
| `body` | The mechanism: how the part works, its limits, and its failure behavior. Use short paragraphs and `- ` lists. Inline `code` and `**bold**` are supported. Maximum 1600 characters. |
| `sources` | Optional, maximum 4. See [Sources](#sources). |
| `status` | Optional. See [Planned designs](#planned-designs). |
| `delivered_by` | Optional. See [Planned designs](#planned-designs). |

The `what` sentence must not repeat the title. If the body starts with the same fact as `what`, delete it from the body.

Example:

```json
{
  "id": "engine-pool",
  "title": "JsBundle runs the call in Jint",
  "what": "`JsBundle` runs the JavaScript rules inside .NET and protects the service from slow or bad input.",
  "focus": ["c-engine", "jsbundle"],
  "body": "`JsBundle` keeps a pool of Jint engines.\n\n- A call waits a maximum of 2 s for a free engine.\n- A call has 500 ms to run.",
  "sources": [
    { "path": "dotnet/Example.Forms.Sdk/Hosting/JsHostOptions.cs", "line": 7, "end_line": 40, "label": "limits" }
  ]
}
```

## Sources

A source is either code or a planning document.

**Code source** (default, or `"kind": "code"`): `path`, optional `line` and `end_line`, optional `label`. It must not have `quote`.

- When the diagram has `meta.repository` and `finalize` gets `--repo-root`, Archify checks the path and the line range at the pinned revision. It then embeds the cited lines (maximum 120) so the reader can expand them in the panel. With `link_mode: "web"`, each source also gets a link to the forge.
- A diagram with `meta.repository` must also have at least one node `sources` reference. Put a node source on each part that the code proves.
- Supported forges for links: GitHub, Gitee, GitLab, and Bitbucket (`provider: "bitbucket"`).

**Doc source** (`"kind": "doc"`): `label` and `quote` are required. Optional `path` (shown to the reader) and `href` (an `https://` link). It must not have `line` or `end_line`.

- Copy the quote word for word from the document. Do not paraphrase. Take it with a script from a pinned revision when the document is in Git, so that the quote stays exact.
- Point `href` at the document at that revision, not at a branch that can change.
- Archify does not verify doc quotes. Tell the user that the quotes are not checked by Archify.

## Planned designs

Use this mode for a design that is not fully built, for example an epic in refinement.

1. Read the epic and every story before you draw. Do not add a part, a relationship, or a behavior that the documents do not state. If the documents leave a decision open, show it as `open`. Do not choose for the team.
2. Put `status` on each architecture component:
   - `existing`: exists today and does not change. Solid border.
   - `changed`: exists today and the plan changes it. Amber border.
   - `new`: the plan adds it. Dashed border.
   - `open`: not decided, or owned outside the plan. Rose dotted border.
3. Add a card that explains the borders, because the legend shows types, not status.
4. Give each tour step a `status` and a `delivered_by` list of the stories or tickets that deliver it (`label`, optional `href`).
5. For each part that exists today, cite its current code with a code source. For each planned part, quote the story with a doc source. Show the current code next to the planned change where both exist.
6. Make the first step the gap today, and the second step the target. Make the last step the items outside the plan: adoption by other teams, dependencies, and the highest risks.
7. In `tag`, name the story that delivers the part, for example `NEW · Story 2`. Tags show only when the reader zooms in, so do not put required facts only in a tag.
8. If the epic or a story has an API sketch (a fenced `ts` or `csharp` block), also build contracts from it with status `new`, next to the current code. See [Contracts](contracts.md#more-than-one-repository-and-planned-contracts).

Tell the user which parts you marked `open`, and any gap between the documents and the diagram, for example an epic that lists no open questions but has risks outside its stories.

## Delivery

When the diagram also has `meta.contracts`, the tour panel lists the operations of the nodes that each step focuses, so a step can explain a mechanism and the reader can open its exact contract.

A tour does not change the `finalize` command. Pass `--repo-root` when the tour or the nodes cite code. The browser check covers the diagram, not the tour panel. To review the panel, open a step with `#tour=<id>` and capture it.

In the reply to the user, say that the diagram has a tour and how many steps it has. For example: `Created [Checkout request](/abs/path/checkout.html) with a 7-step tour.`
