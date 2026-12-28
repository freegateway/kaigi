# Kaigi security and privacy

Kaigi implements the FreeGateway Project's Digital Sovereignty objectives:
meeting infrastructure and routine browser resources should remain under the
administrator's control. This guide describes current Kaigi behavior and
administrator responsibilities. Historical source inputs and reconciliation
decisions are recorded separately in `docs/BASELINE.md` and `docs/UPSTREAM.md`.

## Architectural policy: Digital Sovereignty

The FreeGateway Digital Sovereignty policy is a permanent Kaigi architectural requirement:

1. Kaigi must remain fully operational on self-hosted infrastructure, without mandatory external services.
2. Do not implement or retain proprietary service integrations, including disabled optional integrations. Any third-party service integration must be open-source and support self-hosting.
3. No automatic transmission of meeting information, participant data, credentials, recordings or chat messages to external services.
4. Remove unused implementation, routes, configuration, dependencies and UI instead of maintaining disabled code. Preserve required attribution and licences.
5. Assess every upstream change against both this policy and the HARDENING security policy.
6. Verify outbound network activity during deployment testing, including browser/OS-mediated services.

Open protocols such as LDAP, SMTP, STUN/TURN and OIDC are not themselves proprietary services. Administrators must select explicitly approved, self-hosted open-source endpoints; the application cannot determine a remote installation's ownership, software licence or hosting arrangement from its URL. User-initiated external links and required legal attribution are distinct from service integrations.

Browser read-aloud submits text only to a voice explicitly reporting localService === true; when voices are unavailable or only remote voices exist, read-aloud fails closed without muting the microphone or sending text to speech synthesis. Local microphone protection remains in force during actual speech. The legacy HTTP-based user/meeting authorization API is removed; local and LDAP accounts remain supported.

## Network and privacy behavior

### Public user help

`/help` (also reachable through `/manual`) covers login, meeting selection,
device preparation, media controls, screen sharing, collaboration, logout and
common problems in English, Japanese and Canadian French. It uses resolved public
branding, local login styles and `/site-assets/site.css`; it does not read or
expose configuration files, accounts or meeting grants. Examples are fictional.
Only printing, section links, collapsible navigation and full-size screenshot links
work; the pictured meeting controls cannot be operated. Screenshots show the default
interface with fictional identities and are packaged as local static images. Help reads the shared browser language
preference without changing it. An explicit /help?lang= choice applies only to
that visit. Unsupported guide languages fall back to English with an explanation.
On first visits the browser locale selects an enabled language, with English
fallback. A saved language choice takes precedence. Public Help and Security
also use Accept-Language without JavaScript; their local script applies a saved
choice when available. An explicit ?lang= applies only to that visit.
The return-to-login button shares About's styling and localized label.
An additional Content Security Policy allows only
the integrity-pinned local language-navigation script, blocks inline handlers,
connections and embedded media, and restricts form submission to this site.
No application scripts, credentials, session storage or media are used. Permissions Policy
denies camera, microphone and screen capture. Local logos under `/images/` or
`/site-assets/` are supported; remote logos are not loaded. The page includes a
print layout for locally branded printouts. Administrator CSS can affect its
appearance, as it does the live interface. A sticky section list moves into normal
flow on narrow screens; both it and the footer avoid covering the guide text.

### Public security information

`/security` explains Kaigi's security, privacy, Digital Sovereignty and optional
Kojo directory integration in English, Japanese and Canadian French. English
uses the approved security_page8 text unchanged. The page projects only public
site identity and local logo information, uses local styles and the same
integrity-pinned print/language script as Help, and denies network connections,
embedded media, camera, microphone and screen capture. It does not expose the
configuration, accounts, grants or session information. External prose links
contact their destinations only when opened by the user.

### Application resources

- Browser scripts, styles, fonts, emoji data, virtual-background resources,
  and other bundled assets used by the supported interface are served locally.
  The Google Translate widget and its loader are removed. The language selector
  uses local translation files; missing translated strings fall back to English.
- Upstream automatic public-IP lookups against external services are removed.
  WebRTC listen and announced addresses are set by the administrator or
  resolved locally. The port does not configure a public STUN or TURN service
  by default. An administrator who supplies an external service changes this
  network and privacy boundary.
- Upstream analytics and telemetry, remote avatar generation, automatic
  third-party images, and external browser CDN loads inherited from upstream are disabled or replaced with local assets. User-initiated links to
  external sites, including upstream attribution links, remain links and may
  contact those sites when opened.
