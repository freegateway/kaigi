# Upstream intake

## Explicit proxy and Unix web listeners (2026-11-16)

Kaigi 0.8.0 adds hostname-only proxy deployment with an exact HTTPS public
origin, trusted source IPs for TCP backends or filesystem-controlled Unix
sockets. Direct HTTPS remains the default. No prefix or automatic proxy
discovery is supported. One overwritten forwarding address is validated before
HTTP/Engine.IO handling; only private request attribution reaches security logs,
session/IP checks and rate-limit keys. Authentication and media remain separate.

Unix creation starts owner-only, applies optional 0660 after listening and rejects
unsafe paths or existing sockets rather than unlinking them. Preflight records
Unix allocations separately from TCP and detects duplicate paths while retaining
media collision checks. Proxy mode requires no backend TLS files. Maintain
readiness after listener setup. No upstream features or dependencies are adopted.

The development environment rejected Unix binding with EPERM; retain the real
Unix HTTP/WebSocket regression for FreeBSD execution. The explicit development
opt-out KAIGI_SKIP_UNIX_TESTS=1 must not be mistaken for a passing Unix test.
HAProxy examples and FreeBSD lifecycle/cross-account permissions remain untested.
The companion port must include the flat-layout changes, restore archive tests,
remove its per-instance echo banner, and update the application/dependency pin.

## Browser recording audio reconciliation (2026-11-16)

Kaigi 0.7.2 selectively adapts upstream
3bc0c7b3ebfde104c35047f9b6b91d48b7df9d0d. Maintain one recording output track
while reconciling live participant, local microphone and screen-audio sources.
Refresh on audio attachment, removal and microphone replacement; release the
participant mixer on startup failure or stop. Repeated mix initialization reuses
the output instead of leaving an old destination/gain graph behind. Never stop
live source tracks merely to release the recording mixer. Keep the separate
system/tab-audio mixer, recording permission gate and save-before-exit behavior.
No server-side capture feature, dependencies, presenter authority, proxy policy
or native mediasoup changes are adopted.

Tests execute the shipped browser classes with Web Audio/MediaStream doubles,
including production attachment/removal paths, late joins, replacement, ended
tracks, stable output, disabled recording and failed setup. Existing exit and
security suites remain applicable; this is not browser capture or FreeBSD testing.

## Sanitizer dependency maintenance (2026-11-16)

Kaigi 0.7.1 selectively adopts DOMPurify 3.4.18 and jsdom 31.0.1 from the
upstream range reviewed through 7969f63a390eb1e881512a9c5027397557531593.
Only these two locked dependency versions change; existing overrides and all
transitive versions remain unchanged. No native canvas dependency is introduced.

Primary comparisons:
https://github.com/cure53/DOMPurify/compare/3.4.17...3.4.18
https://github.com/jsdom/jsdom/compare/v31.0.0...v31.0.1

DOMPurify changes attribute checks, template-marker handling, hook configuration
isolation and internal implementation. Kaigi supplies strings, keeps its existing
allowlist and attribute hook, and does not enable template mode or node-input
sanitization. The latter APIs receive defensive dependency regression coverage,
not new application use. Keep fail-closed exception handling and inert jsdom
defaults without scripts or external resource loading. jsdom changes include
selector/style optimization, connectedness tracking and tabindex parsing.

No standalone DOMPurify browser asset is shipped or loaded by Kaigi. The vendored
jsPDF HTML plugin references an optional DOMPurify global/module but does not
embed a sanitizer copy; no browser bundle is replaced. No listener, session,
authorization, localization, proxy policy or mediasoup worker changes.
The companion port must update the two npm distfiles, checksums and application pin.

## Flat named-instance configuration (2026-11-16)

Kaigi 0.7.0 removes the redundant instances/ configuration layer. Service
preflight resolves each explicitly selected name directly below etc/kaigi;
the companion port provisions inactive templates under etc/kaigi/example.
There is no directory discovery, implicit default or old-layout fallback.
Runtime state, PID and log directories remain unchanged. LDAP relative file
resolution remains anchored to each instance's ldap/ directory. This deployment
change adopts no upstream runtime features or dependencies.

## Peer credential privacy (2026-11-16)

Kaigi 0.6.6 adapts upstream 5a5ff401a5c0f025fdbeaf22b031c833f23e55f7.
Extract the join credential for authentication, then remove it from shared
metadata before peer construction or webhook dispatch. The Peer constructor
also strips the credential defensively. Preserve live-session binding, exact
meeting grants, revocation and the no-presenter policy. No dependency changes.
Reviewed upstream through 7969f63a390eb1e881512a9c5027397557531593.

## Canonical Security prose (2026-11-15)

Kaigi 0.6.5 adopts the approved security_page11.md English body, keeping the
page title and contents list generated by the existing renderer. Shorten the
Fail2ban section and link its upstream project; clarify blocking connections
from IP addresses. Reconcile Japanese and Canadian French with the same text.
Preserve section anchors, unbroken path formatting and administrator guidance.
No runtime-policy or dependency changes.
## Security navigation and administrator text guide (2026-11-15)

Kaigi 0.6.4 adds a localized, numbered Security contents list generated from
the maintained section headings. It collapses natively, moves above the text
on narrow viewports and disappears in print. Keep the Fail2ban directory path
unbroken with keyboard-accessible horizontal scrolling on small screens.
Convert the administrator Fail2ban guide to README.txt and update references.
Align only read-only pre-meeting display-name styling with the other identity
values; preserve its validation/submission input and authenticated identity.
No dependency, authentication or firewall-policy changes.
## Public pages and Fail2ban integration (2026-11-15)

Kaigi 0.6.3 reconciles the public About/Security layout, maintained security
labels, Help Back navigation, local GitHub source icon and illustration wording.
Add localized optional Fail2ban explanations, dedicated PF/IPFW table examples
and administrator integration instructions. The companion port installs the
filter and README under share/kaigi/fail2ban. Correct session-idle documentation
to describe admitted participation rather than a client heartbeat guarantee.
No authentication, firewall defaults or dependency updates.
## Instance-relative LDAP files (2026-11-15)

Kaigi 0.6.2 resolves relative LDAP_BIND_PASSWORD_FILE and LDAP_TLS_CA_FILE paths
against the selected instance's ldap/ directory, alongside group-meetings.json.
Explicit absolute paths remain unchanged; working-directory and shared top-level
fallbacks are not used. Update administrator examples and manuals; retain secret
file permissions and symlink checks, LDAP transport policy and exact meeting
authorization. No upstream intake or dependency updates.

## Safe startup diagnostics (2026-11-15)

Kaigi 0.6.1 replaces opaque inspection-stage failures with catalogued reasons,
logical file names, setting identifiers and parser line numbers. The parent
validates the child diagnostic structure and renders fixed text; arbitrary
exception messages, configuration values, paths and stacks are never forwarded.
Timeouts and failed inspectors receive bounded fallback messages. Real preflight
subprocess regressions cover invalid ranges, malformed configuration and missing
credentials, alongside diagnostic secret-injection tests. No dependency updates.

## Uniform named-instance layout (2026-11-15)

Kaigi-specific deployment change in 0.6.0; no upstream intake or dependency
refresh. Require an explicit instance name, configuration directory and state
root for every application process. Remove implicit/default configuration,
recording, cookie and allocation-snapshot branches. All rc-managed configurations
use etc/kaigi/instances/NAME; state/PID/log paths follow that same name.

The companion port installs inactive .sample files and a provisioning README
only under instances/example. No active configuration or credentials are created
by package installation. Startup requires a nonempty explicit rc.conf list;
shutdown discovery remains available. Preserve allocation preflight, lifecycle
locking, readiness checks, authorization, local assets and maintained locales.
Refresh public README coverage of security, privacy and named deployments.

## Named-instance startup safety (2026-11-15)

Kaigi-specific correction in 0.5.13; no upstream intake or dependency refresh.
Share production network resolution with service preflight. Validate all
configured instances and retained live allocations before start/restart, including
TCP/UDP ranges, wildcard/IPv6 web listeners, account/TLS/configuration checks and
unsafe existing path aliases. Preserve fixed-field security logging and session,
grant and participant policies. Service launches discard caller configuration
overrides; interactive launch behavior remains available.

Readiness is a fresh per-launch acknowledgment after workers and HTTP listen,
bound to the child PID and process start time. Port lifecycle locking, shutdown
discovery and preflight ordering live in the separate port repository. This does
not provide transactional restart, a runtime filesystem sandbox or reservations
against manually started services. FreeBSD/native-worker testing remains separate
from Linux HTTP/Socket.IO tests and injected DNS/interface fixtures.

## Log privacy, limiter maintenance and login translations (2026-11-13)

Kaigi 0.5.11 selectively adapts upstream
5222d3f17461a097e60d993ae2120a6740e89f2d and
957e6345a5ea88cbec69b9dbcba0ad476fd92cbd. Extend Kaigi's existing operational
log redaction to URL userinfo, sensitive query parameters, bare key and credential
fields, and Error messages, stacks and causes. Traverse only data descriptors;
never invoke custom serializers, inspectors or accessors. Replace excessive
depth/entry counts with markers rather than returning raw values. Sanitize
message strings and JSON extras as well as structured data. This is defensive
redaction, not a guarantee that arbitrary free-form text cannot contain secrets;
callers must continue to avoid logging credentials and unnecessary client data.
Remove login-console dumps of response/token objects and request error objects.
Fixed-field securityEvent logging is unchanged.

Update only express-rate-limit 8.7.3 to 8.7.4 from upstream
c8cd0fb72bfdf871853702d2852651df71c0e3e8. Preserve Kaigi's limiter policy;
adopt its decrement/callback rejection handling, duplicate-decrement guard and
expired MemoryStore lookup correction. No other locked dependency changes.
Primary diff: https://github.com/express-rate-limit/express-rate-limit/compare/v8.7.3...v8.7.4

Keep English source attributes for the password-visibility button and custom
meeting placeholder. Maintain Japanese, en-CA and fr-CA login errors and timed
throttle messages, including live switching without stale text. Insert numeric
values as text, never HTML. Preserve custom site labels, exact grants, session
checks and opaque meeting navigation. Do not import host-waiting, presenter or
direct-room-URL behavior, or regenerate the dictionaries from upstream's extractor.
The reviewed head remains af393f15505898c331bfd69451b7b240c81425b2 (2.7.88).
Keep the mobile popup, RTMP and lower-priority dependency intake deferred.

