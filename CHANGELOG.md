# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.3.1] - 2026-12-27

### Added

- **Region.** Under Settings › Appearance, Region sets how dates, times and numbers are written. Automatic follows your browser.
- **Ground tone.** Every surface takes a touch of colour, from your accent or from a colour of its own. Strength sets how much of it shows: Neutral, Soft or Strong.
- **Your own rainbow.** With Rainbow mode on, Palette shows its eight colours, and each one opens a colour picker. Reset the palette brings the usual colours back. Colour rotation starts the rainbow on a different colour each time it comes on.

### Design

- **Language and accent pickers as in the other apps.** The language list shows a flag beside each name, and the accent row dims while the rainbow is on.
- **One tile per passkey.** The Sign-in tab shows each passkey once, with no extra row above it.
- **The giving windows lead with their logo.** Buy Me a Coffee and PayPal stand on a band in their own colour at the top of the window, and the crypto window shows the picked coin there.

### Improved

- **GlimStone 5.4.2.**

### Translations

- **The new Appearance rows in all 42 languages.**

## [2.3.0] - 2026-12-26

### Added

- **Uploads from anyone.** Once you have a password, turn on "Anyone may upload" under Settings › Sign-in. Everyone who knows the address can then send files and share the link, without an account or the upload password. The settings and file requests stay yours.
- **Limits for uploads from others.** Sliders on the same card set the largest file, the longest expiry and how much one address may send in a day. Your own uploads have no limit.
- **Storage quota in the app.** Pick how much all shares together may use right in the settings. It replaces `STORAGE_QUOTA`.
- **Give without leaving CastleParcel.** Buy Me a Coffee opens its own widget in a window. PayPal lets you pick how often and how much, then pays by account or by card. The crypto window shows a QR code and the address for each currency and network.
- **Lighting, icons and layout under Settings, Appearance.** Lighting gives cards and buttons a light top edge or a soft glow, Icons draws every symbol filled or as lines, and Layout shows your settings with cards or without them.
- **Settings tiles stay where you put them.** Drag a tile in the settings column, or press Alt and an arrow key on it. Reset tile order on the Appearance page puts them back.
- **The Components card lists Yggdrasil and age.** Under Settings, Info, each shows the version CastleParcel carries with a link to its project, and the (i) beside it says what it is for.

### Changed

- **The stone look of GlimStone 5.** The page, the cards and the text are stone, with a faint touch of your accent colour, and no card or field has a frame any more. IBM Plex Sans is the new font, and Noto steps in for the scripts Plex does not cover.
- **No settings button for visitors.** While uploads from anyone are on, visitors see no way into the settings. You sign in at `/settings`.
- **Sign-in rows look like connections elsewhere.** Tokens, passkeys, sessions and sign-in services show the service's logo or the kind's glyph on a tile, the name over a quiet line, and the buttons at the end. A long name wraps instead of being cut off, and passkeys have their own icon.
- **The password question sits in the password card,** as a switch under the password, and a sign-in service's switch sits at the end of its name's line with no On badge repeating it.
- **Empty cards on the Sign-in tab are quiet:** just a symbol and a short title, such as "No sign-in service yet".
- **Without cards, the settings pages stand in a light list** under small group titles. On a phone, Settings opens on that list, and every page has a link back to it.
- **File sizes line up** in a column of their own in every file list.
- **Every empty state has its own picture.** A link that leads nowhere shows a broken chain, expired files an hourglass, used-up downloads an open empty parcel, and a link without its key a padlock beside the key's shadow. A deleted share or a closed request shows a bin. A request shows a letterbox that stays shut while it waits and spills envelopes once it is full. The pictures build up in layers and then move gently, and they stay still when your system asks for less motion.
- **End pages show only their picture and title.** The line of explanation under an expired, used-up, missing or deleted link and under a closed or full request is gone, and so are the "nothing here yet" hints.
- **A new About card.** It tells who forges CastleParcel.
- **Buttons read well in a contrast theme.** A disabled button stays grey under the pointer and in a Windows contrast theme, and a busy button shows its ring there too.
- **Calls to the other apps in your fortress travel sealed with age.** Every call is sealed to the one app it is for, with post-quantum hybrid keys (ML-KEM-768 with X25519). Each app works out its key from the one it already has, so nobody has to pair again.
- **Apps in your fortress reach each other directly.** Each app runs a small Yggdrasil node inside itself, with no extra service and no admin rights, and links up through the relay, your own or the project relay. The apps also punch through NAT. Wherever the routers let them, two apps talk to each other directly and their calls no longer pass through the relay.
- **A notice with several lines reaches Unraid's notifications in full** instead of stopping after its first line.
- **The password prompt asks for a short wait after too many tries.**
- **Dependency updates reach the latest image between releases.** When everything merged since the last release is a dependency update, the image tagged latest is rebuilt with it, without waiting for a new version.
- **Fresh building blocks.** CastleParcel moves to GlimStone 5.4.0, ParleyPort 1.6.2, Go 1.27, Node.js 24.24.0 and golang.org/x/crypto 0.62.0, and its Yggdrasil node takes the MTU and shutdown fixes in the form upstream merged them. tusd 2.10.4 brings its security fix for upload ids that would point outside the upload folder.
- **New words in all 42 languages** for uploads from anyone, lighting, icons, the settings groups, the tile order, the empty sign-in cards and the Yggdrasil and age lines.

### Fixed