- Cloud-dependent features, including S3 upload, hosted AI services, external
  IP geolocation, Sentry, Discord, Mattermost, and ngrok, are excluded from
  Kaigi. The associated unused Node packages are removed from its curated
  dependency set where possible. This is not a claim that every remaining
  dependency has been independently audited.

## Authentication and secrets

Named-instance deployment and the configuration/state isolation audit are
described in `docs/INSTANCES.md`. Separate processes do not by themselves provide
a security boundary between services running under the same Unix account.

Server-side sanitizer failures reject the affected operation; original input
is never used as a fallback. Socket rejections emit fixed-field security events
without input values or dependency exception details.

### Participant message boundaries

DataChannel chat uses the server-announced producer owner's identity, not the
message body's author fields. File announcements, chunks and aborts are tied to
the sending socket and the announced recipients in its current meeting. Receiver
cancellation removes that receiver only; it does not terminate a broadcast for
other attendees. Simultaneous incoming offers do not overwrite an active transfer.

Participants cannot lock/unlock or remotely open/close the shared editor, nor
broadcast full-document replacements. Collaborative changes and clearing remain
available. A new member can receive a one-time, server-directed snapshot from
an existing member; requests expire after ten seconds and cannot target other
participants. Shared editor state is not a persistent document store. Private
notes are not included in snapshots. These checks supplement, not replace,
live-session and admission checks.

- Local accounts and allowed meetings are configured in the root-only
  `etc/kaigi/NAME/users` file. The rc script reads it at startup. It creates a
  persistent random JWT signing secret in `etc/kaigi/NAME/jwt-secret` on first
  start. Keep both files owned by root and mode 0600.
- JWT secrets must contain at least 32 characters and must not use the published
  default. Authentication, recording-upload and RTMP tokens use independently
  derived keys; verification accepts only HS256.
- RustDesk remote-control requests and credential relaying are excluded.
- Every attendee must authenticate and be authorized for the selected meeting.
  This authorized-users-only model obviates upstream's host-first waiting
  machinery: an allowed user can open the pre-meeting page and start an empty
  meeting without waiting for a designated host. The old host-wait page
  redirects to login. Pre-meeting page access, meeting creation and socket
  joining each validate the live session and allowed-meeting permissions. Kaigi does not assign presenter status, use a lobby, or
  let a participant end the meeting for everyone. Each attendee leaves
  independently; the room closes when the last attendee leaves. Upstream
  presenter-only controls, such as breakout assignment and room-wide
  moderation, are unavailable in this build.
- The shared whiteboard exists only while a meeting is live. A late joiner
  receives a one-time snapshot from an attendee already in the meeting;
  further object updates remain live. The server does not retain a canvas.
  External image URL import is unavailable, including remote image sources
  submitted through the whiteboard socket. Local image-file import remains.
- `RP` in `meeting-properties.json` disables the built-in recording controls for exact
  meeting keys and rejects recording state and server recording uploads for
  those meetings. It cannot prevent OS screen capture or external recording.
- Screen sharing supports drawing and rich text annotations, with local PNG
  and PDF export. html2canvas 1.4.1 and jsPDF 3.0.4 are served from the local
  vendor directory; exports are created in the browser without an export
  upload. `RP` in `meeting-properties.json` restricts recording, not these snapshots.
  Export annotations before stopping the screen share.
- Active-room listing, scheduling and email invitations, RTMP streaming, and
  the support widget are disabled in Kaigi.
- All inherited breakout socket operations are rejected server-side, including
  participant enumeration and help requests. Poll indexes must be in-range
  integers; malformed poll payloads and invalid choices are rejected before
  mutation or broadcast. Rejections use fixed-field security events without
  client-supplied meeting names, identities or payloads.
- Authentication tokens are held in browser session storage and sent through
  authenticated requests and socket messages, never navigation URLs. Meeting
  selection is authorized server-side. The pre-meeting page requires a live
  session cookie and an opaque selection belonging to that session. Direct
  meeting-name join URLs and breakout-entry helpers are blocked. Do not
  distribute tokens through links or log them through custom integrations.
- `AUTH_IDLE_TIMEOUT` limits inactivity and `AUTH_SESSION_MAX_AGE` imposes an
  absolute lifetime. Active meeting participation refreshes the idle timer,
  including when a participant is quiet. Expiry and logout invalidate the
  local browser token and its server-side session. See `kaigi.conf(5)` for
  defaults and disabling either limit.