Validation: 559 application tests and 23 security tests pass on Linux/Node
24.22.1 after a clean locked dependency install with package scripts disabled.
Real loopback HTTP tests cover concurrent successful/failed login limits,
window rollover, decrement/callback rejection containment and duplicate events.
DOM tests exercise login visibility labels, timed/error text, live language
changes, custom site labels and literal rendering. Logger tests cover all
severities in text/JSON output, errors/causes, credential URLs, sensitive objects,
cycles, traversal limits and non-execution of getters/custom serializers.
Browser rendering, native media and FreeBSD/Poudriere testing are not claimed.

## Public security page and first-visit language (2026-11-13)

Kaigi-specific work: publish the approved security_page8 prose at /security,
with Japanese and Canadian French translations, local site identity, Help's
print layout and an independently restrictive resource policy. No new runtime
dependencies or remote assets. Resolve first-visit interface language from
browser preferences, after a saved explicit choice; unmatched locales use
English. Public guide requests also negotiate Accept-Language. Preserve an
explicit choice even when it equals the configured branding language.

Reviewed all ten upstream commits dated 2026-11-09 through 2026-11-12 UTC,
after Kaigi 0.5.9, through af393f15505898c331bfd69451b7b240c81425b2
(upstream 2.7.88). No upstream application changes are adopted in this PR.
Recommend separate targeted logger redaction (5222d3f), express-rate-limit
8.7.4 maintenance (c8cd0fb), and login translation coverage (c1a1f3f,
901e821, 957e634). Kaigi already masks sensitive named fields, but not URL
credentials or bare key fields. Do not import upstream's raw-depth fallback
or unchanged Error objects. RTMP protections in 5252413 affect an excluded,
presenter-denied feature; do not enable it. Defer the six-second mobile audio
popup in af393f1 in favor of persistent readable guidance. Axios, dotenv and
Nodemailer bumps require targeted retained-path checks; excluded cloud SDKs,
upstream version text, donation links and acknowledgement-only changes need
no application intake. The FreeBSD port still pins Kaigi 0.5.9 and supplies
mediasoup separately; no native worker update follows from these commits.

## Speaker selection and meeting toolbar clearance (2026-11-08)

Adapt upstream `1032bcfcae555cbff6156b9fb5ead77450eca104` and
`a0ce621a776d97522da3a873b95dbcfd1b015add`. Keep available speaker selection
independent of the pre-meeting microphone toggle. Reserve video space only for
the always-visible bottom toolbar, and only in grid or pinned sections that
reach the bottom. Keep the existing toolbar defaults, icons and compact styling.

## Media producer readiness (2026-11-08)

Adapt upstream `e8de55e0eb5bc01369755c5ba340c9ab7d124e9e`: ignore media
producer announcements before the device and an open receive transport are
available, without logging the skipped payload. Keep the existing post-setup
producer discovery and post-recovery reconciliation, including deduplication.
No signaling authorization, dependency, browser bundle or native worker change.

## jsdom 31 compatibility (2026-11-06)

Kaigi 0.5.7 selectively adopts jsdom 31.0.0 from upstream
0d8628b54bc5311a4971e9a84090cf71a2a0f5c9 after the separate fail-closed
sanitization fix. Update only jsdom and its required dependency tree, retaining
existing overrides. Optional native canvas/Skia packages are not included.
The CSS assertion accepts equivalent zero-length serialization while still
requiring two equal minmax tracks. Browser styles and media bundles are unchanged.

Primary comparisons:
https://github.com/jsdom/jsdom/compare/v30.1.3...v31.0.0
https://github.com/inikulin/parse5/compare/v8.0.1...v8.1.0
https://github.com/fb55/entities/compare/v8.0.0...v9.0.0
https://github.com/jsdom/whatwg-url/compare/v17.2.0...v17.3.0
https://github.com/nodejs/undici/compare/v8.12.1...v8.12.4

The required parser/URL/entity updates and Undici 8.12.4 are locked; the latter
includes redirect credential handling and resource/error-boundary corrections.
No new network integration or native mediasoup change is introduced. DOMPurify
continues to use an inert default document, without scripts or resource loading.

Validation covers sanitizer exceptions, malformed/encoded markup, inert default
parsing, no embedded-resource requests, tuple-header redirect credential removal,
Help/localization and CSS tests. Test without externally supplied NODE_PATH
packages so optional global canvas cannot affect the packaged environment.
All 533 application tests and 23 security tests passed on Linux/Node 24.22.1.
Actual FreeBSD/native-media and browser layout testing remain separate.
After merge, the FreeBSD port must update its source pin, npm-deps.mk and distinfo
for the changed production dependency graph; retain the separate mediasoup port.

## Fail-closed sanitization (2026-11-06)

Kaigi 0.5.6 rejects operations when server-side sanitization fails instead of
returning the original input. Use a fixed error without dependency exception
details or input data. Socket callers catch failures before processing/relaying
the result and emit a fixed sanitization_failed security event; whiteboard
snapshot admission state is not updated before successful sanitization.
HTTP callers retain existing token/upload error boundaries or Express 5's
request error boundary. No participant authority or session policy changes.

This is Kaigi-specific hardening identified while reviewing jsdom 31, not a
claim of a demonstrated exploit. Keep jsdom 30.1.3 unchanged for this fix.
Regression coverage injects sanitizer failures, checks fixed error contents,
HTTP rejection and continued service, and real Socket.IO file-announcement
rejection. Native media/browser/FreeBSD validation remains separate.

## Help language consistency and mediasoup alignment (2026-11-05)

Kaigi 0.5.5 aligns the mediasoup manifest and lock with 3.32.2, as in upstream
5cf2d909b5166679ef75188bb8b06c56272a88ad. The separately maintained FreeBSD
mediasoup port supplies the Node API and native worker. Retain mediasoup-client
3.26.0 and its unchanged local browser bundle. Primary worker fixes:
https://github.com/versatica/mediasoup/compare/3.32.1...3.32.2

Help reads the existing uiLanguageOverride preference without writing it. Keep
configured interface-language restrictions, support direct/new-tab visits, and
honour explicit /help?lang= choices for that visit only. Unsupported guide
languages show English with an explanation. Keep configured-language fallback
when storage or JavaScript is unavailable, strict CSP/SRI and inert illustrations.
Remove the separate Help selector and reuse About's return-to-login button classes
and translation. Retain local branding, printing and section anchors.

Upstream effects/custom remote pictures, cloud dependencies and cosmetic button
changes are not adopted. The Kaigi port should raise its mediasoup minimum to
3.32.2 and update its source pin after merge.

Validation includes real HTTP Help responses, DOM/SRI and VM navigation tests,
maintained return-button translations, explicit locale overrides, unsupported
languages and denied storage. The Linux application/security suites pass;
actual browser rendering, native media and FreeBSD tests remain separate.

## Safari blur, crawler privacy and help printing (2026-11-04)

Kaigi 0.5.4 selectively adapts Safari-compatible background blur from upstream
f457ee54585a34d286aca3b5ea6cec674090c123. Use downsampled three-pass box blur
only when native canvas filters are unavailable; retain local segmentation
assets and image-source restrictions.

Adapt reconnect wording/progress from f0c432e56495c5d2083187f01a3432f82025b672
without changing authenticated reconnection, opaque navigation or the explicit
pre-meeting confirmation. Keep the login-again warning, maintained locales and
unclipped text. Planned restarts have a distinct visual state.

Adapt crawler exclusion from 3f7e193e34d971a90182b4d186aa9e243c0afdaa: emit
noindex/nofollow headers, disallow crawling and return no sitemap. These hints
are not authorization. Preserve ordinary, Open Graph and Twitter metadata.
Do not import upstream promotional metadata, avatars, effects or AI translation.

Update only express-rate-limit 8.7.2 to 8.7.3: await asynchronous handlers so
errors reach Express middleware. Primary diff:
https://github.com/express-rate-limit/express-rate-limit/compare/v8.7.2...v8.7.3
No native mediasoup or browser-client update.

Add a localized Help Print / Save as PDF button using the integrity-pinned local
script and existing print layout, hiding print/language buttons from printouts.
Preserve public branding and selected language. Caption illustrations as not
screenshots in English, Japanese and Canadian French.

Automated coverage includes filterless/native blur, real HTTP crawler headers
and rate-limit errors, Help printing and script integrity, and reconnection.
Actual Safari/media, Windows scaling and FreeBSD testing remain separate.

## Pre-meeting layout and revised help (2026-11-02)

Kaigi 0.5.3 compacts the pre-meeting dialog on short viewports. Limit the camera
preview height, reduce spacing, and retain readable buttons and selectors.
Use two columns when at least 700 CSS pixels wide, including the no-camera
state; retain stacked content on narrow screens and scroll access for long
identity values, device warnings and optional backgrounds. Login and meeting
selection layouts, authentication and media behavior are unchanged.

Update Japanese and Canadian French help to match the revised English copy.
Separate Chat and Whiteboard into independently navigable illustrated sections.
Use button/menu terminology and remove presenter and sign-in/sign-out wording.
This is Kaigi-specific work, not an upstream rebase or dependency update.
Validation includes automated CSSOM, DOM, translation and application tests;
actual Windows scaling, browser media and FreeBSD testing are separate.

## Short viewports and video arrangement help (2026-11-02)

Kaigi 0.5.2 compacts decoration and vertical spacing on login/meeting selection
at viewport heights up to 760 CSS pixels. Scope rules to login-page; retain
readable text, input/button sizes, proportional logos, scrolling and normal-flow
footers. Match chooser negative margins to reduced card padding. Long operator
branding can still require scrolling; do not force every deployment into a screen.

Correct inherited static video-tile pin labels in shared control code. Synchronize
source/proxy buttons, captions, tooltips, accessible names and pressed state after
pin/unpin and cleanup. Keep translation source keys current for live language
changes. The original media-producer body remains byte-for-byte unchanged;
the generic tooltip helper resolves its pin action label from current state.
No media, screen-preview policy, signaling, session or dependency changes.

Add a navigable video-arrangement help section in English/en-CA, Japanese and
fr-CA. Explain pinning the remote participant, participant layouts, local self-view
visibility versus stopping the camera, and browser-managed Picture in Picture.
Include inert pin/layout icon references and schematic grid-versus-pinned tile
comparisons, not functioning conference controls or real attendee information.