- **Long downloads in Firefox no longer stop after 30 seconds.** Firefox stops a service worker 30 seconds after its last event, even while it streams a file, so big end-to-end downloads broke off halfway. The page now sends the worker a short message every 10 seconds until the download finishes or is cancelled. Thanks to [@u4006](https://github.com/u4006) for the precise report in [#253](https://github.com/junkerderprovinz/castleparcel/issues/253).
- **CastleParcel starts again after a first start died while writing its app key.** That left `app.key` empty, and every start after it failed. CastleParcel now writes a fresh key into it as long as nothing in the database or in the notification channels was sealed with the lost one. Otherwise it says which part needs the old key and asks you to put it back or set `CASTLEPARCEL_APP_KEY`.
- **Two starts at once end up with the same key.** One of them could read the key file before the other had finished writing it. The key now lands in one step, so a power cut cannot leave half of it behind either.
- **Opening another app in your fortress works while it reconnects.** An app drops off the relay for a moment when it joins again or gets a new name or address. Opening it, its status or an action in that moment ended in an error, also when its address turned the connection away.
- **An action runs once.** When its answer got lost on the way, the call could go out a second time over the relay and run the action twice.
- **A renamed app is back in the fortress list at once,** and an app that reconnects no longer shows as away.
- **Leaving the fortress is no longer taken for a removal,** and the other apps drop CastleParcel right away.
- **A newcomer no longer waits when a member leaves mid-question.** If a member left the fortress, or turned this CastleParcel away, while it was being asked about a newcomer, the join hung until the 15 second timeout, and every newcomer behind it waited too.
- **An app that keeps calling a peer that just went offline stays connected.** The relay could drop it once the refusals piled up. It slows that app down instead.
- **After a restart, an app rejoins the Yggdrasil network sooner.** Its node asks the others for fresh signatures right away instead of waiting for them.
- **A sign-in service brings you back to CastleParcel below a path.** Behind a proxy that takes the path off before CastleParcel sees the request, the service sent the browser to the wrong place after signing in.
- **The weekly rebuild no longer moves latest back.** It rebuilt the newest published release, so while a new release was still a draft, latest and the major and minor tags fell back to the version before. It now rebuilds the newest version tag.

## [2.2.0] - 2026-11-24

### Added

- **Sign in as the owner.** Settings has a Sign-in tab. Set a password there and only you send files, while guests with `UPLOAD_PASSWORD` still can and every link opens as before. Two-factor authentication, passkeys, sessions, API tokens and sign-in services over OpenID Connect such as Pocket ID come with it, and you reset a forgotten password with a code from the container log. Without a password CastleParcel stays open as it was. While it is open, `UPLOAD_PASSWORD` also guards the Sign-in tab. The sign-in is sealed with a key in `app.key` in `CONFIG_DIR`, or with `CASTLEPARCEL_APP_KEY`.
- **Notifications.** Settings has a Notifications tab for the owner. CastleParcel tells ntfy, Gotify, Discord, Slack, Matrix, email, Apprise or any webhook when files arrive at a file request, when the store is almost full and when the password was reset through the container log. The channels stay sealed in `CONFIG_DIR`.
- **CastleParcel joins the fortress.** The Fortress tab sits right above Info: enter the twelve words, and the other apps of your household show up with their status and open from here. CastleParcel reports its running uploads and a nearly full storage quota to them. Showing or changing the phrase asks for your password first.
- **A file request ends with its account.** Blocking, removing or resetting the account that opened a request closes it, so nobody keeps uploading in that account's name.
- **Dashboard labels.** Dashboards that read container labels list CastleParcel with its name, logo and description on their own. Put the address in the template's Dashboard Link field to make the entry a link.
- **The database counts its versions.** A database from a later CastleParcel stops this one at the start instead of being misread.

### Changed

- **The Info tab has a Version and a Components card.** The Version card shows CastleParcel with where its updates stand, and What's new, Check for updates and How to update in one last row. GlimStone's number moves to the Components card. Check for updates asks your server, which asks GitHub at most once an hour however many visitors press it, and How to update opens the new Updating section of the README.
- **What's new opens the release notes in a window of the app,** in place of the GitHub page. While a newer release waits, it shows that release's notes. Your server fetches them from GitHub and keeps them for an hour.
- GlimStone 4.8.5: the Version card says "Not checked yet" until you press Check for updates, and a long status in the Components card gets a line of its own on a narrow screen.
- GlimStone 4.9.1, with its notifications card, and the link preview card in the house typeface.
- A share password of any length works. Under 8 characters you get a hint, never a refusal.
- **Help goes to Discord.** The Help card in the Info tab offers GitHub and CastleParcel's Discord server, and the mail button is gone, in all 42 languages. The help sentence reads the same as in the other apps of the family, and French readers are addressed with tu. The GlimStone version in the Info tab opens GlimStone's newest release.
- Buttons, rows, menus and tiles hover in one color made from the accent, accent text in the light theme reads at 4.5:1 or more on every surface, and the focus ring is drawn solid in the accent's text color.
- The build pins every script and stylesheet in the page with an integrity hash whatever the letter case of its tag, so an uppercase `<SCRIPT>` can't slip past the check.
- Rive canvas runtime 2.55.0, Node 24.22.3.

### Security

- Built with Go 1.27.4, which fixes GO-2026-6859: a crafted request could crash the HTTP/1 server. A public CastleParcel takes requests from anyone, so this one matters.

## [2.1.0] - 2026-11-11

### Added

- **42 languages.** Bulgarian, Catalan, Estonian, Basque, Persian, Galician, Hindi, Croatian, Indonesian, Icelandic, Lithuanian, Latvian, Malay, Slovak, Slovenian and Serbian join the 26. Persian is written right to left.
- **Back and Forward walk the steps.** The options, the upload and the link each hold an entry in the browser's history on the start page's address, so the browser's buttons and a mouse's side buttons move between them as between pages, along with a note, a request and the settings. Going back during an upload asks before it stops.
- **MOS, ZimaOS and Umbrel** in the App tab of the settings, next to Unraid and Docker, with the same links as the README.

### Changed

- **One page under the castle.** Choosing files, writing a note or opening a request slides the castle up at its size and opens the form under it, and the upload and the link show there too. The share page a recipient opens has the castle at the top and the files below.
- **The castle becomes the animation.** During a transfer the logo turns into the transfer animation in place, at the logo's exact size and spot, and back once the transfer is done. The letters fly in from the edge of the window and out past it, the gate stays as dark as the logo's and lights up only while a letter passes.
- **Quieter start page.** The glow behind the castle shows only under the pointer or while files are dragged over the page, and the lines under it read "Into the castle it goes. Only the recipient gets in." and "Pinky promise, encrypted with maths."
- Confirm dialogs offer Back instead of a second Cancel, the management row says it also deletes the files, an empty file list says there are no files in it yet, and the settings no longer show placeholders for a phone app.
- Built on GlimStone 4.3.4.

## [2.0.0] - 2026-11-10

### Added

- **Encryption format v2.** A versioned container with separate keys for the metadata, the content and the download proof, all derived from one fresh link secret. Kind, mode, chunk size and padding sit inside the encrypted header, so the server can't read or swap them, and Padmé padding hides exact file sizes, name lengths and small file counts. The byte layout is in `docs/encryption-format.md`, with test vectors for other implementations.
- **Link and password.** In v2 a password is a second factor next to the link: the key needs both, the server keeps no wrapped key, and nobody holding only the slug or only the stored blob can guess the password offline. Passwords need at least 8 characters.
- The v2 code runs in a Web Worker behind a small message protocol, and the server accepts v2 uploads as format 4. Every existing share stays readable. The share page lists the files of a v2 link first and, for a link-and-password share, asks for the password, which never leaves the browser.
- **See what a share holds before you spend a download.** `GET /api/d/{slug}/header` returns only the encrypted names and sizes at the start of a share, never a byte of the files, and does not count as a download. It needs the same key proof as the download. Limited link shares use it to show their file names and sizes right away.
- **The management link is back.** Next to the share link you get a second, private link that deletes the share and its file before it expires. Its secret is created in your browser and travels only in the link's `#` part; the server keeps a hash of it and nothing else. `DELETE /api/m/{slug}` with the token in `x-fd-manage-token` answers `204`, and a wrong token, a missing share or one without a management link all get the same `404`.
- **Upload cap per visitor.** `UPLOAD_LIMIT_PER_IP` limits how many bytes one visitor can upload in 24 hours (413 for a single file over the cap, 429 with `Retry-After` once the budget is used up). IPv6 visitors count per /64. The count stays in memory under an HMAC of the address with a key drawn at every start, so no address is kept or logged. While the cap is on, an upload has to declare its size up front.
- **Encrypted notes.** Share a piece of text instead of a file, with the same expiry, download limit, password and management link. The note is encrypted in your browser like a file, and to the server it looks like any other small share. The recipient sees it as plain text with a copy button; nothing in it is ever treated as a web page. Write one at `/note`.
- **Ask someone for files.** At `/request` you open a file request and get two links: one to send to whoever should send you files, and a collect link to keep for yourself. Senders need no account and, with an upload password set, no password either. Their files are encrypted in their browser to a key that only your collect link holds, so the server can't open them, and someone who only has the request link can't list or download them. You choose how long the request stays open and how many uploads it takes, and the collect link deletes everything early. The construction and what the server learns are in `docs/encryption-format.md`.
- **Trusted proxy list.** `TRUST_PROXY` also takes a comma-separated list of proxy addresses and CIDR ranges. Only a connection from one of them may name the visitor in `X-Forwarded-For`, and entries left of the last trusted proxy, which a client could have forged, are skipped. `true` and `false` work as before.
- **A client you can check.** The web client builds to the same bytes on any machine, and every release carries `castleparcel-client.json` with the SHA-256 of each of its files and one root hash. Each instance serves the manifest of the client it embeds at `/.well-known/castleparcel-client.json` and logs the root at startup, and `-client-manifest` prints it from an image without starting it. `node scripts/verify-client.mjs <instance> <manifest>` checks a running instance against a release. The release text names the root hash as well. `docs/verifying-the-client.md` explains how.
- **Subresource Integrity.** The page pins its script and stylesheet with `integrity` hashes, so the browser refuses a file that does not match.
- **The castle loader.** While an upload runs, letters fly into the castle's gate, and during a download they fly back out. The tower gulps or recoils as each letter passes, and the gate glows brighter as the transfer goes on. With reduced motion set on the system or motion off in the settings, one letter rests at the gate and the light breathes instead. The Rive runtime, its WebAssembly and the animation ship inside the pinned main script, so nothing is fetched from anywhere else.
- **Third-party licences.** Every instance serves the licences of the libraries in the web client at `/third-party-licenses.md`, and the image carries them under `/licenses`, together with those of Go and of every Go module in the server. The build stops when a library comes without its licence text.
- The README has a threat model: what stays private, what the operator and the network can still see, why the served JavaScript is the part to verify, and how to handle links.

### Changed

- **A new interface, and every upload writes v2.** The page is rebuilt in Vue on the GlimStone design system: drop files anywhere on the page, paste or pick them, choose expiry, download limit, password and photo metadata, and get the link with a QR code and the management link. New shares are always format 4, in link mode or with a password of at least 8 characters, and the page says so while a password is too short. An upload that broke off shows on the start page of the next visit, to carry on with the same files or to discard. Resuming needs HTTPS or localhost, so over plain HTTP an upload runs without it and the page says so while it uploads. The share page previews images, video, audio, text and PDF, saves single files from a share without a download limit, and explains a missing share, a one-time share whose last download is running, and too many wrong passwords with the wait the server asks for. Notes, file requests and the management link moved into the same design, and a request says who can upload to it and that its size cap counts the encrypted size. The settings hold language, theme and accent along with corners, motion and button labels, and all 26 languages are complete again.
- Text pasted on the start page opens a note with that text already in it, ready to check and share.
- **`latest` is the newest release.** A version tag publishes `:X.Y.Z`, `:X.Y` and `:X`, and `:latest` when it is the newest one, so a merge that is not released yet never reaches anyone who pulls `latest`. The tip of main goes to `:edge`. Once a week the newest release is rebuilt on fresh base images without the layer cache, under the same tags.
- Every page but the start page has a Back button in the same place at the top, and the header leaves the name and logo to the castle on the start page.
- The start page offers Choose files, Write a note and Ask for files as three equal buttons, and its heading keeps to one line where it fits.
- Files can be dropped anywhere on the page, and the whole window shows it while they hover over it.
- The castle on the start page stands in a larger, softer glow of the accent colour, behind it instead of over it.
- **featherdrop is now CastleParcel**, with a new logo: a castle tower with a sealed letter. The image is `junkerderprovinz/castleparcel` on Docker Hub and `ghcr.io/junkerderprovinz/castleparcel` on GHCR, and the featherdrop images get no more updates. Share formats, the database and every link stay as they were, and the Unraid template keeps the `appdata/featherdrop` folder, so an existing install only needs the new repository in its settings. The default `APP_NAME` is CastleParcel, and the threat model is a section of its own in the README.
- The client is built as one script instead of loading libsodium and the confetti later, since a chunk loaded later could not be pinned with an integrity hash. The download size stays about the same.
- The Node version that builds the client is pinned in `.nvmrc` and the Dockerfile, and the image builds the client once for both architectures.
- **Format 4 shares are encrypted and decrypted in a Web Worker**, so a big file no longer stalls the page. The worker's code is part of the pinned main script and starts from a `blob:` URL, so the integrity hash covers it too. The Content-Security-Policy allows workers from `blob:` for this.
- Notes and files sent to a request are encrypted while they upload, like format 4 uploads. They no longer need an encrypted copy first, and on plain HTTP they drop the 500 MB limit. Neither leaves a tus entry in the browser's local storage any more.
- **Format 4 uploads encrypt as they upload.** Each upload request encrypts just the bytes it sends, so no encrypted copy has to be written first. The link is ready in about half the time, and on plain HTTP format 4 drops the 500 MB limit. Formats 2 and 3 work as before.
- **"Download all" saves one ZIP.** A bundle now arrives as a single ZIP, built in the browser while it decrypts and streamed straight to disk. Files are stored without compression, and ZIP64 kicks in for large sets. Single files still download as themselves. On a share without a download limit every file in the list keeps its own download button, and for a format 4 share that button fetches only that file's part of the blob.
- **A format 4 upload survives a reload or a closed tab.** Pick the same files again and it carries on where the server stopped. Until then the browser keeps the upload's state in IndexedDB, sealed under a key that can't be exported, and deletes it as soon as the share exists, when you discard it, or after a day. The password is never stored. `docs/encryption-format.md` explains what is kept and what that protects against.
- **A download counts as soon as it starts, and a broken one picks up where it stopped.** The response carries a resume token that stays in the open page. With it the download continues by Range without counting again, for half an hour after the last byte arrived and at most a day. A one-time share keeps its file until that download is complete or the token runs out, and a second attempt meanwhile gets `409 download in progress`. Cutting the connection just before the end no longer lets anyone read a limited share without spending a download.
- The upload server logs errors only, so the container log no longer lists every upload with its id and size.
- The README has a table of all settings.
- **Boot log banner.** New knight artwork, shared across all junkerderprovinz containers. The name and subtitle sit on one line, and so does the ready line, as in the other containers.
- Tidied the code comments and log messages.
- Deleting an upload from a file request gives its place back, so a request someone filled with junk takes uploads again.
- **All of the client's encryption runs in the crypto worker.** Formats 2 and 3, share listings, password unwrapping and the keys and hashes behind management links and file requests moved off the page as well, so libsodium ships once instead of twice. The main script drops from about 680 kB to about 490 kB gzipped. Existing shares open exactly as before, and the build stops if libsodium ever turns up twice.
- **The server gzips the client and lets browsers keep it.** Scripts, styles and WebAssembly go out gzipped to any browser that asks for it, with or without a proxy in front, and the hashed files under `/assets/` may be cached for a year, so a browser fetches the main script once per release.

### Removed

- The modules and tests of the retired Node server: master key mode, server-side encryption, password hashing, manage tokens and the upload gate.

### Security

- **Strict security headers on every response.** A Content-Security-Policy that allows only the app's own scripts and connections, plus `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, a Permissions-Policy that switches off camera, microphone, location and other unused features, and `X-Content-Type-Options: nosniff`.
- An `APP_LOGO` on another host is allowed for images and nothing else. A value that is neither an http(s) URL, an image `data:` URL nor a path is ignored with a warning at boot.
- The build tools use minimatch 11 and zod 4.6.7, which close two advisories. Neither ships in the image.
- **Online password guessing is slowed per share.** A v2 share takes ten wrong passwords in a row, then locks for everyone for one second, doubling after each further miss up to an hour, and answers `429` with `Retry-After` while locked. The right password resets the count. The count is kept with the share, so a restart doesn't clear it, and it no longer matters how many addresses a guesser has.
- `RATE_LIMIT` counts IPv6 visitors per /64, like the upload cap, so one host can no longer multiply its budget by rotating through the addresses of its prefix.
- **`RATE_LIMIT` on the share routes counts misses, not reads.** A visitor gets 10 failed lookups, wrong keys and new downloads at once and 20 a minute after that. Reads that pass, like a video seeking through a large file or a download picking up after a break, only count toward a wide limit of 600 a minute, so recipients no longer run into `429` while they watch.
- An upload that never declared its length can't become a share. It could otherwise keep growing after it was stored, past the storage quota.
- **Uploads in progress count toward `STORAGE_QUOTA`.** An upload counts with the size it declared from the moment it starts until it becomes a share, is sent to a request or is cleaned up a day after its last byte. Before, only finished uploads counted, so a stack of started uploads nobody finished could fill the disk past the quota. The count is kept in the database and survives a restart. Every upload has to declare its size up front.
- **A request link can't pile up unfinished uploads.** A file request with a maximum takes no more uploads in progress than it has places left, and further uploads get `429` until one is sent or cleaned up. An upload to a request that sits idle for an hour is cleaned up and gives its place back, so a sender who reloads mid-upload doesn't lock the request for a day. An upload started for one request can't be sent to another.
- The upload server no longer offers the tus concatenation and deferred-length extensions, which no client uses, and ignores `X-HTTP-Method-Override`, which could turn a request the upload checks had judged as a new upload into another method.
- `POST /api/finalize` refuses a body over 64 KiB, like the file request routes.

## [1.9.0] - 2026-07-15

### Added

- **Paste to upload.** Ctrl/Cmd+V drops clipboard files (screenshots, for example) into the selection. Pasting into text fields is unaffected.
- **Remembered options.** The last-used expiry, download limit and metadata choice are restored per browser. The password is never stored.
- **Photo metadata removal.** EXIF, GPS and IPTC data is stripped from JPEGs in the browser before encryption. On by default with an opt-out switch, and files that can't be parsed pass through untouched.
- **PWA and Android share target.** featherdrop is installable, and "Share → featherdrop" feeds shared files into the upload flow.
- **Operator guardrails.** `MAX_EXPIRY`, `STORAGE_QUOTA` (507 when over quota), `RATE_LIMIT` (per IP, on by default, 429 with `Retry-After`) and `TRUST_PROXY`.
- **Healthcheck.** `GET /api/healthcheck` and a Dockerfile `HEALTHCHECK` (a self-check flag that works in the distroless image).

### Changed

- Share pages opt out of search engines (`robots.txt` and a uniform `X-Robots-Tag: noindex, nofollow` on 200, 401 and 404).
- Boot-time config validation with clear messages naming the variable, plus warnings for a non-absolute `BASE_URL` and a short `UPLOAD_PASSWORD`.
- A shorter README with download buttons at the top, three new screenshots, and only what a first start needs.

### Fixed

- The operator's `DEFAULT_EXPIRY` is used as the starting expiry again.

### Security

- Audit of the delete, finalize and download paths: constant-time token comparisons, uniform 404s, no unauthenticated route that changes anything. The rate limiter also covers key-verifier guessing.

## [1.8.0] - 2026-07-12

### Added

- **Seekable encryption format (`cf=2`).** Each 64 KiB chunk is encrypted on its own with XChaCha20-Poly1305, so large encrypted videos seek for real: the preview fetches and decrypts only the chunks it needs. New uploads use it automatically, and shares in the sequential format keep working.
- **Startup log banner.** On boot the server prints the shared "Junker der Provinz" ASCII banner and a `FEATHERDROP IS READY` box to stdout, matching the other own-image containers.
- More formats offered for the inline video preview (`.mkv`, `.avi`, `.mpeg`, `.3gp`, `.wmv`, `.flv`, `.ts` and more). Playback depends on the browser's codec support, and undecodable files show a safe, inert player.

### Changed

- **The server is a single static Go binary.** One CGO-free binary (`chi`, `tusd`, pure-Go `modernc.org/sqlite`) replaces the Node and Next.js server and serves the React client as embedded static assets plus the JSON and file API. The result is a ~15 MB `distroless` image with lower RAM use and proper HTTP streaming and Range support. The browser-side crypto and the UI stay in TypeScript.
- **Drop-in upgrade.** The SQLite schema mirrors the old one byte for byte and the blob layout is unchanged, so the same `db.sqlite`, `/config` and `/data` volumes, ports and environment variables keep working. The previous image stays buildable from `Dockerfile.next` for a rollback.
- **Uploads go in 64 MiB chunks**, so they pass through CDNs with a request-body cap (Cloudflare Free and Pro: 100 MB, which answers a single large PATCH with 413) and resume from the last chunk after an interruption.
- **Streamed preview starts faster.** It serves a bounded window per request instead of fetching and decrypting the whole file up front.
- Home page redesigned in a Smash-style layout: the big, centered logo is the upload target (click it or drop files anywhere), and the text moves to the top. The result window, inline preview size, copy buttons and centered windows were reworked to match, and choosing a file cross-fades the feather into the options panel.
- New banner claim, "Big files, zero baggage.", and a description that presents featherdrop as your own private, self-hosted WeTransfer across the README, the repo description and the Unraid template and CA feed card. `.github/assets/gen-banner.mjs` regenerates the banner SVG and PNG, with the claim set in Lato.
- Browser-tab favicon: the transparent gold gradient feather (`public/favicon.svg`) is linked from the app shell and served at `/favicon.svg` as `image/svg+xml`.
- Reverse-proxy docs (README §8): a proxying CDN enforces its own request-body limit before your reverse proxy, so `client_max_body_size 0` can't override Cloudflare's 100 MB. Added a short comparison of remote-access options (direct or port-forward, Cloudflare Tunnel, a self-hosted tunnel such as Pangolin).
- CI builds and boots the image, runs the real zero-knowledge browser round trip (upload, download, preview, multi-file) against the Go server on every change, and runs `govulncheck`.

### Removed

- **The management link.** Shares are removed by their expiry and, if set, the download limit. Management links already handed out stop working.

### Fixed

- The inline preview of large streamed videos works on the first visit to a share link, not only after a reload. It used to give up before the service worker controlled the page.

### Security

- **The key verifier covers seekable shares.** For `cf=2` shares the browser stores `base64url(SHA-256(content key))` in a nullable `key_verifier` column, and `GET /api/d/<slug>` must present it in `x-fd-key-verifier` (compared constant-time) before anything is counted or served. A missing or wrong verifier is a 401 with no side effects. Both download paths send the header, and shares without a stored verifier download as before.
- Every auth gate is enforced on the server and in constant time. A full adversarial audit found no blocking issues.
- Pinned the Go toolchain to `go1.26.5`, which carries the standard-library fix for GO-2026-5856 (an Encrypted Client Hello privacy leak in `crypto/tls`).

## [1.7.0] - 2026-06-29

### Added

- **Multi-file shares.** Several files upload as one end-to-end encrypted bundle under a single link, and the recipient gets them back individually (no zip), with Download all and, in Chromium over HTTPS, Save to folder.
- **Preview before download** for images (including SVG rendered safely through `<img>`), video, audio, text and code, and PDF. Decryption happens in the browser and never costs a download. Large videos stream through the service worker, other kinds are size-capped, and only inert types render.
- **Optional upload protection.** `UPLOAD_PASSWORD` restricts who can create shares, checked on the server in constant time before anything is stored. Download links stay open. Also in the Unraid template (advanced).
- **Management link per share** (`/m/<slug>#t=…`) to delete a share before it expires. The server stores only a hash of the token.
- **Key verifier for zero-knowledge downloads.** Limited or password-protected shares require a matching `x-fd-key-verifier` header (`base64url(SHA-256(key))`, compared constant-time) before a download is counted or the file is burned. Shares created before 1.7.0 have no verifier and behave as before.
- **Insecure-context notice.** Over plain HTTP a banner explains that large uploads fall back to memory and streamed downloads are off.

### Changed

- New house banner with the feather and the wordmark. The README no longer has a separate top heading.
- Single-file shares and links created by earlier versions keep working unchanged.

### Fixed

- **Large downloads failed in the published image.** The standalone image didn't ship `public/`, so `/sw-download.js` returned 404 and every download over 50 MB failed after it had already counted against a limited share. `public/` now ships.
- **Drag and drop crashed Chrome and Edge** with `RESULT_CODE_KILLED_BAD_MESSAGE`, triggered by Chromium's `webkitGetAsEntry()` directory walk. Dropped files are now read straight from the drop event.
- Chromium marked downloads as failed because the streamed response declared the ciphertext length as the plaintext `Content-Length`. No length is sent when it isn't known exactly.
- Abandoned tus uploads that never finished are swept after 24 hours.
- When deleting an expired blob fails, the database row is kept so the next sweep retries instead of leaving the blob behind.
- The `fd_key` cookie is marked `Secure` when the request came in over HTTPS.

## [1.6.0] - 2026-06-10

### Added

- **Zero-knowledge (end-to-end) encryption.** The browser encrypts every file with `XChaCha20-Poly1305` (libsodium `crypto_secretstream`, 64 KiB chunks) before upload. In link mode the key lives only in the URL `#fragment`. In password mode it is wrapped with an Argon2id-derived key. Filename and content type are encrypted inside the blob.
- **Any file size.** Encryption streams through OPFS and uploads resume with tus. Downloads decrypt and stream to disk through a service worker. Without OPFS or streaming (including any plain-HTTP page, where `navigator.storage` is missing) the browser encrypts in memory for files up to 500 MB, and larger files get a clear message.
- **Client-side inline preview.** Images and PDFs are decrypted in the browser and rendered from a `blob:` URL. The server serves no inline route, and only raster images and PDF are shown.
- New client modules (`lib/e2e/crypto.ts`, `blob-layout.ts`, `opfs-scratch.ts`, `stream-download.ts` with `public/sw-download.js`, `pipeline.ts`), each unit-tested in Node with libsodium, and a CI end-to-end test that drives a real browser through the full encrypt, upload, decrypt, download round trip.

### Changed

- **Breaking change to the crypto model.** The server stores and serves opaque ciphertext, enforces expiry and the download limit, and does no cryptography. No key or password appears in any request.
- Shares created before 1.6.0 keep working until they expire. The data model handles both formats and the migration is additive, so nothing needs to be done on upgrade. Ports, the `/data` volume and the configuration stay the same.
- A zero-knowledge link only decrypts if the whole URL, including the part after `#`, is copied.
- Privacy copy in the app, README and template now makes the zero-knowledge claim.

### Removed

- **Server master-key mode.** New shares use link mode or password mode.

## [1.5.0] - 2026-06-09

### Changed

- **Sansation is the UI typeface**, self-hosted through `@fontsource/sansation` with no runtime call to Google. The wordmark stays in Bitter.
- **Refreshed hero copy.** A lighter tagline, "Share your files securely and privately", over a single line, "Encrypted · auto-deleted · no tracking · no account · no bullshit", in all 26 languages.
- The download page matches the home page: the brand sits centered at the top and links home, and the share card carries just the logo. The home page has a larger logo and more space below the header.
- **Reworked upload options panel** (`components/SettingsPanel.tsx`): expiry has an on/off toggle like the download limit, the order is expiry, download limit, password, and the divider above the upload button is gone.
- "Download options" (`settings.title`) replaces "Share options" in all 26 languages. German expiry labels read "7 Tagen" and "30 Tagen" (dative).
- Darker top on the gold feather mark (lightest stop `#E0B53A` instead of `#F6D981`), so the medallion stays visible on light backgrounds. Applied to the in-app logo, the favicon, the README banner, the CA icon and the link-preview cards.
- **About 58% smaller image** through Next `output: "standalone"`: only the trace-pruned server and about 24 MB of `node_modules` ship, and the image drops from about 203 MB to 85 MB compressed. The custom server hands Next the pre-resolved config through `__NEXT_PRIVATE_STANDALONE_CONFIG`, and better-sqlite3's native addon is copied in explicitly. Nothing changes on upgrade.
- The image push is gated on a boot smoke test: CI runs the image and requires it to serve `/` on `amd64` and `arm64` before publishing `:latest`.
- README: a new "Security & Privacy" section, the canonical badge row with the official Buy Me a Coffee button under the description, a numbered `## 11. Support this project` section, a `## Screenshots` section, and richer copy covering every key feature. A CA support-thread template ships as `.github/SUPPORT_THREAD.md` and `.github/SUPPORT_THREAD.html` with its own button SVGs.
- "Feather-light" wording in the short description across the repo description, README, Unraid template and templates-repo card.
- Unraid template: `BASE_URL` pre-fills `https://featherdrop.yourdomain.tld` as a placeholder, and `APP_LOGO` is documented as taking a public image URL or a `data:` URI.

### Fixed

- **Light/dark toggle needed two clicks** for the first switch. It now uses Mantine's computed color scheme, so the first click always flips what's shown.
- **Image and PDF preview never appeared.** A missing MIME type in the database now falls back to the type inferred from the filename on client and server (`lib/mime.ts`). Behind some reverse proxies the cookie didn't reach the preview request, so the link key is also accepted as `?k=` on the `?inline=1` path for unlimited shares, never for counted downloads. The preview frame keeps a minimum height when loading fails.
- **`BASE_URL` applies to generated share links** (#1). It is resolved on the server and passed to the client through `ServerConfigProvider`, falling back to the browser origin only when unset.
- Lint CI is green again: the obsolete `XML Template Lint` job is gone, since the Unraid template lives in the central [templates repo](https://github.com/junkerderprovinz/unraid-docker-templates).
- The language flag and light/dark toggle sit in the same place on every page, pinned to the top-right corner of the viewport.

## [1.4.0] - 2026-06-02

### Added

- **`CONFIG_DIR` for a separate database volume** (`lib/config.ts`). Map `DATA_DIR` (`/data`) for files and `CONFIG_DIR` (`/config`) for the database. The Unraid template exposes both as Data Directory and Config Directory.
- **Custom branding.** `APP_NAME` (wordmark and tab title), `APP_LOGO` (logo image URL replacing the feather) and `ACCENT_COLOR` (hex for buttons, ring and accents), each falling back to the default when unset or invalid (`lib/branding.ts`, `components/BrandingProvider.tsx`).
- **Download limit and burn after download.** The file and its row are deleted atomically once the limit is reached (`lib/downloads.ts`, `registerDownload`, column `max_downloads`). Encrypted shares verify the key before counting, so a bogus request can't use up the limit.
- **Inline image and PDF preview** on the download page through `?inline=1`, which never counts as a download. Shown only for unlimited, password-less shares.
- **Save the QR code as a PNG** (4×, client-side, no extra dependency).
- **Link previews (Open Graph and Twitter cards).** A branded 1200×630 card that never reveals the file's name.

### Changed

- **New logo**: a gold medallion with the feather carved out as negative space (`components/Logo.tsx`). The favicon, README banner and Unraid template icon match it, and `APP_LOGO` still overrides it.
- The ambient aurora drifts slowly (34s) and holds still for reduced motion.
- Centered header brand, with the light/dark and language controls floating top right (`app/page.tsx`).
- The result and download windows glow along their gold border on hover, like the drop zone (`app/globals.css`).
- The result heading reads "Your link is ready" / "Dein Link ist bereit".
- Init-log banner subtitle reads "Encrypted at rest, auto-deleted when the link expires" (`docker-entrypoint.sh`). The stray separator above the ASCII banner is gone, with spacing before the title block (`print-banner.sh`).
- Download-limit strings are phrased count-neutral and, with the new "Save QR code" label, translated into all 26 languages.
- Backward compatible, no migration needed. `CONFIG_DIR` defaults to `DATA_DIR`. To move to two volumes, move `db.sqlite` into the config volume before starting, or a fresh empty database is created.

### Security

- **Inline preview restricted to inert types.** The server allowlists PNG, JPEG, GIF, WebP and PDF (`lib/preview.ts`) and sends `X-Content-Type-Options: nosniff`. Everything else downloads as an attachment.

## [1.3.0] - 2026-06-01

### Added

- **Confetti on a finished upload.** A short gold and violet burst when the share link appears (`components/ResultPanel.tsx`, `canvas-confetti`, lazily loaded, off for reduced motion).

### Changed

- **One floating-glass design.** The result panel and the download page use the same frosted `.fd-glass` surface as the drop zone.
- **The logo returns to the start.** Clicking it resets the upload on the home page and links home from a download page.
- **Clearer copy.** Headline, subtitle, drop zone, result and download wording state plainly what featherdrop does (encrypted at rest, deleted on expiry, no account). English and German refreshed.
- **Wordmark in Bitter.** Medium 500 Italic, self-hosted through `next/font/google` (`app/fonts.ts`), with no font file in the repo. The rest of the UI keeps its sans-serif.

## [1.2.0] - 2026-06-01

### Added

- **Server encryption mode for short links.** A third at-rest mode beside password and link: with `MASTER_KEY` set, a password-less upload wraps its per-file age key with the master key and stores it, so the link is just `…/d/aB3xK` (`lib/encmode.ts`).
- **`MASTER_KEY`.** Optional, masked in the Unraid template. Generate it with `openssl rand -base64 32`. It lives only in the container environment, never in `/data`. Keep it secret and back it up, because losing it makes password-less files unrecoverable. Empty keeps the long `#key` links.
- **Template dropdowns** for `ENCRYPT_UPLOADS` (`true | false`) and `DEFAULT_EXPIRY` (`7d | 1h | 6h | 1d | 30d | never`).
- **Browser-tab favicon** (`app/icon.svg`), centered to read cleanly at 16×16.

### Changed

- **Floating frosted-glass UI** over a soft gold and violet background, with the feather crowning the drop zone and a larger logo and wordmark in the header. The drop zone is a recessed glass well that lights up gold on hover.
- **Accent colour matches the logo**: gold `#d4af37` instead of violet for buttons, the progress ring and the copy button.
- The subtitle reads "Encrypted, and gone when it expires." in all 26 languages, and the redundant footer line is gone.
- With `MASTER_KEY` unset, password-less shares keep their long `#fragment` links. The mode is recorded per file.

### Fixed

- **Copy-link did nothing over plain HTTP.** Copying falls back to a method that works without a secure context (`lib/clipboard.ts`), shows a hint if even that is blocked, and the link input selects on focus.
- **Init-log banner ran into the separator line.** `print-banner.sh` adds a newline after the banner, and the subtitle matches the UI wording ("encrypted, auto-expiring").

## [1.1.0] - 2026-06-01

### Added

- **At-rest encryption, on by default.** Every upload is encrypted on the server with [age](https://age-encryption.org) to a fresh per-file key, with the filename and type inside the file. Two modes, chosen automatically:
  - **Password shares**: the per-file key is wrapped with your password (age scrypt). Without it the file is unreadable, even to the operator.
  - **Link shares**: the key rides in the share link's `#fragment` (`…/d/<slug>#k=…`) and never reaches the server.
- **26-language UI**, detected from the browser (cookie, then `Accept-Language`, then English) and resolved on the server, with a flag switcher in the header and on the download page and right-to-left support for Arabic and Hebrew.
- **`ENCRYPT_UPLOADS`** (default `true`) to store new uploads as plaintext if needed.
- A unit-test suite (`npm test`, 50+ assertions) and a CI test job.

### Changed

- The download flow authorizes with the password or link key, then streams the decrypted file. The real filename is revealed only after that.
- Upload finalize judges completeness from the actual bytes on disk against the declared length (`lib/upload.ts`).
- Translations live in typed per-language files (`lib/i18n/locales/<code>.ts`) with English as the source, and a parity test keeps every key present.
- Backward compatible: the schema migrates in place, and files uploaded before 1.1.0 keep working as unencrypted blobs.

### Security

- Fixed a password-gate bypass on the plaintext download path: the download cookie is verified in constant time against a token derived from the password hash.

## [1.0.0] - 2026-06-01

### Added

- Initial release of **featherdrop**, a clean, login-free, self-hosted file sharer built as a single Next.js and Mantine container.
- One-page upload: a central drop zone, a settings panel (expiry and optional password) on the right, and an upload-progress overlay on the drop zone. Light/dark toggle.
- **Resumable uploads** through tus (`@tus/server`, `tus-js-client`).
- Per-share **expiry** (1h / 6h / 1d / 7d / 30d / never) and an optional **password** (scrypt-hashed, never stored in plain text). The download cookie is derived from the server-only hash, so it can't be forged from the public link.
- Share page with a copyable link and a QR code, plus a native streaming download.
- Files on a local volume and metadata in a single SQLite file (`better-sqlite3`). No database server, no accounts.
- Background cleanup of expired files and their metadata.
- Gold **featherdrop logo**, a flowing feather with a light to metallic to deep gold gradient, as an inline SVG in the header, the download page and the not-found page (source art in `.github/assets/featherdrop-logo.svg`).
- `.github/assets/icon.png` (512×512) as the Unraid template icon, and a white `#ffffff` 1600×500 README banner with the feather centered and no text. The README hero follows the canonical order: centered `<h1>`, tagline, banner, badge row, description.
- `scripts/render-assets.mjs` renders the banner and icon from the logo SVG (with `@resvg/resvg-js` installed on demand).
- Unraid Community Applications template, multi-arch image (`ghcr.io/junkerderprovinz/featherdrop`, amd64 and arm64), ASCII init-log banner, CI (ESLint, typecheck, XML template lint) and a release workflow. CI opts JavaScript actions into Node 24 (`FORCE_JAVASCRIPT_ACTIONS_TO_NODE24`).

[2.1.3]: https://github.com/junkerderprovinz/castleparcel/compare/v2.1.2...v2.1.3
[2.1.2]: https://github.com/junkerderprovinz/castleparcel/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/junkerderprovinz/castleparcel/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/junkerderprovinz/castleparcel/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.9.0...v2.0.0
[1.9.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/junkerderprovinz/castleparcel/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/junkerderprovinz/castleparcel/releases/tag/v1.0.0