- The application `config.js` under `www/kaigi/app/src` is package-owned
  code. Configure supported behavior in `etc/kaigi/NAME/kaigi.conf` instead.

## Administrator choices and boundaries

The in-meeting About dialog retains upstream MiroTalk SFU authorship and
contact information, identifies Kaigi as an independently maintained
FreeGateway fork, and links to the project's site,
the GNU AGPLv3 license, and the exact Corresponding Source for the package.
Those external links are followed only when a user chooses to open them.
The About page uses stable translation identifiers in the local language files;
the English legal wording is the fallback when a translation is unavailable.

The administrator controls listener addresses, TLS, WebRTC media addresses,
accounts, site assets, and the optional privacy-policy URL. `kaigi.conf`
can also pass supported environment settings through to Kaigi. Review such
settings before enabling integrations or supplying external URLs. A custom
site asset, user-posted link, shared screen, or administrator-selected remote
service can still expose data to its recipient. An upstream MiroTalk privacy
page is not a substitute for the deployment's own privacy policy.

Kaigi does not replace TLS deployment, firewall rules, operating-system
updates, package updates, or access-log policy. A browser necessarily
connects to the configured meeting host, and media connectivity depends on
the chosen network topology. The port does not claim end-to-end encryption
against the conferencing server or guarantee that every deployment has no
third-party traffic.

## Reconnection

A temporary signaling interruption can return to the same opaque meeting
selection only after a successful authenticated Socket.IO handshake. The page
rechecks the live session and exact meeting grants and shows the pre-meeting
controls again; attendees confirm Join meeting. Muted/off choices are retained
for that browser tab without restoring credentials, identities or presenter flags
from browser storage. Screen sharing requires a new explicit action. Supported
locally saved background settings are restored before camera production.

A daemon restart invalidates server sessions and requires a new sign-in.
The restart notice and extended connection retries do not extend a session's
lifetime, restore revoked access or bypass meeting selection. Recording-save
confirmation still precedes reconnect navigation.

## Verification and updates

Validate changes against the exact Kaigi source selected for deployment and
check changed JavaScript syntax before packaging. Source-level checks do not
replace a FreeBSD/poudriere build, a live network audit of browser features
and server egress, or multi-user authorization and session-expiry testing.

When selectively adopting upstream changes or updating dependencies, recheck
automatic browser requests, server egress and token handling. For a
deployment audit, record browser network traffic through login, meeting
selection, joining, chat, media and rejected direct-entry requests; inspect server
egress and access logs as well. `kaigi(8)` and `kaigi.conf(5)` describe
installation and supported settings.

## Speech recognition and transcription

Kaigi disables browser transcription, voice commands, speech-to-text chat input,
and video-assistant speech input. It contains no active speech recognition or
Whisper audio-capture implementation. Transcription commands are not relayed,
and the server rejects Whisper requests without processing audio or contacting
a backend. Environment settings cannot enable these features. Local annotation,
chat, and whiteboard exports remain available.

## Participant file transfers

ENABLE_FILE_SHARING defaults to true. Setting it to false in the instance
configuration disables file announcements and binary file chunks server-side
for every participant, without a presenter exception. An explicit setting in
kaigi.conf takes precedence over an inherited environment value. The browser hides its
file transfer controls; the server does not rely on their visibility. This is
not a restriction on local exports or screen sharing.

## LDAP authentication alongside local users

LDAP is optional and disabled by default. A username present in the users file is
always authenticated locally. An incorrect local password never triggers LDAP.
LDAP canonical usernames that collide with local accounts are denied, including
when the submitted LDAP login is an alias. LDAP does not modify the users file.

LDAP_ENABLED belongs in kaigi.conf; directory and authorization settings must be explicitly present in ldap/ldap.conf.
Operational defaults are documented in ldap.conf.sample and kaigi-ldap.conf(5).
Inherited LDAP environment variables are ignored. Kaigi includes the LDAP module, locked ldapts dependency, samples and manual; runtime LDAP_ENABLED defaults to false. Unknown LDAP variable names,
missing settings and invalid values cause startup failure. The sample contains
placeholders for directory-specific settings; no current FreeGateway DNs,
object classes, attribute names or group layout are assumed.

