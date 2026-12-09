# Help screenshots

The `/help` guide uses packaged lossless WebP captures of Kaigi's default interface in
English (also used for en-CA), Japanese and Canadian French. Opening help never
launches a browser or contacts a capture service. Select an image to open its
original size in a new tab.

## Capture record — 2026-12-09

Captured from Kaigi 0.8.25, based on merged 0.8.24 commit
`006bbeeb52f69adc127ddf5d663a5cdcd7c66b24`, using headless Chromium 158 and
Playwright on Linux at 1440 × 1000 CSS pixels. Login, selection and toolbar show
the viewport; preparation and individual panels use their real DOM bounds.
Artwork, styles, scripts and avatars use bundled local resources. Japanese text
uses an installed Noto CJK font. No custom site branding is included.

| Guide | Display name | Login ID |
| --- | --- | --- |
| English / en-CA | John Doe | john.doe@example.com |
| Japanese | 山田 太郎 | taro.yamada@example.com |
| Canadian French | Jean Dupont | jean.dupont@example.com |

Meetings, device labels, messages and collaboration contents are fictional.
Passwords are masked. Accounts exist only in a disposable local fixture. Real
login, grants, navigation and admission handlers run. The fixture replaces the
native media worker; the capture session substitutes media initialization with
microphone and camera off. Captures demonstrate rendering, not actual media
transport or native FreeBSD browser behavior. No capture override or demonstration
account is shipped.

Each language has eleven images under `public/images/help/`: login, selection,
premeeting, toolbar, audio, layout, recording, chat, polls, editor and whiteboard.
`app/src/templates/HelpScreenshots.json` records intrinsic dimensions. Replace
images and update the manifest together when the depicted interface changes.
Keep localized alternative text and captions aligned with the captures.

The 0.8.26 conversion preserves the original dimensions and every decoded RGBA
pixel of all 33 PNG captures. No resizing, lossy encoding or PNG fallback is used.
Encoding happens during asset preparation; serving help needs no image library.

The separate administrator workstation screenshot generator remains deferred.
No browser dependency or generation is added to Kaigi startup.

## Camera-off identity refresh — 0.8.27

Regenerated preparation, meeting-toolbar and chat captures in all three guide
languages to show the full-name camera-off placeholder and compact initials.
The other eight captures per language are unchanged. Keep the same fictional
identities, local artwork and capture-only media doubles described above.
All nine replacements use lossless WebP, verified against the captured PNG pixels.