Validation: 518 application tests and 23 security tests passed on Linux. DOM tests
exercise source/proxy pin/unpin clicks, cleanup and maintained translations;
CSS/source checks verify scoped short-height rules and help coverage. Actual
browser rendering, Windows 150% scaling and FreeBSD/Poudriere were not tested.

## Participant identity and editor boundaries (2026-11-02)

Kaigi 0.5.1 adapts upstream chat identity
`a0b9c4ce162eba293a5cd8eab4fab3b8ba370186`, file identity
`b1caea4a99652e823983511d3b05faeea913f237`, and editor authorization
`78ffe68c58b55b774e39428e32f8766ca4682f34` without presenter authority.
Received DataChannel authorship comes from the server-announced producer owner.
File announcements/chunks/aborts use socket-bound identity and room-scoped
recipient sets; a receiver cancelling a broadcast does not stop other receivers.
Receiving clients reject another sender's chunks/aborts and overlapping offers.

Reject participant editor lock/unlock/open/close commands and unsolicited full
document replacement. Preserve collaborative deltas and clear operations, with
server-owned attribution. New members may request one snapshot, from a chosen
existing member, using a single-use ten-second request scoped to that target.
It cannot update other members. Private notes are never used as the shared
snapshot. Disconnect removes related transfer and snapshot state. Rejections
use fixed-field security events, without arbitrary client values.

Also number every help navigation item using the ordered list and support the
localized HELP_LOGIN_INSTRUCTIONS site-text override with the current default
when absent. Maintain English/en-CA, Japanese and fr-CA samples. Dependencies,
session policy, local resource restrictions and native media are unchanged.

Validation: 515 Mocha tests and 23 security tests passed on Linux. Tests use
real WebSocket/Socket.IO frames and binary attachments through production namespace,
admission and session middleware with fixture sessions/meetings. VM tests run
receiving browser code for chat and file guards; these are not actual browser,
native media, 150% display-scaling or FreeBSD/Poudriere tests.

## Navigable user guide (2026-11-01)

Kaigi 0.5.0 expands local user help in English/en-CA, Japanese and fr-CA.
Instructions quote resolved login/join labels and local control translations,
including administrator text. Add preparation, media, screen sharing,
collaboration, leaving/logout and troubleshooting sections, with inert icon
references for meeting controls. These document Kaigi policy rather than
upstream presenter or cloud features.

Reuse landing-page language-control markup, styling and native-name/flag labels;
offer the supported subset of configured languages, with an explicit English
fallback if no manual language is enabled. Its small local script navigates only
to `/help`, preserving the section hash and carrying no session or meeting data.
Pin it with SRI and a CSP hash; preserve connection/device denial and restrict the
no-script GET form to same-origin submission. No application/media code loads.

Add sticky, scrollable section navigation that moves above the content at narrow
widths, using a native collapsible details element. Retain normal-flow footers
and print layout. No dependency or native-worker changes.

Validation: 503 Mocha tests and 23 security tests passed on Linux. DOM, local CSS,
VM and loopback HTTP tests cover resolved literal labels, locale restrictions,
landing-control parity, navigation targets, translated section parity, SRI/CSP,
same-origin navigation and inert illustrations. Actual browser rendering, 150%
display scaling and FreeBSD testing were not performed.

## Integrated help prototype (2026-11-01)

Kaigi 0.4.0 adds public `/help` and a `/manual` alias, linked from the login and
meeting-selection footer. Server-rendered English/en-CA, Japanese and fr-CA
instructions illustrate these two tasks with fictional, inert controls styled
using the real local login CSS and administrator site CSS. Only allowlisted
public branding is projected, using the application's localization overlay
order. No login scripts, sockets, device access or real meeting data are used.
Independent restrictive CSP and Permissions Policy enforce the help boundary.
Stacked narrow-screen and print layouts retain a normal-flow footer.

Also remove the repeated project heading inside the meeting About popup while
retaining its dialog title and the standalone About heading. This is local
Kaigi documentation/UI work, not an upstream merge or dependency update.

Validation: 498 Mocha tests and 23 security tests passed on Linux. New DOM/CSS
and loopback HTTP checks cover branding precedence, escaping, fictional data,
inert markup, local styles, visible chooser and restrictive response headers.
These are not actual browser, 150% display-scaling or FreeBSD/Poudriere tests.

## Local screen-preview choice (2026-10-27)

Kaigi's administrator option `HIDE_LOCAL_SCREEN_SHARE_PREVIEW` defaults to
`true` (localized notice). `false` restores the original local screen preview,
including controls and automatic pinning; remote screen reception is unchanged.
The entire original producer method from `1fa0826467e68a90b58f4fa53f96d2981d6dae94`
is retained unchanged after the notice dispatch guard, enforced by a SHA-256
regression assertion. DOM tests cover visible preview controls/auto-pin, repeated
cleanup/recreation in both modes, intact media tracks, and notice localization.
These checks are not actual browser capture or FreeBSD media testing.

Source: https://github.com/miroslavpejic85/mirotalksfu

The initial Kaigi parent is `bb49feb24ed35938cd7cd6916ddd2256cacb1c20`.
The canonical HARDENED transformation originates at `e3b483809c6642c7c5be274d592f9df2e75de625`.

| Reviewed upstream work through bb49feb | Initial disposition |
| --- | --- |
| Device contention recovery, responsive controls, settings search, panel/grid animations | Adopted with fixed identity, locale and privacy reconciliation |
| Noise default/personal preference | Adapted; preserve saved choices, no URL overrides |
| Presenter noise controls, role delegation and end-for-all | Excluded server-side |
| Gravatar and external browser resources | Excluded/replaced with local assets |
| bb49feb Safari audio activation and lifecycle fixes | Adopted; actual browser verification remains a release gate |
| db81a5e transport recovery | Adapted; false-success failure handling corrected with regression tests |
| API meeting-end reason | Retained behind existing administrative API boundary; no participant authority |
| Non-member log changes | Structured HARDENED security events retained |
| mediasoup 3.30.1 / client 3.24.5 | Node lock adopted; matching FreeBSD worker build/install still required |
| Nodemailer 10.1.3, js-yaml 5.5.0, jsdom 30.1.3, qs 6.16.1 | Adopted in curated dependency graph |
| AWS, hosted AI, Sentry and excluded integration dependencies | Excluded; no bulk cloud-SDK refresh |
| RNNoise standalone wasm | Inherited; exact source/rebuild provenance and browser audit pending before release |

Reviewed does not mean adopted unchanged. For subsequent work, record the exact
upstream hash, affected behavior, disposition, Kaigi commit and validation.
Fetch upstream for comparison; never automatically sync it into Kaigi main.

## Protected peer metadata (2026-10-21)

Adapted upstream `cd8633fbbd58192aa5011d698339b2c6e5aaa975`:
https://github.com/miroslavpejic85/mirotalksfu/commit/cd8633fbbd58192aa5011d698339b2c6e5aaa975

Reject client changes to `lobby` and `presenter` in `updatePeerInfo` and in
`producerClosed`, which also reaches the peer metadata mutator. Reject before
mutation, broadcast or producer closure, and use the fixed-field security logger
with reason `protected_peer_info`. Server-owned metadata transitions remain
available. Kaigi's existing admission middleware already blocks waiting sockets,
and presenter authorization always returns false; this change does not establish
that the upstream privilege escalation was exploitable in Kaigi.

Validation: seven Socket.IO/WebSocket regression cases exercise the production
namespace authentication middleware, admission/session middleware, relevant
handlers, Peer class and security logger in an isolated HTTP server. Session
lookup and media allocation are fixtures; no full daemon, browser media or
FreeBSD test is claimed. Cover protected fields through both events, rejected
waiting-socket traffic, log data minimization, valid peer updates and producer
closure, permitted admitted media requests and retained recording restrictions.
The complete application suite passed on Linux with Node 24.19.0: 403 Mocha
tests plus 23 security tests. Disabling only the two guards in the test's
in-memory source caused all four protected-field cases to fail, confirming
that the tests detect the missing protection.

The associated Chokidar 6 and AWS dependency changes are not adopted in this
targeted fix. The Kaigi commit is identified by the commit introducing this entry.

## Operator and attendee identity cleanup (2026-10-21)

Limit identity changes to operator documentation and supported UI output.
Correct installed LDAP/user/CSS samples, current security/privacy guidance,
translation instructions, branding fallbacks, reachable page footers, feedback
copy and the fallback avatar. Reuse the neutral local icon and existing login
footer; preserve normal document flow and administrator branding. Privacy
information describes deployment-dependent behavior instead of making claims
on behalf of an upstream service. New text has Japanese, en-CA and fr-CA entries;
other locales retain English fallback for these additions.

Mark inherited deployment/API examples as upstream references and prevent the
Ubuntu installer from deploying MiroTalk as though it were Kaigi. Upstream
copyright, About credits, historical records, graphics files and internal
cookies/storage/cryptographic/DOM/CSS names are retained. Do not apply cosmetic
renaming to implementation code when incorporating upstream changes.

Validation: 406 Mocha tests and 23 security tests passed on Linux/Node 24.19.0.
Focused DOM tests cover operator branding and local footer links on six pages,
text-only privacy localization in en-CA/fr-CA/ja, and fallback identity. Existing
About tests retain upstream credits and configured source/logo behavior. Actual
browser rendering, 150% display scaling and FreeBSD/Poudriere were not tested.

## Media and mail dependency update (2026-10-23)

Selectively adopt the dependency changes from upstream
`826d8cc61604b47f199a91a285ab2f263e491c26` and the preceding client fixes through
`fe9a5d6f88e0e56e4ab257eb09ba05f61563291b`:

- mediasoup 3.30.1 to 3.31.0. The FreeBSD package supplies the Node module and
  matching native worker; its separately maintained 3.31.0 port has been tested
  and installed locally and on the remote Poudriere system by the maintainer.
- mediasoup-client 3.24.5 to 3.25.3, rebuilding the locally served browser bundle
  with the locked esbuild tool. Preserve audio/video RTP header extensions with
  matching IDs regardless of SDP section order. Remove obsolete browser encoding
  `dtx`; apply the retained worker inactivity exemption to screen-video encodings
  in `Peer.createProducer()` instead. Audio's `opusDtx` codec option remains.