LDAP requires HOST_PROTECTED=true, HOST_USER_AUTH=true
and OIDC disabled. The existing HTTP and OIDC integrations remain available
when LDAP is disabled. Empty local users files produce no example accounts.

Transport is explicitly selected: ldaps, ldap-starttls or ldap-plain.
Plaintext accepts only literal 127.0.0.0/8 or ::1 destinations, including the
cross-jail loopback addresses. TLS requires an explicit CA file; the minimum TLS version defaults to TLSv1.2; certificate verification cannot be disabled. Unix sockets and SASL
EXTERNAL are outside this implementation.

LDAP_USER_SCOPE and LDAP_GROUP_SCOPE accept base, one or sub. Administrator
filter templates use {username}, {member} and {group}; substituted values are
LDAP-escaped. Username/display attributes, membership representation (dn or
username), group searches and uniqueness searches are explicitly configured.
Exactly one user must match. The user password is checked on a separate LDAP
connection from the restricted search-account connection.

LDAP_GROUPS_ENABLED=false skips group retrieval and uses the explicitly configured default-group file.
With groups enabled, direct mode uses unique group names as meeting identifiers;
mapped mode uses the explicitly selected group name or DN in administrator-owned
`ldap/group-meetings.json`, whose groupMeetings object maps each group key
to a nonempty array of exact meeting keys. Grants are the union, with duplicates removed. Default groups apply only
after a successful lookup returning no relevant groups, never after a lookup
failure or when groups exist but are unmapped. A literal '*' LDAP key authorizes only that meeting; wildcard access
is reserved for explicitly configured local accounts. Meeting keys support
1–128 printable Unicode characters. Nested groups are not expanded.

Mappings are fully validated on every new LDAP login and atomically replaced.
Use files and a directory writable only by administrators. A malformed mapping
or directory outage denies new LDAP logins while local users continue working.

Session tokens contain identity and a server session identifier, never passwords.
The server records canonical username, display name, authentication source and
meeting grants. Those grants enforce both creation and joining. LDAP group and
account changes take effect at the next login; LDAP_SESSION_MAX_AGE bounds their
lifetime, with the shorter existing AUTH_SESSION_MAX_AGE also applied when set.
Existing idle expiry, active-meeting activity and logout/revocation remain.
Restarting the daemon invalidates existing sessions. No user LDAP password is cached, logged or used for subsequent meeting joins.
The restricted search-account secret is retained only in server memory.

LDAP_BIND_PASSWORD_FILE names a regular non-symlink file; relative paths resolve
against the named instance's ldap/ directory, while explicit absolute paths remain
unchanged. The file must be
root-owned, root-only (mode 0600), and at most 4096 bytes. The privileged
service bootstrap loads it once before dropping to kaigi:kaigi; authentication
never rereads it. Restart the service after rotating the secret.
Store a single password, optionally followed by one newline. LDAP credentials
are never included in the browser configuration. LDAP input accepts up to 256
username and 4096 password characters; local accounts retain their existing
1–36 character password rule.

### LDAP group names and meeting names

LDAP_MEETING_MODE=direct means each group name is itself an approved meeting
identifier. LDAP_MEETING_MODE=mapped resolves the union of all matching group
files. A meeting may appear in any number of group files; duplicates are removed.

LDAP_GROUP_SOURCE=user-attribute reads scalar or multi-valued group names from
LDAP_USER_GROUP_ATTRIBUTE on the authenticated user entry. These values are
names, not DNs; no group-entry lookup is needed. In mapped mode explicitly set
LDAP_MAPPING_KEY=name. An absent attribute means no groups only after a successful
unique-user search and password bind. Empty or malformed attribute values deny
access. No attribute name or membership schema is assumed.

LDAP_GROUP_SOURCE=group-search retains the separate group-entry search and explicit
membership filter. LDAP_MAPPING_KEY may then be name or dn. Name mappings and
direct meeting names require a uniqueness search using LDAP_GROUP_UNIQUE_FILTER;
ambiguous group names deny access. DN mappings retain unambiguous full-DN keys.

Example name-based mapping files:

```json
{"group": "Engineering", "rooms": ["engineering", "project-alpha"]}
```

```json
{"group": "Management", "rooms": ["management", "project-alpha"]}
```

Membership in both grants engineering, management and project-alpha. Filenames
are arbitrary administrative names; they are never derived from LDAP values.

### Default groups and group grants

