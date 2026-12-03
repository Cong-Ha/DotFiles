# Contracts

A contracts panel (`meta.contracts`) lists the operations of each node, like a small Swagger page: signature, parameters, return value, errors, and the declaration in the code. Defined types expand in place. A click on a node opens its operations, and the tour panel lists the operations of the nodes that a step focuses.

## When to add contracts

Add contracts when the reader must call or implement the parts in the diagram: an SDK, a library, a service interface, or an API. Show only the operations that the diagram and the tour discuss, usually 5 to 20. For a full API reference, link to Swagger UI, TypeDoc or DocFX instead.

Do not add contracts to a diagram of infrastructure, data, or an everyday subject.

## Read the code, do not retype it

Read the code only. Do not build, install, or change anything in the repository.

1. Pin one commit. For a Bitbucket repo, get the SHA with `bash ~/.claude/scripts/bb-read.sh resolve <workspace> <repo> <branch>`. For a local clone, use `git rev-parse HEAD`.
2. Find each declaration: the interface member, function, or exported const. Use sourcebot search across repos, or `bb-read.sh list` to walk folders.
3. Save each file that you cite under the diagram folder, at `sources/<repo>@<short-sha>/<repo-path>`:
   - Bitbucket: `bash ~/.claude/scripts/bb-read.sh file <workspace> <repo> <sha> <path> <diagram-folder>/sources/<repo>@<short-sha>/<path>`
   - Local clone: `git -C <repo> show <sha>:<path>`, written to the same place.
4. Write a manifest that names each operation and type by file and line. The line is the first line of the declaration, not of its doc comment:

   ```json
   {
     "groups": [
       { "node": "iformssdk", "title": "IFormsSdk (.NET)", "operations": [
         { "file": "dotnet/Example.Forms.Sdk/IFormsSdk.cs", "line": 80, "id": "net-evaluate",
           "errors": [{ "code": "FormSchemaError", "when": "The form is null.", "from": "doc-comment" }] }
       ] }
     ],
     "types": [{ "file": "src/rules/evaluate.ts", "line": 16 }]
   }
   ```

5. Build the contracts with the helper, then put the output in `meta.contracts`:

   ```bash
   node bin/contract-excerpt.mjs build <manifest.json> <diagram-folder>/sources/<repo>@<short-sha> > contracts.json
   ```

The helper copies the signature, the parameters and their types, the return type, and the doc comment text (`<summary>`, `<param>`, `<returns>`, `<exception>`, TSDoc `@param`, `@returns`, `@throws`). It also gives the source line range, including the doc comment. It supports C# and TypeScript. It reads text only, so it works on a file fetched from Bitbucket. For one declaration, run `node bin/contract-excerpt.mjs operation <file> <line>` or `type <file> <line>`.

## What the manifest may add

The code does not declare everything. Add only what the code does not give, and the helper records it:

| Manifest field | Use | Recorded as |
|---|---|---|
| `summary` | Only when the declaration has no doc comment. The build fails without one. | `hand_written: ["summary"]` |
| `params` | A note on a parameter that the doc comment does not describe | `hand_written: ["params"]` |
| `returns` | A note on the return value, for example a `Result` that holds a failure | `hand_written: ["returns"]` |
| `errors` | Failures that the signature does not declare: `Result` errors, status codes, error envelopes. Set `from` to `doc-comment` when a doc comment states it, or to `code` when you read it in the implementation. | per error `from` |
| `status` | `new`, `changed`, `existing`, or `open`, for a planned design | |
| `id` | A unique id. Default: `<node>-<name>`. Set it when two groups have an operation with the same name. | |

Read the implementation before you write an error. Each error must name the condition, for example "The script runs past the call timeout (500 ms by default)". Do not guess error codes.

## More than one repository, and planned contracts

A manifest can read from several folders. Name them in `roots`, and pick one per entry with `root`. The first root is the default. Then pass the parent folder to `build`:

```json
{
  "roots": { "sdk": "forms.runtime.sdk@143f16f", "plan": "sdd.planning@45b2ccb" },
  "links": { "KA/KA-6709-forms-sdk-renderer/KA-6709-polished.md": "https://bitbucket.org/<workspace>/sdd.planning/src/<sha>/KA/KA-6709-forms-sdk-renderer/KA-6709-polished.md" },
  "groups": [{ "node": "bindform", "operations": [
    { "root": "plan", "file": "KA/KA-6709-forms-sdk-renderer/KA-6709-polished.md", "line": 225, "status": "new", "summary": "..." }
  ] }]
}
```

For a planned design, read the API sketch in the epic or a story. The helper reads a Markdown file as its fenced `ts` or `csharp` code blocks, at their Markdown line numbers. A source from a Markdown file becomes a doc source (`"kind": "doc"`): the page labels it Plan and links it through `links`, and archify does not check it against the evidence repository. A sketch has no doc comments, so give each planned operation a `summary` from the acceptance criteria. Set `status` on each operation: `new` for a planned one, and `existing` or `changed` for current code that the plan keeps or changes. A `returns` note on a changed operation can say what changes. A trailing `// note` on a sketch field becomes the field description.

A sketch often names types that it does not define. Those names stay plain text. Do not invent their fields.

## Types

Add each type that a signature or another type names, when the reader needs its fields: result types, option objects, error envelopes, and code lists. A type name in any signature or field becomes a link only when `types` defines it. Stop at types from other packages, for example a framework `Error`. A union of string literals becomes `values`. A type alias of another shape gives one `(type)` field with the full type text.

## Delivery

Set `meta.repository` to the pinned commit and pass `--repo-root` when a local clone exists. Archify then checks each cited range and embeds the declaration lines with a link. Without a local clone, the page still shows the extracted data and the path of each source.

The page shows "Read from the code at <sha>" and tags every hand-written part. Tell the user which parts are hand-written, and that a new run of the skill refreshes the contracts when the code changes.
