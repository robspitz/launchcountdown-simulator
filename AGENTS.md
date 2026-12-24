<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Game content and rules live in `src/game/` as plain TypeScript with no React or browser APIs (`tasks.ts`, `events.ts`, `engine.ts`, `report.ts`); screens in `src/components/launch/` only render them. Why: the rules stay testable in `src/test/engine.test.ts` and content can change without touching screens.
- The engine takes a seed and never calls `Math.random()`; seeds are created in click handlers. Why: plays must be repeatable in tests and safe to server-render.
- Every `rob.did` note in `src/game/events.ts` must be checked against `docs/robspitz.md` before it changes. Why: those notes are presented as Rob's own account of his career.
- Links to robspitz.com go through `robLink()` and the `RobLink` component. Why: they carry the tags and click event the project's success metric is counted from.
- Downloadable documents are drawn in the browser from data: content comes from a pure builder in `src/game/` (`playbook.ts`), and `src/lib/playbook-pdf.ts` only lays it out with jsPDF, loaded on click. Why: no server cost, and the content stays testable.
- No sign-in, database or AI calls in this app. Why: it is a self-contained portfolio piece.