`ldap/group-meetings.json` contains exactly `defaultGroups` (an array of group
keys) and `groupMeetings` (an object mapping group keys to meeting-key arrays).
Default groups apply only when successful LDAP authentication returns no groups;
they never supplement existing membership or mask LDAP errors. Empty defaults
disable fallback. The direct/mapped resolver applies to defaults too.

The whole policy is validated on each login and atomically replaced. Grants are
the union of matching groups with duplicate meetings removed. Malformed or
unsafe existing files deny LDAP login. A missing file in mapped mode denies
login; direct mode allows it with no defaults. No groups or no grants denies
a login session and produces the localized no-meetings alert.

### Optional packaging and LDAP directory layout

Kaigi includes LDAP support and its configuration samples. Runtime LDAP_ENABLED
defaults to false. Local authentication and password-free sessions do not require
LDAP. MiroTalk is maintained independently in its own port.

Only LDAP_ENABLED remains in kaigi.conf. The remaining settings live in
/usr/local/etc/kaigi/NAME/ldap/ldap.conf, with ldap.conf.sample installed using
package sample-file preservation. Supporting files are ldap/bind-secret,
ldap/group-meetings.json. No bind secret is generated or installed;
administrators create it with the protected permissions documented above.
ldapi is reserved but unimplemented. The accepted transports are ldaps,
ldap-starttls and ldap-plain; plaintext remains loopback-only.


## Included and excluded upstream features

The deployed source version is fixed by the FreeBSD port's application pin.
Kaigi excludes SIP controls, browser client and initialization, and excludes
Anam's browser SDK, provider and server handlers. Hosted VideoAI and other proprietary service implementations are removed.
Native translation is mandatory: no Google translation selector or browser mode
override is included. The local WebRTC network monitor is retained and does not
send its measurements to an external analytics service.

LDAP server diagnostics now identify settings, file constraints and operations,
without passwords or secret contents. Public login failures remain generic except for the localized no-meeting-grants rejection.
ldap.conf.sample groups related settings with prominent REQUIRED labels,
conditional requirements, and documented operational defaults.
ldap/group-meetings.json consolidates default groups and group grants,
including shared meetings and union-based grants.

The locked dependency set pins proxy-addr 2.0.8, source-map-js 1.2.2 and
joi 17.13.9 through npm overrides. LDAP_ENABLED remains off by default.
LDAP improvements do not add ldapi support.

## Private meeting selection and invitations

Kaigi no longer generates meeting-name navigation or invitation URLs.
Users authenticate, select a meeting, and submit its name in an authenticated
POST body. The server checks the live session and its meeting grants before
issuing an opaque per-tab selection reference. The pre-meeting URL contains
only that random reference, never the meeting name. The reference alone grants
no access: the HTTP-only, Secure, SameSite=Lax host-scoped session cookie must
identify the same live server session, and meeting authorization is checked
again before serving the page. HTTPS is required. Up to 32 selections are
retained per session; older selections must be made again.

Legacy /join URLs and short meeting-name URLs cannot serve a meeting page.
Direct static access to HTML view templates is also blocked. Login no longer
honours meeting targets in query strings. Socket creation/join checks remain.
Logout, expiry and restart revoke navigation access through the existing
server-side session lifecycle. Existing browser sessions must log in again
to obtain the navigation cookie.

Invitations contain the basic site URL and the meeting name as separate text.
Native sharing and clipboard copying use that format; QR codes contain only
the basic site URL. The old email action copies the invitation rather than
constructing a mailto URL containing the meeting name. Breakout, embedding and
customized direct-join URL helpers are unavailable. REST API URL builders return
the basic site URL. Recording upload filenames use an opaque conference-instance
identifier, validated against the signed upload token; no meeting name appears
in recording upload URLs. Upload tokens are accepted only in Authorization headers.

These changes keep meeting names out of application-generated URLs. Names remain
visible to authorized participants, the server, explicit authorization logs,
and separately shared invitation text. They are not an end-to-end secrecy claim.

## Meeting properties and group grants

`meeting-properties.json` maps stable meeting keys to `names` (localized
labels) and `restrictions` (capability restrictions). `RP` prohibits built-in
recording and server recording uploads, not OS capture or external recording.
An unlisted meeting displays its key and has no restrictions. Missing properties
also use these defaults. This optional file grants no meeting access.