- Nodemailer 10.1.3 to 10.2.1. Retain the configured mail boundary and remove the
  SMTP password from application configuration logs. Scheduling remains disabled.

Primary diffs:
https://github.com/versatica/mediasoup/compare/3.30.1...3.31.0
https://github.com/versatica/mediasoup-client/compare/3.24.5...3.25.3
https://github.com/nodemailer/nodemailer/compare/v10.1.3...v10.2.1

The production dependency audit also identified existing advisories in two
retained transitive packages. Update only follow-redirects 1.16.0 to 1.16.1
(Axios) and ip-address 10.7.2 to 10.7.4 (express-rate-limit), after reviewing
their primary diffs. These patches repair cross-origin credential stripping and
quadratic IPv6-zone parsing respectively; no Kaigi exploit is demonstrated.

https://github.com/follow-redirects/follow-redirects/compare/v1.16.0...v1.16.1
https://github.com/beaugunderson/ip-address/compare/v10.7.2...v10.7.4
https://github.com/advisories/GHSA-q3jh-wrc6-jgq8
https://github.com/advisories/GHSA-8r9p-f939-6h3c
https://github.com/advisories/GHSA-rxp7-6hxx-x8q5

Validation: 418 Mocha tests and 23 security tests passed on Linux/Node 24.19.0.
New tests execute the shipped client bundle with mocked SDP offers in both media
orders, check browser and worker screen encodings, build Unicode mail and ICS
content, exercise a loopback SMTP refusal, check password-free configuration
logging, and verify cross-origin header stripping and bounded malformed IPv6
rejection. Both RTP-extension tests fail against the previous bundle. A fresh
production npm audit reports zero known vulnerabilities. No actual browser,
STARTTLS, native-worker or FreeBSD application test was performed here.

The port needs its application pin, mediasoup minimum version, npm-deps.mk and
distinfo updated after this application change is merged. This intake does not
adopt upstream presenter, countdown, cloud or promotional-page changes.

## Poll, breakout and mediasoup update (2026-10-27)

Adapt upstream security fixes:

- `44526587301509ab2d9f5305b848a216965a43ed`: validate poll indexes before
  lookup or mutation, reject malformed poll payloads/entries and invalid vote
  choices. Preserve ordinary poll operation and existing moderator restrictions.
- `46aba72670b198a84f1852432cd11b42904ef4d2`: reject all breakout socket
  operations, including enumeration and help, in production packet middleware.
  Kaigi excludes breakout controls rather than adopting presenter authorization.
  Both changes use fixed-field security logging without client payload data.

Selectively adopt `71a7c69a109109ef3387fce60713f64655023af7`: update mediasoup
3.31.0 to 3.32.0 and enable built-in BWE explicitly. Preserve configuration names,
passing initial/minimum outgoing and maximum incoming limits at transport
creation, with no post-creation setters. Preserve zero limits, existing transport
lifecycle handling and the independently updated 3.25.3 local browser bundle.
The maintainer has installed the separate mediasoup 3.32.0 FreeBSD port locally
and on the remote Poudriere server; integrated browser/media testing is pending.

The Kaigi port must raise its mediasoup minimum to 3.32.0 and update its application
pin/distinfo after merge. No port files or archives are included here. Public
upstream version footers, excluded RTMP/FFmpeg integrations and cloud-SDK bumps
are not adopted. An optional administrator-controlled Kaigi version display is
deferred from this security/media update.

Validation: 430 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
Six new WebSocket/Socket.IO cases run production authentication/admission
middleware, poll/breakout handlers and security logging against fixture sessions
and simultaneous meetings. Transport tests verify creation-time BWE/bitrate
options, zero/omitted limits, shared-server options and observer cleanup. No
native worker, browser media or FreeBSD application test was performed here.

## Socket rejection teardown (2026-10-27)

Kaigi-specific fix for queued Socket.IO middleware errors arriving after
disconnect cleanup removed the socket's error listener. Expected admission and
breakout denials now acknowledge and stop the packet without emitting an error;
live-session checks still disconnect missing/expired sessions. Disconnect cleanup
removes ordinary listeners but retains the error handler, which ignores errors
on an already disconnected socket. Process-wide uncaught-exception handling is
unchanged. Admission checks, session expiry and blocked breakout commands remain
enforced; ordinary admitted traffic is unaffected.

Regression tests use isolated child processes without uncaught-exception traps,
real WebSocket/Socket.IO bursts, and the production namespace/packet middleware,
error handlers and both disconnect cleanup branches. Session lookup and meeting
resources are fixtures, not a native worker or full-daemon deployment. The same
unadmitted-packet scenario crashes against the unfixed source.

Validation: 437 Mocha tests and 23 security tests passed on Linux/Node 24.22.1,
including seven child-process lifecycle cases. No FreeBSD or browser media test
was performed for this fix.

## Administrator metadata (2026-10-23)

Kaigi-specific correction: render PAGE_TITLE, META_DESCRIPTION and Open Graph
metadata in initial page HTML. Twitter-card text follows OG_TITLE and
OG_DESCRIPTION. Each field has independent administrator/localized overrides;
visible SITE_DESCRIPTION translations cannot replace explicit metadata values.
Default-language HTML and browser language changes share the same resolved
values. Text is escaped, empty metadata overrides remain empty, and public
previews contain no request or meeting context. Existing page templates and
upstream attribution are retained. Samples include Japanese, en-CA and fr-CA.

Validation: 423 Mocha tests and 23 security tests passed on Linux/Node 24.19.0.
New HTTP/JSDOM tests inspect initial HTML without executing JavaScript, metadata
precedence, browser language changes, empty settings, escaping and private
meeting-context separation. No browser rendering, preview-app cache or FreeBSD
test was performed. No dependency or port metadata changes are included.

## Local screen-share notice (2026-10-27)

Kaigi-specific UI change: replace only the local screen producer's visible preview
with a text notice and Stop sharing button. Keep its hidden media element and
track attachment for existing stop, track-ended and recovery cleanup; do not
change screen/audio production or remote consumer rendering. Do not auto-pin or
offer local picture-in-picture/fullscreen controls for this notice. Camera
previews retain their existing path. Add Japanese, en-CA and fr-CA translations,
with English fallback keys in other catalogues. Text uses the existing local
translation observer and supports live language changes.

Regression coverage checks hidden media, unchanged source tracks, stop delegation,
normal cleanup/recreation and live localization. Actual browser capture, short
viewports, 150% scaling and FreeBSD media testing remain separate checks.

## Security dependency maintenance (2026-11-01)

Kaigi 0.2.2 selectively updates retained server dependencies:

- express-rate-limit 8.7.2 prevents an earlier-window successful response from
  decrementing the current window's failed-request count.
- qs 6.17.1 includes prototype-key filtering and sparse-array parsing corrections.
- joi 17.13.9 is pinned through overrides for prototype-key and multiple-email
  validation fixes in the retained OpenID Connect dependency chain.
- follow-redirects 1.16.2 is pinned through overrides to recognize cross-realm
  sensitive-header arrays. This is compatibility/defence-in-depth maintenance,
  not a claim of a newly verified Kaigi vulnerability.

