# Handoff: admin announcements in the desktop app

The site can now send admin notifications ("announcements") to app users. The app must render them, or they stay hidden (`describeNotification` returns null for unknown kinds).

## What the API now returns

`GET /api/app/notifications` items gain three string fields, always present (empty string when unused):

```json
{ "id": 12, "kind": "announcement_action", "acronym": "", "name": "", "title": "Invite the bot again", "body": "The bot now asks for fewer permissions...", "link": "https://discord.com/oauth2/authorize?...", "createdAt": "...", "readAt": null }
```

New kinds:

| kind | Meaning | Suggested lucide icon |
|---|---|---|
| `announcement_info` | General announcement | `Info` |
| `announcement_action` | User must do something (for example invite the bot again) | `TriangleAlert` |
| `announcement_update` | New version or new feature | `Sparkles` |

`title` max 80 chars, `body` max 500 chars, `link` is empty or an `https://` URL.

## Changes in ../oTMD

1. `src-tauri/src/dashboard.rs`, `AppNotification`: add `title: String`, `body: String`, `link: String`, each with `#[serde(default)]` so older site responses still parse.
2. `src/lib/api.ts`, `AppNotification` type: add `title: string; body: string; link: string`.
3. `src/lib/notifications.ts`, `describeNotification`: for the three `announcement_*` kinds return `{ title, body }` from the fields (skip if title is empty). Optionally return `link` too.
4. `src/Pages/Notifications/Notifications.tsx`:
   - add the three kinds to `ICONS`.
   - when `link` is set, show a small link/button under the body ("Open"), opened in the system browser (Tauri opener / shell plugin, never inside the webview). `announcement_action` may deserve accent styling.
   - body can be up to 500 chars: keep `text-pretty`, no truncation.