Names use exact language, base language, English, then the key. Labels are shown
in meeting selection, pre-meeting information, headers and invitations. Only
authenticated users receive labels for their granted meetings; the public
branding endpoint does not publish the meeting catalog.

`ldap/group-meetings.json` maps stable LDAP group keys to stable meeting keys
and supplies optional default groups. Display attributes never affect matching.
Local account grants remain in the users file as a JSON array in its fourth
field, or an explicit * for local wildcard access. JSON arrays preserve commas,
pipes, Unicode and spaces inside keys.

Meeting keys contain 1–128 printable Unicode characters, including Japanese,
combining marks and punctuation. Control/format/surrogate/unassigned characters
and line/paragraph separators are rejected. Matching is exact, without Unicode
normalization or case folding. Keys are data, never filesystem paths or URLs.

Unknown properties/codes, duplicate JSON keys, malformed JSON, invalid values
or unsafe existing files are rejected. Policy files must be regular non-symlink
UTF-8 files no larger than 256 KiB and not writable by group or others. Meeting
properties are loaded at startup; restart after edits. Group grants are loaded
on each login. The rc script uses only the current `jwt-secret` filename.

## Annotation privacy

Kaigi sends text annotations to other participants only after Save.
Unsaved drafts are not broadcast; Cancel discards the local draft.

## Browser resource isolation

Kaigi sends a Content-Security-Policy restricting runtime resources to
this site. Embedded raster images, generated blob media and locally hosted
workers remain supported. WebSocket connections use this site and its
configured public host. Inline scripts/styles and dynamic functions remain
permitted for the existing local browser libraries; external script origins
are not permitted. The embedding policy remains independently enforced.

Virtual-background URL imports accept same-origin HTTP(S) images only and
refuse redirects. The renderer separately rejects external image sources,
including previously saved background settings. Local file uploads remain
supported. Remote geolocation commands are rejected server-side, the browser
handlers and prompts are removed, and Permissions-Policy disables geolocation.
LiveAvatar browser request paths, controls and the LiveKit vendor dependency
are removed. Normal links opened explicitly by users can still navigate to
external sites; the resource policy applies to resources loaded by Kaigi.

Explicitly configured server-side integrations (such as LDAP, SMTP and
webhooks) remain administrator-controlled. Browser resource isolation does
not change their configured destinations.

## Admission, connection deadlines and security logs

Socket.IO namespace handshakes require a valid server-side authentication session.
Only admitted members may invoke meeting events; pre-meeting recording-policy,
creation and join requests retain explicit authorization checks. Creation tokens
use a separate HKDF-derived key, expire after two minutes, and are bound to both
the exact meeting and issuing session. Logout/session revocation invalidates them.

Silent initial TCP/TLS connections and incomplete initial HTTP requests have a
15-second deadline. HTTP request, headers, idle and keepalive deadlines and a
30-second Engine.IO authentication deadline are configurable in kaigi.conf.
Authenticated conference WebSockets remain exempt from HTTP inactivity limits.
The application obtains client addresses directly from the socket: forwarding
headers are ignored. A reverse proxy therefore requires a separately reviewed
trusted-proxy policy before IP-based blocking can identify individual clients.

Security events are single-line JSON in /var/log/kaigi/NAME/kaigi.log, with
component `conference-security`, timestamp, stable event, verified peer IP and
fixed reason. They contain no credentials, tokens, usernames or LDAP attributes.
These lines supplement existing operational logs. Only repeated
`authentication_failed` events should initially trigger automatic bans. Backend
outages emit `authentication_error` and are not matched. Duplicate
login, missing grants, meeting denials and single connection timeouts are not
password attacks and are not matched by the supplied filter.

Operational Logger output also masks sensitive fields and credentials embedded
in URLs, including Error messages, stacks and causes. Redaction never falls back
to raw nested values when it reaches a traversal limit, and does not invoke
custom getters or serializers. This does not make arbitrary payload logging
safe: callers must still minimize logged data. Login browser diagnostics do not
dump authentication responses or credential-bearing request errors.

### Optional Fail2ban deployment

The port does not install or start a blocker. Copy the installed example
`/usr/local/share/kaigi/fail2ban/kaigi.conf` to
`/usr/local/etc/fail2ban/filter.d/kaigi.conf`. Configure a
Fail2ban jail with filter=kaigi, logpath=/var/log/kaigi/NAME/kaigi.log,
maxretry=5, findtime=900, bantime=900, usedns=no and appropriate ignoreip entries.
On a jail host, run Fail2ban on the host and point logpath at the jail's log path.