The rate-limit update also appears in upstream commit
[569c5c2e2490acc20849a65d705e6df97d06c581](https://github.com/miroslavpejic85/mirotalksfu/commit/569c5c2e2490acc20849a65d705e6df97d06c581).
Primary dependency comparisons:
[qs](https://github.com/ljharb/qs/compare/v6.16.1...v6.17.1),
[joi](https://github.com/hapijs/joi/compare/v17.13.8...v17.13.9), and
[follow-redirects](https://github.com/follow-redirects/follow-redirects/compare/v1.16.1...v1.16.2).
Media behavior and browser bundles are unchanged.

Validation: 453 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
New regressions exercise real HTTP rate-limit windows, redirect credential
stripping with cross-realm arrays, query parsing, and Joi validation. OpenID
Connect middleware configuration also initialized successfully with the override.

## Media maintenance (2026-11-01)

Kaigi 0.2.3 selectively adopts:

- [267da2901a4e3104639335c17d5b634e7d327237](https://github.com/miroslavpejic85/mirotalksfu/commit/267da2901a4e3104639335c17d5b634e7d327237):
  mediasoup-client 3.26.0, rebuilt locally with the locked esbuild tool. The
  [primary client diff](https://github.com/versatica/mediasoup-client/compare/3.25.3...3.26.0)
  enables Firefox ICE-server updates through getConfiguration/setConfiguration.
- mediasoup 3.32.1, aligning the application lock with the maintainer's separately
  built FreeBSD worker port. The
  [primary worker diff](https://github.com/versatica/mediasoup/compare/3.32.0...3.32.1)
  includes packet-size checks, SCTP receiver-window validation and RTCP changes.
  Existing BWE/bitrate settings and screen inactivity handling are retained.
- [0d8f86607f82f23943132e9ede15178c6980cdd2](https://github.com/miroslavpejic85/mirotalksfu/commit/0d8f86607f82f23943132e9ede15178c6980cdd2):
  default mobile cameras to VGA/20fps with two simulcast layers and lower bitrate
  caps. Explicit quality/FPS choices and desktop profiles remain unchanged.
  Screen-capture settings and both local screen-preview modes are unchanged.
- [a89e552ec3f6fce5673a92f0c3a5122f7528efce](https://github.com/miroslavpejic85/mirotalksfu/commit/a89e552ec3f6fce5673a92f0c3a5122f7528efce):
  reject transport allocations during shutdown and distinguish closed-worker
  failures from unexpected allocation errors. Expected failures receive a
  callback error and debug-only logging; unexpected failures retain diagnostics.
  Authentication, admission and session revocation are unchanged.

Automatic restart/rejoin and background/media restoration from upstream
8e0c21ee4deb13c9840192336a1961a0324fea0f and
1be77b265b3252ae0515b4ed1261ef468d8a6d7b remain deferred for separate reconciliation
with revoked sessions and opaque meeting selection. No cloud integrations,
meeting-name URLs, presenter controls or upstream public version footers are added.

Validation: 467 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
New tests exercise production camera-profile methods, the shipped Firefox client
with a mock RTCPeerConnection, Room error classification and the production
transport-request handler. Six mobile/Firefox cases fail against the previous
source and bundle. No actual browser capture, native worker or FreeBSD application
test was performed here. The FreeBSD port must update its application pin and
dependency manifest and require mediasoup 3.32.1 after this change is merged.

## Authenticated reconnection (2026-11-01)

Kaigi 0.3.0 adapts selected lifecycle fixes from
[8e0c21ee4deb13c9840192336a1961a0324fea0f](https://github.com/miroslavpejic85/mirotalksfu/commit/8e0c21ee4deb13c9840192336a1961a0324fea0f) and
[1be77b265b3252ae0515b4ed1261ef468d8a6d7b](https://github.com/miroslavpejic85/mirotalksfu/commit/1be77b265b3252ae0515b4ed1261ef468d8a6d7b).

Notify connected clients before media teardown, allow a brief flush interval,
drop transports without disabling automatic retries and ignore closely repeated
shutdown signals. The existing forced-shutdown deadline remains. Planned
restarts get a localized notice and at most 120 retries. Media recovery stops
while signaling is disconnected, restart is announced or navigation is pending.

Unlike upstream, Manager reconnect never authorizes a reload. Wait for the
authenticated namespace connect, schedule navigation once and cancel it on
authentication rejection, another disconnect, exit or logout. Authentication
rejections now flush CONNECT_ERROR before transport closure; immediate closure
previously discarded that notification. Failed transports remain subject to
the existing bounded authentication deadline.

Return only to the current opaque selection, with full HTTP session and exact
grant revalidation, or the login chooser. Do not adopt upstream meeting-name
URLs or bypass the pre-meeting Join confirmation. Daemon restarts invalidate
sessions and require sign-in; retries cannot recover revoked sessions.

Snapshot only microphone/camera booleans before teardown. Store them in per-tab
session storage for at most two minutes, scoped to the selection and session
start, and consume once. Remove the legacy whole-peer snapshot path, never
persist identity, tokens or presenter authority for reconnection. Restore off
choices conservatively without enabling failed devices. Screen capture always
requires an explicit action. Restore only supported local background settings.

Japanese, en-CA and fr-CA restart messages are maintained; other catalogues have
English fallback entries. Existing responsive banner layout is retained.

Validation: 486 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
Real loopback HTTP requests exercise opaque-selection session/grant revalidation;
real WebSocket/Socket.IO connections exercise rejected authentication delivery
and shutdown notification ordering. Sessions and media resources are fixtures.
VM/DOM tests cover authentication-before-navigation, duplicate events, logout
and disconnect races, recording waits, late media allocations, minimal per-tab
storage, muted/off preferences, local backgrounds and localized text rendering.
The attempted headless Chromium viewport/150% scale check was blocked by process
socket permissions; no browser rendering, capture or FreeBSD application test
is claimed. No dependency or native-worker changes are part of this intake.

## Consistent About information (2026-11-01)

Kaigi 0.3.1 uses one server-rendered About content template for the public page,
configured meeting popup and branding-disabled popup fallback. Lead with Kaigi's
purpose and application version from package.json, followed by explicit MiroTalk
SFU/Miroslav Pejic and mediasoup attribution, licensing and the configured
installation Corresponding Source link. Remove the inherited promotional/social
block and mixed identity footer, not upstream authorship or copyright notices.
The popup links to the full page; the page retains administrator site identity,
description, contact and artwork copyright, and optional popup artwork remains.

Reuse stable About translation keys and add the version label in Japanese,
en-CA and fr-CA, with English fallback entries in other catalogues. The version
is not translated or confused with the FreeBSD port revision. No browser assets
or third-party requests are added. Insert request-specific meeting JSON only
after trusted template substitutions so meeting keys cannot become placeholders.

Validation: 490 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
DOM and injection tests cover shared text/order, package version without script
execution, branding-disabled fallback, localizations, operator identity/artwork,
source links, literal translated text, escaped links and meeting-placeholder
separation. Browser rendering, short viewports/150% scaling and FreeBSD testing
were not performed for this change.

## About popup logo alignment (2026-11-01)

Kaigi 0.3.2 centres the custom logo using a selector limited to the meeting
About popup's SweetAlert image. Retain zero vertical margins and leave the
standalone /about page and its left alignment unchanged.

Validation: 491 Mocha tests and 23 security tests passed on Linux/Node 24.22.1.
A CSS/DOM regression checks automatic horizontal margins, grid centring and
isolation from the standalone logo. Actual browser rendering, 150% scaling and
FreeBSD testing remain unverified.

## 2026-11-18 — Scoped security and audio fixes

Adapted `f9c2fe64`, `31a67491` and `79a2258c`: participant IDs are owned by
Socket.IO, chat/update identities come from stored peers, and avatar joins and
updates are canonicalized before retention/relay. Kaigi retains same-origin
avatars only. Chat header values use DOM attributes/text; participant IDs are
checked before inline-handler rendering. Transcription and presenter/lobby
features remain disabled.

Updated all retained runtime `ws` consumers through an exact 8.23.0 override
for the automatic-Pong memory exhaustion fix. The lockfile and port must both
resolve the fixed runtime package; `@types/ws` is a separate type-only package.
No native mediasoup update is included.

Adapted `14c89607`: recording upload capabilities are issued at recording start
for one server-generated opaque filename and bound to the login session and
conference lifetime. Every chunk/finalization checks live authorization and
recording policy. Same-file operations are serialized and successful finalization
closes the capability. Browser saves retain their own capability until all final
chunks are saved. Presenter/ban and cloud integration changes are excluded.

Adapted `9d1b819c`: restore native noise suppression when RNNoise is not selected,
serialize live changes and meter the selected microphone from its existing input.
Input replacement preserves mute state. Failed recapture closes the ended audio
producer and gives a recovery notice instead of silently retaining a dead input.
Real browser/device testing remains required, especially on Chromium/macOS.

Kaigi-specific fixes provide catalogued LDAP administrator diagnostics across the
startup inspector boundary and runtime login failures, including root ownership
and exact mode 0600 for bind-secret files. No secret contents or arbitrary LDAP
server errors are rendered. Browser 400/403/404/500 pages provide server-rendered
English, Canadian French and Japanese text, a root sign-in link and local absolute
assets. JSON API errors remain JSON; `/login` remains retired.

Deferred `9916d9be` and `9447f184` calendar invitations pending organizational
SOGo/Kojo design. They remain in the project watch queue, not this implementation.
RTCStats, server capture and presenter moderation remain deferred/excluded.

## 2026-11-20 — Access checks, settings preview and terminology

Kaigi 0.8.5 adapts upstream `c490e9f3`: apply the optional IP allow-list before
static/instance assets, documentation and body parsing. Engine.IO checks the same
policy only after Kaigi verifies the direct/proxy deployment boundary. Preserve
the existing verified-address mechanism, including IPv4-mapped normalization;
never import upstream's boolean trust of forwarded headers. Unknown addresses
cannot match an enabled list. Existing meeting/session authentication still applies.

Selectively adapt `841d6c64` and `24c0c333`: one compact, muted, inline settings
camera preview follows the transmitted camera stream and its mirror state on
desktop and mobile. Move it between Video and Background settings. Closing the
panel, losing/closing the camera, leaving or recovering the transport detaches
the preview without acquiring or stopping shared media tracks. No effects engine
or additional browser dependency is imported.

Standardize English actions as Log in / Log out, progress as Logging in… and
nouns/modifiers as login/logout. Update error pages, defaults, help and samples;
consolidate reconnect translation keys across all 30 catalogues. Retain native
translations, standardize Japanese ログイン/ログアウト and correct French action
fallbacks. Technical identifiers, Font Awesome classes and operator overrides
are preserved. Browser error links say Return to login.

Defer the worker/tasks-vision background rewrite (`f62f0053`, `d62f884c`,
`b02ba83b`, `b27283ae`) pending locally packaged, pinned model/WASM resources,
privacy review and browser/device validation. Background switching without camera
restart (`17b42da9`) remains for separate evaluation; animated video backgrounds
(`30368701`) and scrollbar styling (`27ca8929`) are not adopted. No dependency
refresh is included. Meeting Manager is a separate project; integration is future
work. Calendar/SOGo/Kojo remains on watch.

Validation: 655 Mocha tests and 24 Node security tests pass. Two Unix-socket
integration cases are skipped because this environment returns EPERM; direct
and loopback-proxy HTTP/WebSocket checks pass. DOM tests cover preview stream
replacement, mirroring, tab movement and detachment without stopping tracks;
all 30 translation catalogues retain matching keys. Chromium cannot start here
because its Unix socket is blocked. Actual browser/device, short viewport/150%
rendering and FreeBSD/Poudriere validation remain outstanding.

## 2026-11-21 — Localized branding, toolbar and camera continuity

Kaigi 0.8.6 adds localized stock branding through the existing language
catalogues, with complete English/Canadian English, Japanese and French/Canadian
French defaults and English fallback for untranslated text. Capture explicit
deployment text before applying defaults; reuse existing site-translations.json
keys. Administrator-localized text overrides deployment text, which overrides
built-in defaults. Preserve independently configured metadata and intentional
empty text. Initial HTML/metadata follows the request language; live browser
changes use the same resolved values. Administrator text is protected from
automatic dictionary substitution. Help uses the same stock/default resolution.

Adapt `e303c27e` and `7e024f50`: horizontal means a bottom row, vertical means a
side column. Match dropdowns, tooltips, video-space reservation and pinned-panel
offsets to the actual orientation. Reorder selection options to retain each
stored index's physical layout. A separate toolbar backdrop preserves dropdown
blur and narrow-screen wrapping keeps Leave meeting reachable.

Selectively adapt `17b42da9`: switch between effects on an existing segmentation
pipeline without replacing its camera or producer. Latest selection wins;
late/aborted GIF resources are disposed and failed image loads retain the old
effect/preferences. Reuse frame/mask canvases and crop images without stretching.
Keep Kaigi's locally packaged segmentation resources and local-only images.
Enabling processing or returning to the plain camera retains the existing restart
path. No worker/tasks-vision engine, model switch, video loops or external loads.

Adapt `8448a836`: the settings preview displays a local avatar/initials with the
camera off. A keyboard-accessible button invokes the existing camera-start
control only on deliberate activation and respects its disabled/hidden state.
Do not import Gravatar or moderator controls.

Defer the worker rewrite, auto framing (`2e948f3b`), quizzes and accessory controls.
Breakout/Active Rooms refinements remain excluded from disabled features. No
dependency refresh or Meeting Manager integration is included.

## 2026-11-22 — Malformed Socket.IO events

Kaigi 0.8.8 selectively adapts upstream eefc116f73eee710857c7015500ebcf018577a43c.
Install listener protection before application/helper registrations. Validate object
payloads, required acknowledgements and critical transport/creation fields before
handlers allocate resources or mutate state. Contain synchronous exceptions and
rejected promises, return a generic error at most once, and disconnect only the
failing connection on unexpected errors through normal cleanup. Preserve existing
authentication, admission, revocation and prohibited-feature middleware. Fixed-field
security logs never include payloads or exception messages; bound per-socket reports.
No Socket.IO/dependency/native worker update or process-wide error-policy change.

Child-process regressions send real Socket.IO frames through production registration,
admission and selected handlers; exercise absent/null/scalar/array payloads, missing
and malformed acknowledgements, synchronous throws and asynchronous rejections.
Verify another connection remains usable and unexpected failures run cleanup.

## 2026-11-22 — PiP sources and same-origin shared media

Kaigi 0.8.9 selectively adapts bf8b128a5fe3047f709dc72254ea039ed3337246
and a4ae501f2d0f5011879d0949e95021d509551900. Document PiP ignores
settings previews, anonymous sources and hidden/aria-hidden streams; privacy
mode still excludes participant video. Use the iterated video directly and
release per-video observers when rebuilding or closing PiP.

Shared MP3 uses audio/mpeg and a native audio element with a local poster;
video uses inline playback. Parse extensions from URL pathnames, including
uppercase suffixes and query/fragment URLs. Keep same-origin checks for both
sharing and received messages, reject unsupported formats and YouTube, and
never append YouTube parameters to direct media. A localized native Play
button in the tile retries blocked autoplay within the user gesture; stale
failures after closing/replacing the tile cannot open prompts. Stop playback
and release the URL when closing. Maintain Japanese, Canadian French/English
and all 30 catalogue key sets. No external assets or dependency changes.

The worker/tasks-vision rewrite, auto framing and full-range face tracking
(50e7ae15) remain deferred under W02. Quiz, Gravatar and breakout additions
remain excluded. Calendar/SOGo/Kojo and Meeting Manager integration stay separate.

## 2026-11-25 — Shared site text and selective upstream maintenance

Kaigi 0.8.12 uses one shared SiteText policy for the 17 site-translations.json
settings: block text, inline headings/buttons and plain metadata. Apply the same
sanitizer to server HTML, browser language changes, help and security pages.
Keep icons/loaders outside text slots and derive plain accessible names, logo
alternative text, browser titles and metadata without losing explicit override
precedence. Resolve trusted template markers before inserting operator wording.
Retain independent HELP_LOGIN_INSTRUCTIONS and fixed account/meeting identities.

Selectively update DOMPurify 3.4.18 to 3.5.0 (upstream 863e459e), including the
identical local browser bundle, license, map, lock and vendor hashes. Do not
refresh unrelated dependencies. Verify string, DOM-fragment and existing hook
behaviour under the new sanitizer.

Adapt de5940e4's shared-media sender identity from server-owned peers. Keep the
recipient separate, remove claimed UUIDs and reject unimplemented sync actions.
Do not import synchronized playback or replace Kaigi's MP3/autoplay handling.
Adapt 363cbe25 pin switching with cleanup that preserves tile classes, dimensions,
hidden screen-share sources and participant layout behaviour. Adapt 99b8da31's
mouse-locked emoji picker with selection, hover/outside and keyboard handling.
Adapt 0042b2e6's visible-by-default toolbar, preserving saved false preferences,
and fac57f47's Share media shortcut to Kaigi's existing same-origin interface.

Defer 12-hour timestamps, image/GIF-specific chat actions (4166c057), reaction
chevron (902a8588), playback synchronization and auto-framing (59c32fa0/W02).
Exclude KLIPY room GIFs (d9c86400), absent chat translation changes (1ddfbac7),
cloud dependency refreshes, presenter controls and external browser requests.
Calendar/SOGo/Kojo and Meeting Manager integration remain future work.

## 2026-11-26 — Selective meeting UI improvements

Kaigi 0.8.15 adapts chat composer/header changes from 397a14ff, mobile
participant views from 81c55fe5 with fixed-size scrolling strips from 3fcd54c7
and 170ed086, tile-contained mobile controls from 6ba1a243, split-button shaping
from 55baa052, and layout icons from 9b6caf96/a50bba27. Use the existing native
layout selectors; Kaigi has no upstream screen-camera-layout selector to copy.
Retain the local screen-share notice and hidden source, saved pin preferences,
read-only identity, permission restrictions and localized labels.

Adapt speaking tile/list indicators from edbd1202 and 75b8bb67 with the calm
ring style from cca86dda. Use existing volume events, an optional saved setting,
and reduced-motion-aware CSS. Clear indicators/timers on mute, departure and
exit; never highlight the local screen-share notice or hidden sources. The new
setting, tooltip and status messages are localized without replacing existing
catalogue entries. All dependency versions remain unchanged.

Do not import the dependency updates bundled into UI commits. Keep the approved
click-locked emoji selection behavior; defer 5bab16de, gesture recognition
869ab310, Document PiP controls c5a37439, shared-audio waveform 2c2fe147,
reaction dropup 206e7b8c, extra layout click sounds dfae84a2 and repository-wide
line-ending changes f7c6d547. Calendar/Meeting Manager and the background worker
rewrite remain separate future work.

## 2026-11-27 — Read-aloud privacy, keyboard pickers and screen audio

Kaigi 0.8.16 adapts 09b4c7bd861ce2d99de43eced76904fd8a831fd3:
silence the outgoing microphone throughout queued local read-aloud. Preserve
manual mute and push-to-talk state, guard tracks before publication/replacement
including RNNoise fallback and transport recovery, and cancel speech on exit.
Recover missing end/error callbacks when the speech queue drains; remain
silenced if the browser still reports stalled speech. No transcription enabled.

Adapt 71273bf07f334ce35832991052892d5b73243039 with native reaction
buttons, visible focus, arrow navigation, Escape dismissal and focus return.
Retain click-locked chat emoji selection and prevent hover closure while the
picker contains keyboard focus. Meeting emoji tabs/sound buttons gain keyboard
navigation and localized accessible names using existing local catalogues.

Adapt 5e8f11c53b962a3e9f524fc5bce62132cf9991d9 with a separate
audioTab producer/consumer path and receiver-only shared-screen audio slider.
Keep the microphone slot, muted local monitor and recording tracks independent.
Apply master output even before the screen tile arrives, synchronize compact
dropdown controls and hide the slider when screen audio leaves. The new label
is included in all catalogues, with maintained ja, en-CA and fr-CA wording.

No dependency refresh, camera-layout subsystem or shared-audio waveform is
imported. Local media-file streaming (e116fef1), PWA/service-worker adoption
(d00b4735), calendar/Meeting Manager integration and the background worker
rewrite remain outside these changes.

## 2026-12-02 — Targeted transport/mail maintenance and whiteboard shortcuts

Kaigi 0.8.19 selectively adapts b03eeb3b793fd3d9af8f4ab89acb0c102488d446.
Update locked Engine.IO 6.6.11 to 6.6.13 for WebSocket upgrade error handling,
middleware throw/rejection containment and the WebSocket response facade.
Kaigi retains WebSocket-only transport; polling body deadlines are not its
primary upgrade rationale. Update the existing all-consumer ws override from
8.23.0 to 8.23.1 for handshake validation and buffer/error maintenance, retaining
the previously adopted automatic-Pong protection. Socket.IO remains 4.8.4.

Update Nodemailer 10.2.1 to 10.6.2, including asynchronous MIME construction
error reporting, address/header normalization and SMTP connection cleanup.
Retain explicitly configured SMTP alerts/notifications; scheduling remains
disabled. New optional OTP, cancellation and pooling features are not enabled.
No confirmed remotely exploitable Kaigi defect is claimed. Other dependencies
and the separately packaged native mediasoup worker remain unchanged.

Adapt whiteboard general shortcuts to exclude Alt-modified combinations, so
Alt+Ctrl/Cmd+C creates Circle instead of cloning. Triangle moves from G to K
with the matching on-page shortcut list. Additionally leave focused text fields,
Fabric text editing and IME composition to their normal editing behavior;
clipboard/deletion/undo must not alter board objects while entering text.

Update the public help guide in English (including en-CA), Japanese and Canadian
French for these shortcuts and previously adopted duplicate-connection/session
rules, receiver-only screen audio, read-aloud muting and keyboard pickers.
Keep per-instance settings out of participant instructions. Defer the optional
M media shortcut (368fbde10dde1466de4bcff1cb66c3c0c9e877fc); do not import
SDP changes, cloud SDKs, upstream branding or unrelated dependency refreshes.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/commit/b03eeb3b793fd3d9af8f4ab89acb0c102488d446
https://github.com/socketio/socket.io/compare/engine.io%406.6.11...engine.io%406.6.13
https://github.com/websockets/ws/compare/8.23.0...8.23.1
https://github.com/nodemailer/nodemailer/compare/v10.2.1...v10.6.2

## 2026-12-02 — FreeGateway LDAP service grant

Original FreeGateway integration for Kaigi Manager-generated instance profiles,
not an upstream backport. Kaigi 0.8.20 accepts optional LDAP_REQUIRED_SERVICE in
ldap/ldap.conf. Read enabledService with the unique user search, keep escaped
lookup/base/scope and configured eligibility filters, and check exact service
membership only after the separate user bind and password-policy checks.
Deny missing service grants before groups/meeting grants or session creation.
Wrong credentials, disabled/unknown/ambiguous identities retain generic errors;
operational failures retain existing handling and login throttling is unchanged.
No administrator bypass, local authentication changes, invitation-code feature,
LDAP schema changes or dependency updates. Add safe service diagnostics,
localized verified-account denial and help, with unset/empty legacy behavior.

## Authenticated payloads and focused maintenance (2026-12-05)

Kaigi 0.8.21 selectively adapts upstream changes through
1e99087b8b3412e8d82384f38c7e89dd2a20247d. Adoption is limited to:

- ca0c366a: defer local Axios and seasonal scripts until parsing completes.
- 366b9be2: guard server/browser data-consumer creation against missing, closed
  or replaced transports and close consumers completed after teardown. Preserve
  server-bound sender identity and the existing recovery path.
- 29e71086: DOMPurify 3.5.1 (server and matching local browser distribution) and
  Nodemailer 10.6.3. These are preventative maintenance updates; Kaigi does not
  expose the problematic attachment-sharing patterns.
- d6e358eb / merge acfe0f0a: replace application crypto-js with native crypto.
  Kaigi strengthens the adaptation: independent HKDF payload key, AES-256-GCM,
  random 12-byte nonce, 16-byte tag, v1 envelope, purpose/version AAD, bounded
  canonical base64url decoding and no legacy fallback. JWT verification precedes
  decryption; live-session identity and revocation checks remain mandatory.
  Tokens contain session identity, never passwords or elevated participant powers.
  Remove the unused browser crypto-js distribution and manifest entries. Existing
  tokens require a fresh login after upgrade. Retained, disabled Slack HMAC and
  RTMP protocol-compatible MD5 use native crypto without enabling integrations.
- 43c02dc7: use width alone for desktop chat/poll/editor pin eligibility; maintain
  mobile guards and independently scrollable panel content. Update maintained
  help translations for short windows and browser zoom.
- fe7789a5: repair seasonal snowfall as an isolated, deferred script with a local
  container, nonblocking pointer behavior, reduced-motion support and cleanup.
  Retain December/January behavior; no new external assets.
- dbd2c2a4: align the manifest/lock and FreeBSD minimum with mediasoup 3.33.0,
  already built successfully by the maintainer. Retain mediasoup-client 3.26.0.
  The mediasoup tar 8 update removes obsolete tar 7 helper dependencies.

Exclude presenter/host policy, cloud/AI integrations, advertising and wholesale
configuration/dependency synchronization. Local media-file streaming remains W03
on watch. Native worker/device interoperability and FreeBSD/Poudriere validation
are distinct from the application regression checks.

## 2026-12-07 — mediasoup alignment and prohibited breakout pass requests

Kaigi 0.8.22 selectively reviews upstream commits after
1e99087b8b3412e8d82384f38c7e89dd2a20247d through
a7507a2234c6ec9a98aaa650506b70e56112bdb9.

Adopt a7507a2's mediasoup 3.34.0 baseline in the application manifest/lock
and FreeBSD port minimum. The maintainer separately updated www/mediasoup
and successfully built it on FreeBSD. This release fixes VP8/H264 temporal
filtering, probation/RTX RTCP report handling in bandwidth estimation and
DTLS datagram BIO handling. Keep the native worker supplied by www/mediasoup
and mediasoup-client 3.26.0. No unrelated dependency refresh is authorized.

Do not import 1c5c4a6's breakout admission/pass implementation: breakout rooms,
presenter privileges and token-bearing navigation remain excluded. Explicitly
reject the newly introduced getBreakoutPass event through Kaigi's existing
prohibited-event middleware. It was previously unregistered; this is a preventive
boundary check, not a demonstrated access bypass. Exercise real Socket.IO
requests and bursts, generic acknowledgements, structured logs and connection
continuity, including a hypothetical future handler behind the middleware.

Preserve the upstream MiroTalk SFU / Copyright (C) 2026 Miroslav Pejic notice
added to LICENSE without altering the AGPL text or existing FreeGateway credits.
Exclude README presentation/hosting advertisements, upstream branding changes,
AWS/OpenAI/RTCStats updates and browser telemetry bundles. Defer bcc0bf7's
OIDC signing-algorithm setting and larger Docker HTTP headers until a concrete
OIDC deployment requires them. Existing local/LDAP authentication, HTTP limits
and AES-256-GCM payload encryption remain unchanged. No participant workflow
changes require a help-page revision. Local media-file streaming remains W03
on watch; no archive or release tag is part of this implementation request.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/compare/1e99087b8b3412e8d82384f38c7e89dd2a20247d...a7507a2234c6ec9a98aaa650506b70e56112bdb9
https://github.com/versatica/mediasoup/releases/tag/3.34.0

## 2026-12-08 — token-free camera state and bounded polls

Kaigi 0.8.23 reviews upstream after a7507a2234c6ec9a98aaa650506b70e56112bdb9
through dff53efa3eee60848cfbda3138819f03a63de8cf. Adapt 23c7398's setVideoOff
fix: send only an empty camera-off notification from the browser and construct
the relay from an explicit public field set on the authenticated server peer.
Ignore claimed identity, tokens and unknown fields, and persist video=false
for late joiners. Prior token removal from stored peer metadata did not cover
this client-payload relay; add cross-attendee regression coverage.

Adapt 97fa2d7's poll bounds: 20 retained polls per meeting, 2–10 options,
300-character questions and 120-character options. Bound inputs before costly
sanitization and revalidate sanitized output; contain sanitizer failures before
mutation. Separate action buckets accept four-request bursts and refill at
five actions/second, avoiding a shared throttle that drops ordinary mixed
actions. Coalesce room-wide broadcasts to at most one per 100 ms and cancel
pending work on room teardown. Unchanged votes do not broadcast; snapshots
go only to the requester and are rate bounded. Acknowledge rejection using
fixed codes, retain rejected creation drafts and show localized feedback.
Limit invalid-poll security reports per socket and stop dumping poll contents
and voter names into debug logs. Preserve server-owned voter identity, admission,
revocation and existing poll restrictions without presenter powers. Update
maintained help and browser field bounds; serialize edit inputs with DOM
attribute APIs to preserve values without creating executable attributes.

Adopt mediasoup 3.34.1, separately ported and successfully built by the maintainer;
keep its native worker supplied by www/mediasoup. Adopt mediasoup-client 3.27.0
and rebuild the local browser bundle. Review its modern SCTP requirements,
VP9 dependency-descriptor change, event-emitter dependency rename and listener
cleanup. Exercise the installed SDK and shipped bundle with deterministic
WebRTC handlers, separately from actual native/browser interoperability.
Adopt Nodemailer 10.6.4 SMTP refusal reporting and js-yaml 5.5.1 parser/dumper
maintenance. The mediasoup requirement also updates tar to the resolved 8.1.5;
its previous locked 8.1.3 does not meet the new ^8.1.4 minimum.

Adapt e510837's FFmpeg input-stream error handling, unpipe/terminate/reap the
child and close its input on completion. Test real child cleanup in addition
to mocks; RTMP remains disabled. Exclude cloud SDK updates, upstream branding
and promotional documentation. dff53ef's join-URL encoding fix is inapplicable
because Kaigi API helpers return only the site URL. Local file streaming,
OIDC expansion and background-worker changes remain deferred.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/compare/a7507a2234c6ec9a98aaa650506b70e56112bdb9...dff53efa3eee60848cfbda3138819f03a63de8cf
https://github.com/versatica/mediasoup/releases/tag/3.34.1
https://github.com/versatica/mediasoup-client/compare/3.26.0...3.27.0
https://github.com/nodemailer/nodemailer/releases/tag/v10.6.4
https://github.com/nodeca/js-yaml/compare/5.5.0...5.5.1

## Kaigi 0.8.24 — user guide coverage

Expand public /help in English (including en-CA), Japanese and Canadian French
with task-oriented instructions for the current interface. Cover devices,
backgrounds, layout, invitations, chat/files, polls, shared/private editing,
whiteboard, annotations, shared media, recording/saving, preferences, shortcuts,
and connection/session recovery. Clarify local-only view changes, shared content,
private drafts, mobile controls and saving before departure. Keep development
history and upstream feature comparisons out of the participant guide.

This is a documentation release; application behavior and dependency versions
are unchanged. No new upstream intake or watch-item implementation.

## 2026-12-11 — WebSocket security and focused maintenance

Kaigi 0.8.28 reviews all four upstream commits after
`dff53efa3eee60848cfbda3138819f03a63de8cf` through
`fd8289894d1387e47903697925de0b7223225f7a`.

Select the dependency changes in `4d158f3d88689260427eb3f71e3021df5b3ced92`:
update the all-consumer ws override from 8.23.1 to 8.23.2 for retained-fragment
backing-buffer memory exhaustion (GHSA-rx28-c24h-x234) and parsing after an error
causing an uncaught TypeError (GHSA-w7p6-25gg-jppr). Message-size limits and disabled
compression do not replace the update. Keep Engine.IO/Socket.IO authentication,
revocation, deadlines, auto-Pong limits and disconnect cleanup unchanged.
Regression tests bound the actual retained backing buffers and isolate parser
failure in a child process; they do not claim a deployed Kaigi exploit.

Update express-rate-limit 8.7.4 to 8.7.6, including 8.7.5's inherited-option
prototype-pollution defense, independent concurrent MemoryStore results and
IPv4-translated address handling. Use its named export. No new Kaigi pollution
primitive or changed limiter/trusted-proxy policy is claimed. Update qs 6.17.1
to 6.17.2 for parsing correctness and duplicate-key processing improvements.
Update Nodemailer 10.6.4 to 10.6.6 for SMTP refusal reporting and fetch/cookie
maintenance; no remote attachment fetch or scheduling feature is enabled.
Only these four dependency entries change in the lockfile, besides root version.

Adapt the same upstream commit's wheel guard in both video zoom modes. Horizontal
and predominantly horizontal gestures retain native scrolling; vertical scrolling
still zooms locally, preserving privacy mode and local-tile reset behavior.
Update the participant guide in English/en-CA, Japanese and Canadian French.

Review `63a8080f7406d81ce679a872e640b284e2fe8f15` and its tests in
`dd7bfe9196e791e548c232f61405e2a866630564`: do not import meeting-name or token
join URLs into Kaigi's opaque navigation. Correct the retained join-email helper
instead: use the configured public site origin, show the meeting name separately,
and HTML-escape dynamic participant/device/meeting text. Ignore the payload host
for link construction; retain authentication and exact grants for entry.

Defer the independent SHOW_SNOW switch from `fd828989` and exclude its unavailable
Customize Room page, Google Translate and CDN additions. Keep Helmet 9, Chokidar 6,
jsdom 31.1.0 and js-yaml 5.6.0 outside this focused update. Exclude absent SDP,
cloud/AI/telemetry packages and branding/version synchronization. Native mediasoup
3.34.1 and mediasoup-client 3.27.0 are unchanged. Existing watch items remain deferred.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/compare/dff53efa3eee60848cfbda3138819f03a63de8cf...fd8289894d1387e47903697925de0b7223225f7a
https://github.com/websockets/ws/releases/tag/8.23.2
https://express-rate-limit.mintlify.app/reference/changelog
https://github.com/ljharb/qs/blob/v6.17.2/CHANGELOG.md
https://github.com/nodemailer/nodemailer/blob/v10.6.6/CHANGELOG.md

## 2026-12-19 — WebSocket/mail security and capture/PiP/count fixes

Kaigi 0.8.29 selectively reviews the 23 upstream commits after
25801e70cc988795e8f34077f7a4ad882d7c6b1d through
51faa90052af061e575ae7a699a8328ae8b9483c.

Update the all-consumer ws override from 8.23.2 to 8.23.4. This supersedes the
8.23.3 maintenance candidate and fixes quadratic buffered-chunk consumption
(GHSA-25qv-j4h4-x525) and decompression continuing after the payload limit
(GHSA-8862-65x6-997w). Preserve Engine.IO's bounded buffering, disabled WebSocket
compression, authentication, deadlines and revocation. Tests exercise actual
receiver queue consumption and immediate inflater closure without timing-based
claims of deployment exploitability; earlier parser/buffer regressions remain.

Update Nodemailer 10.6.6 to 10.6.7 for address-parser validation/delivery
consistency and cookie handling. Exercise actual SMTP recipient envelopes,
ambiguous-address rejection and send failures. Keep email configuration and
opaque notification links; no scheduling or invitations are enabled. Only these
two dependency entries and application version metadata change in the lock.

Adapt 1af03243's pre-meeting capture ownership fixes. Camera and screen requests
have a generation guard: obsolete results are stopped and cannot replace a newer
capture or the user's camera-off choice. Browser-ended screen capture restores
the existing camera preference and controls, without publishing ended tracks.
Keep Kaigi's hidden local screen preview and current mobile control placement.

Adapt the functional PiP API correction from c42ec237: document owns the active
PiP element and exit method. Serialize requests, contain entry/exit failures,
allow retry and ignore removed video elements. Do not import cosmetic active
colors or introduce Document PiP changes. Adapt a5bc8240's participant badge fix:
show the actual attendee count independently of tile layout, screen shares,
locally hidden videos or the selected aspect ratio.

The iOS microphone-release and shared-media fullscreen adaptations remain
unselected. Defer compact toolbar overflow, hidden-video pausing/layer selection,
conference profiles, tile caps, resolution normalization and whiteboard/media
auto-pinning. Exclude active-room switching and its meeting/token navigation
URLs, presenter/broadcast media controls, cloud/telemetry updates and promotion.
Calendar/ical-generator changes remain W01 research; local file streaming and
virtual-background rewrites remain on watch. Do not update OIDC, jsdom or
mediasoup-client as part of this focused change. Native mediasoup stays supplied
by www/mediasoup >=3.34.1; Node 26 packaging is preserved.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/commit/51faa90052af061e575ae7a699a8328ae8b9483c
https://github.com/miroslavpejic85/mirotalksfu/commit/1f717cd684f3315e5b5bbb385328b4f0df22b7fa
https://github.com/miroslavpejic85/mirotalksfu/commit/1af0324332c615dad92ab4c4be197e0d8646338c
https://github.com/miroslavpejic85/mirotalksfu/commit/c42ec237ff993b8a2dc8e9bab9b0a263a63b5043
https://github.com/miroslavpejic85/mirotalksfu/commit/a5bc82400e41571704600779a187e49404b288c7
https://github.com/websockets/ws/releases/tag/8.23.4
https://github.com/nodemailer/nodemailer/releases/tag/v10.6.7


## iOS microphone release and shared-media fullscreen (2026-12-19)

Kaigi 0.8.30 adapts upstream 9b3ee8d's iOS microphone-release fix. Normal mute
closes the microphone producer, releases raw/RNNoise capture and the volume
meter, and cancels pending acquisition/publication. Joining muted does not open
an iOS microphone merely to pause it. Unmute reacquires the selected microphone;
push-to-talk and other platforms retain pause/resume. Preserve read-aloud silence
on both raw and processed replacement tracks, recording mixer updates and
independent screen audio. Resume interrupted remote playback without bypassing
autoplay consent. Suppress mute/reacquire sounds locally and microphone consumer
removal sounds remotely; retain screen-audio/video notifications. No remote-mute
or presenter paths are adopted.

Adapt 89af728's shared-media fullscreen fallback. Request fullscreen on the whole
tile so its existing controls remain accessible. Unsupported APIs, synchronous
errors, rejected promises and silently ignored requests fall back to a reversible
viewport-sized tile, including pinned tiles and mobile safe areas. The existing
fullscreen button and Escape restore it. Native fullscreen changes, close and
replacement cancel pending callbacks and remove listeners; old requests cannot
maximize a replacement tile or alter its stacking context. Shared media remains
same-origin with local playback controls; no auto-pinning, playback synchronization,
local-file streaming, cloud embeds or authority changes are imported. Dependencies
and Node 26/native mediasoup packaging remain unchanged.

Sources:
https://github.com/miroslavpejic85/mirotalksfu/commit/9b3ee8d28e7f32b7267352efd1ff4eb4959731bd
https://github.com/miroslavpejic85/mirotalksfu/commit/89af72893ded9f53b821b2ef9bf3080e65ad1990

## 2026-12-27 — F57 targeted hardening and media startup (0.8.31)

Adopt Nodemailer 10.6.10 (06abb3b5, ec10cc6e) and DOMPurify 3.5.2
(90134690, including the matching local browser distribution). Retain jsdom
31.0.1, the existing sanitization allowlists and SMTP notification policy.

Adapt c7b561a5 and 3a944b93: keep unsent drafts and paste state separately in
memory, discard stale asynchronous clipboard results, filter each private
message against exact participant IDs immediately, and restore unread badges
after participant-list rebuilding. Clear drafts on departure/exit; no
persistent history, delayed delivery, translation or presenter behavior.

Adapt e0502c8a, 937fd364, 8d594980 and 535e2d4f: try saved inputs before
fallbacks, retain the working input selected by enumeration, allow a
camera-off join after preview failure, and continue camera startup after
a microphone failure. Permission denial stops fallback requests. Preserve
capture generation checks, screen ownership, iOS release and speech privacy.

Align the separately packaged native mediasoup with 3.40.0 (e785a101) and
rebuild the local browser IIFE from mediasoup-client 3.29.2 with the locked
esbuild (1f9d05e0, 06abb3b5, 1c331f78 and the subsequent SDK point releases).
Node 26 can require the SDK's ESM entry point. No prebuilt worker is fetched;
the FreeBSD port continues to supply the Node API and its native worker.
Keep the retained listenInfos/announcedAddress and modern SCTP configuration.
No unrelated dependency refresh, camera relay, recording-server, cloud,
broadcast or UI/sound/watch feature is adopted.


## 2026-12-27 — F58 local controls and file transfer policy (0.8.32)

Adapted invalid mail recipient handling (93c310b9), separate pre-join camera
and microphone preferences (0b365ae), and cancellation of local read-aloud
(1d72f5f) through Kaigi's speech microphone guard. Preserve private ephemeral
drafts and chat, no speech recognition or AI; cancellation cannot reopen a
muted microphone or an exited meeting. Adapt local display restoration and
generic fullscreen (b3ef6a4d, 87fd3af1, 4a002c3c, 371535f5), mirror-safe
zoom/pan (ec10cc6e, a27ca29), received image preview (a0055997), URL and emoji
detection only (fa300421, 7b6c5ee4), responsive retained panels (0bb0fc9d,
f4806627), and toolbar alignment (c9df64f6). Adopt retained chat wording,
localized self labels, stable elapsed time and maximize icons (a44deb6,
1b39ad5, 627cd15, f7d2218, 61d3a7e), correction of reaction sound opt-out
and duplicate chat-open sound (2225feb3, 427c7a74).

Adapt b1b7773 as the existing administrator-owned instance-wide
ENABLE_FILE_SHARING setting: false denies fileInfo and file data on the server,
without a presenter exception; no role, moderation or admission changes.
No new dependencies; 70fa73b client update already covered by F57. Exclude
AI allowlists and identity tokens (ea57154), presenter-only chat/editor exports
(d9a76b8, 37a5b5e), unrelated light-theme changes (ed94aea), and absent
auto-framing effects (f81ffcf). No persistence/replay, AI, cloud or new
participant authority. Kaigi's unpinned whiteboard stays shared and ephemeral.

## 2026-12-28 — F59 mail, camera quality and CI (0.8.33)

Adapt upstream 1b00c430 and e5f8ea85 by pinning Nodemailer 11.4.1.
Validate plain notification mailboxes before submission and delivery without
changing the identity/avatar classification; do not log delivery errors that
may contain recipient addresses or SMTP responses. Retain explicit SMTP
transport configuration and the local-only notification workflow.

Adapt de753d4d on the physical camera track before effects; use capability
maxima to rule out impossible resolutions, not guarantee arbitrary modes.
Handle portrait cameras, unknown capabilities, camera switches and cancelled
acquisition. A camera-off quality/FPS selection must not start capture.
Keep screen constraints and transport recovery independent of camera probing.

Adapt 6c3cf9e7 to the existing Kaigi CI job: Node 26, timeout, read-only
permissions, no persisted checkout credentials and no dependency install
scripts. The port retains the separately packaged native mediasoup 3.40.0.
No guest/presenter permission system, AI, InternetData IP lookup, chat deletion
or chat-over-video; the feature-policy audit is a separate design proposal,
not an implementation. No unrelated dependency update.

### F60 — Kaigi 0.8.34 feature authorization and SCTP simplification

Adapt only the principle of instance administrator restrictions from the upstream
policy changes discussed in F59, not participant role or guest policies. One
immutable protected-instance policy guards retained signaling operations; replace
obsolete feature-level SHOW_* settings, preserve independent presentation options.
Remove the parallel SCTP chat infrastructure and use the existing authoritative
Socket.IO path for public/private chat; keep native mediasoup/SDK and RTP/RTCP,
ICE and DTLS-SRTP unchanged. No new dependencies.

## F62 — Digital Sovereignty cleanup (0.8.36)

FreeGateway adopts the six-point architectural policy in HARDENING.md. Eliminate inherited hosted AI, chat bridges, cloud storage, ngrok, Sentry, widgets, external analytics, unused streaming and HTTP credential/grant API; retain local/LDAP authorization and local-only read-aloud, local media sharing, and server recording. Historical upstream documentation and licences remain. Authenticated session resumption is a separate approved design item, not implemented in this change.
