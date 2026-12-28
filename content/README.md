# Site content (read this first if you are an AI editing the site)

All words, links and project entries live in this folder. Do not edit `js/projects.js` or the files in `work/`: they are generated.

- `projects/<slug>.json`: one file per project. The file name is the page address (`work/<slug>.html`).
- `home.json`: every word on the homepage (services, process, questions and the contact block also show on other pages). `*stars*` make words slanted.
- `pages/<page>.json`: the words on Work, Brand design, Motion, 3D and About. `pages/shared.json`: menu names, footer line and the labels on every project page.
- `site.json`: links (email, booking, WhatsApp, socials), the photo, the sliding "Brands I've worked with" row and kind words.

In the HTML, a tag with `data-text="field"` is filled from that page's file by `tools/make-project-pages.js`, so change the JSON and not the HTML.

Dili can also edit everything without code at `/admin` on the live site (Sveltia CMS, settings in `admin/config.yml`).

## Add a project
1. Put the short silent loop in `assets/video/<name>.mp4` (a few seconds, no audio, H.264, 1920 wide, under about 8 MB).
   Optional: a full film with sound in `assets/video/full/<slug>.mp4` (1920 wide, H.264 + AAC, under about 30 MB).
2. Copy any file in `projects/`, rename it to `<slug>.json` (lowercase, dashes) and change the fields:

The Playground page comes from `content/playground.json`: `title`, `intro` and `items` (`file`, `caption`, `size`: auto, small, wide, tall or big, `hidden`). Files go in `assets/playground`.

| field | what it is |
|---|---|
| `title` | project name |
| `slug` | same as the file name |
| `order` | lower shows first (existing projects use 10, 20, 30...) |
| `draft` | `true` hides it from the site |
| `share_image` | optional link card for WhatsApp, LinkedIn and X: JPG, 1200x630. Empty uses `assets/img/share/<slug>.jpg`, then the poster, then the main card (`share_image` in `content/site.json`) |
| `needs_check` | `true` shows a "Dili to confirm" badge on the local preview only |
| `one_liner` | one-line description at the top of the page |
| `client`, `year` | optional |
| `industry` | short label under the tile, e.g. "Fintech card" |
| `tags` | one or more of exactly: `Brand Identity`, `Graphic Design`, `Motion`, `3D` |
| `loop_video` | path from the site root, e.g. `assets/video/vent.mp4` |
| `still_second` | second used as the still frame |
| `film_with_sound` | optional path to the full film; adds a "Play with sound" button |
| `poster` | optional image path |
| `role` | Dili's role |
| `deliverables` | list of strings |
| `description` | optional; blank line between paragraphs |
| `highlights_title`, `highlights`, `stats` | optional "Why it stands out" block: a heading, up to three reasons (`title`, `text`) and up to six real counts (`value`, `label`) |
| `sections` | optional case study chapters (see `pilo.json`): `nav`, `heading`, `text`, `swatches` (`name`, `hex`), `groups` (`title`, `items`) and `media` (`type` image, video or film; `file`; `caption`; `size` full, half, third, post (4:5) or tall (9:16); `poster` for films). Media is 16:9 |
| `gallery` | list of `{ "type": "image" or "video", "file": "path", "caption": "", "full_width": false }` |

3. Run `node tools/make-project-pages.js`. It rebuilds `js/projects.js` and `work/*.html` and lists any missing files.
   Cloudflare runs `npm run build` (which includes this command) on every push to main, so a push alone is enough on the live site. The build also cuts videos into parts that `tools/worker.js` streams. Other files over 25 MB are left out.
4. Log the change at the top of `CHANGELOG.md` (that file is kept on Dili's PC only).

## Rules
- Never invent clients, results, numbers or quotes. Guessed wording gets `"needs_check": true`.
- Keep video files small: they are stored in the git repo.
- Nothing goes live without Dili's yes.