Use one dedicated firewall table for Kaigi and a rule scoped to TCP 7443.
For PF use a PF action supported by your installed Fail2ban version; for IPFW use
its bsd-ipfw action. Review their table/rule ownership and rule order locally;
existing firewall policies differ. Test the filter with fail2ban-regex before
activation. Do not have sshguard and Fail2ban independently manage the same table.
Conservative thresholds are necessary when multiple users share an IP address.
For complete named-instance setup and dedicated PF/IPFW table examples, read
`/usr/local/share/kaigi/fail2ban/README.txt`.

## Browser privacy and smaller viewports

RustDesk setup pages and handlers remain excluded, avatars use only validated
local/embedded images or generated person symbols/initials, and typing indicators default off.
Background manifests are local, reject redirects and permit only packaged paths.
Multiple local-image uploads handle browser storage failure without hanging.
Login/meeting selection and their footer stay in normal document flow so the
page can scroll on a 1920x1080 display with 150% scaling.

### Optional LDAP service grant

`LDAP_REQUIRED_SERVICE` in each instance's `ldap/ldap.conf` adds a staff service
check only when nonempty. The restricted user search reads `enabledService`;
keep the service requirement out of `LDAP_USER_FILTER`. A FreeGateway filter
may select enabled inetOrgPerson accounts by escaped `maildrop={username}`.
Only a unique matching entry whose separate DN/password bind and password
policy checks succeed can receive the distinct service denial. The configured
value must exactly match a string in the multivalued attribute, case included.
Missing/empty/nonmatching grants deny before group/meeting resolution and browser
session creation, with no administrator bypass. The search account needs read
access to this attribute. Local account authentication is unchanged; unset or
empty settings retain existing LDAP behavior. Deploy this supporting version
before applying Kaigi Manager-generated profiles; older versions reject the key.

## Camera-off notifications and poll bounds

Camera-off notifications contain no browser credentials. Their relayed identity
and public fields come from the authenticated server peer, with video=false;
client-supplied identity, tokens and extra fields are never rebroadcast.

Meetings retain at most 20 polls, each with a question of at most 300 characters
and 2–10 options of at most 120 characters. Bounds apply before and after
sanitization. Per-socket action buckets and coalesced room broadcasts bound
repeated actions and fan-out; requested snapshots are private to the requester.
Rejecting a poll creation preserves the browser draft. Logs contain fixed
rejection reasons and counts, without poll questions, options or voters.

## WebSocket fragment and email-link maintenance

All retained WebSocket consumers resolve to ws 8.23.4. Unfinished fragments must
not pin oversized backing buffers, and input after a parser error is discarded.
These library protections supplement authentication, deadlines and payload limits;
application-event exception containment is not a substitute for transport fixes.
Buffered-chunk consumption avoids quadratic queue processing, and decompression
is aborted immediately when its payload limit is exceeded. WebSocket compression
remains disabled in Kaigi. Nodemailer 10.6.7 rejects ambiguous recipient forms
that could make address validation disagree with delivery; notification messages
retain their configured recipients and opaque site links.

Join-notification emails use the configured public site origin, not a payload host.
Meeting names appear separately as escaped text, never in generated navigation
URLs. Dynamic participant and device text is also HTML-escaped. Email receipt
confers no meeting authorization and does not bypass login or exact grants.


Kaigi 0.8.30 releases iOS microphone capture on normal mute and cancels pending
capture/publication. Read-aloud continues to silence newly acquired raw and
processed microphone tracks; push-to-talk retains its existing pause semantics.
Shared-media fullscreen changes only local presentation. Same-origin source
checks, meeting grants and the prohibition on participant control of other
attendees remain enforced.

### Instance feature authorization and signaling (0.8.34)

The protected per-instance kaigi.conf is the sole source of the immutable startup
feature policy. Disabled features reject socket operations for every participant;
no presenter exception or client-supplied UI flag grants authority. Screen media
type/kind must match the application protocol, but a server cannot certify the
physical source of a video stream. Shared media is limited to supported files in
the configured same-origin instance /site-assets/ route. Recording combines the
instance policy with existing meeting restrictions and server recording opt-in.
Public and private chat use Socket.IO only; application SCTP data channels are
disabled. The native mediasoup media transport and browser SDK remain unchanged.
