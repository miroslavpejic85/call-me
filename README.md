<h1 align="center">MiroTalk CME - Open Source Self-Hosted WebRTC Click-to-Call for Websites</h1>

<p align="center">
<strong>Add video calling to your website with a self-hosted WebRTC Call-Me widget for instant customer communication.</strong>
</p>

<br/>

<div align="center">

[![GitHub Stars](https://img.shields.io/github/stars/miroslavpejic85/call-me?style=social)](https://github.com/miroslavpejic85/call-me/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/miroslavpejic85/call-me?style=social)](https://github.com/miroslavpejic85/call-me/network/members)

<a href="https://choosealicense.com/licenses/agpl-3.0/">![License: AGPLv3](https://img.shields.io/badge/License-AGPLv3_Open_Source-blue.svg)</a>
<a href="https://hub.docker.com/r/mirotalk/cme">![Docker Pulls](https://img.shields.io/docker/pulls/mirotalk/cme)</a>
<a href="https://github.com/miroslavpejic85/call-me/commits/master">![Last Commit](https://img.shields.io/github/last-commit/miroslavpejic85/call-me)</a>
<a href="https://discord.gg/rgGYfeYW3N">![Discord](https://img.shields.io/badge/Discord-Community-5865F2?logo=discord&logoColor=white)</a>
<a href="https://www.linkedin.com/in/miroslav-pejic-976a07101/">![Author](https://img.shields.io/badge/Author-Miroslav_Pejic-brightgreen.svg)</a>

</div>

<p align="center">
Instant click-to-call video communication in your browser, no signup, no setup, powered by WebRTC.
</p>

<p align="center">
    <a href="https://cme.mirotalk.com">Try Live Demo</a> · <a 
href="https://cme.mirotalk.com/privacy">Privacy</a> · <a 
href="https://docs.mirotalk.com/mirotalk-cme/self-hosting/">Documentation</a> · <a href="https://discord.gg/rgGYfeYW3N">Discord</a> · <a 
href="https://github.com/sponsors/miroslavpejic85">Sponsor</a>
</p>

<br/>

<p align="center">
    <a href="https://cme.mirotalk.com">
        <img src="assets/doc/cme.png" alt="MiroTalk CME - Click to Call">
    </a>
</p>

## Getting Started

**Jump to:** [Features](#features) · [Quick Start](#quick-start) · [Click to Call](#click-to-call) · [Self-Hosting](#self-hosting) · [Fast Integration](#fast-integration) · [API](#api) · [Webhooks](#webhooks)

### Features

- `End-to-End Encryption` for secure and private communications.
- `Join` with a username or enter a name to `Call now`.
- `Join a room` (e.g. `Support`, `Reception`) to group users, everyone in the same room can see and call each other (defaults to `Public`).
- `Invite people to your room` with a link or a QR code to scan from the phone.
- `Set your preferred language`.
- `Initiate video calls` by clicking the call button next to a recipient’s username.
- `Switch between cameras, microphones, and speakers` during a call.
- `Set your status` (available, away or do not disturb) so others see it before calling; `In a call` is shown automatically, and calls do not ring while you are on do not disturb.
- `Chat in real time` with participants.
- `Delete chat messages` one by one in public and private chats, or clear a whole private chat, optionally on the other side too.
- `Hide your video` feed when needed.
- `Customize the room background` with built-in images or one uploaded from your device.
- `Toggle your microphone` (mute/unmute).
- `Toggle your camera` (video on/off).
- `Share your screen` alongside your camera (start/stop), with pinch to zoom on touch screens.
- `Zoom with the mouse wheel` on any camera or shared screen, and drag to move around.
- `Share files` with other participants.
- `Hang up the call` when finished.
- `Enable Host Protection` mode with a password.
- `Enable Web Push Notifications` to get notified of incoming calls even when the app is in the background.
- `Use the REST API` to retrieve connected users, rooms, availability status, active calls and server stats, or to initiate a call.
- `Receive Webhooks` for call lifecycle events (user joined/left, call started/ended with duration) for external integrations.

---

### Quick Start

<details open>
<summary><strong>Using Node.js</strong></summary>

<br/>

![nodejs](public/assets/nodejs.png)

**[Install Node.js and npm](https://nodejs.org/en/download)**

```shell
# Clone this repo
git clone https://github.com/miroslavpejic85/call-me.git

# Go to to dir call-me
cd call-me

# Copy the config file
cp public/config.template.js public/config.js

# Copy .env.template to .env
cp .env.template .env

# Install dependencies
npm install

# Start the application
npm start
```

</details>

---

<details>
<summary><strong>Using Docker</strong></summary>

<br/>

![docker](public/assets/docker.png)

Install [docker engine](https://docs.docker.com/engine/install/) and [docker compose](https://docs.docker.com/compose/install/)

```shell
# Clone this repo
git clone https://github.com/miroslavpejic85/call-me.git

# Go to to dir call-me
cd call-me

# Copy the config file
cp public/config.template.js public/config.js

# Copy .env.template to .env
cp .env.template .env

# Create your own docker-compose.yml
cp docker-compose.template.yml docker-compose.yml

# Get official image from Docker Hub
docker-compose pull

# Create and start containers
docker-compose up
```

</details>

---

1. `Open` your browser and visit [http://localhost:8000](http://localhost:8000).

2. `Join` with your username or `Call` the recipient directly.

3. `Select` the connected recipient's username and click `Call`.

4. `Enjoy` your one-to-one video call.

---

## Click to Call

<details>
<summary><strong>Direct links, rooms, and per-room branding</strong></summary>

<br/>

Allows a user to `join` the room as a `user1`

- [http://localhost:8000/join?user=user1](http://localhost:8000/join?user=user1) (dev)
- [https://cme.mirotalk.com/join?user=user1](https://cme.mirotalk.com/join?user=user1) (prod)

Lets the `user2 join` the room and initiate a `call` to the `user1`

- [http://localhost:8000/join?user=user2&call=user1](http://localhost:8000/join?user=user2&call=user1) (dev)
- [https://cme.mirotalk.com/join?user=user2&call=user1](https://cme.mirotalk.com/join?user=user2&call=user1) (prod)

### Join without camera or microphone

Add `video=0` and/or `audio=0` to join with the camera or the microphone off. The browser doesn't ask for permission to use a device that is off, and the user can still turn it on later from the room.

Let `user2` join and `call` the `user1` with voice only

- [http://localhost:8000/join?user=user2&call=user1&video=0](http://localhost:8000/join?user=user2&call=user1&video=0) (dev)
- [https://cme.mirotalk.com/join?user=user2&call=user1&video=0](https://cme.mirotalk.com/join?user=user2&call=user1&video=0) (prod)

Join as `user1` without camera and microphone

- [http://localhost:8000/join?user=user1&video=0&audio=0](http://localhost:8000/join?user=user1&video=0&audio=0) (dev)
- [https://cme.mirotalk.com/join?user=user1&video=0&audio=0](https://cme.mirotalk.com/join?user=user1&video=0&audio=0) (prod)

Let `user2` join the `Support` room and `call` the `user1` with voice only

- [http://localhost:8000/join?user=user2&call=user1&room=Support&video=0](http://localhost:8000/join?user=user2&call=user1&room=Support&video=0) (dev)
- [https://cme.mirotalk.com/join?user=user2&call=user1&room=Support&video=0](https://cme.mirotalk.com/join?user=user2&call=user1&room=Support&video=0) (prod)

> **Note:** Use `1` to force a device on. Without these parameters, the last choice made on the sign-in page is used (both on by default).

### Rooms

By default everyone joins the same shared `Public` room. You can optionally add a `room` parameter to group users into separate rooms (e.g. `Support`, `Reception`). Users only see and can call others **in the same room**.

Join a specific room as `user1`

- [http://localhost:8000/join?user=user1&room=Support](http://localhost:8000/join?user=user1&room=Support) (dev)
- [https://cme.mirotalk.com/join?user=user1&room=Support](https://cme.mirotalk.com/join?user=user1&room=Support) (prod)

Let `user2` join the **same** room and `call` the `user1`

- [http://localhost:8000/join?user=user2&call=user1&room=Support](http://localhost:8000/join?user=user2&call=user1&room=Support) (dev)
- [https://cme.mirotalk.com/join?user=user2&call=user1&room=Support](https://cme.mirotalk.com/join?user=user2&call=user1&room=Support) (prod)

> **Note:** The `call` target must be in the same `room` as the caller. If `room` is omitted, users join the default `Public` room.

You can explore a `widget` example that demonstrates this functionality [here](./integration/widget.html).

#### Per-room branding (optional)

Give each room its own name, subtitle, theme color, default background, or GitHub visibility. Uncomment and edit the `rooms` map in your `public/config.js` (created from [`public/config.template.js`](./public/config.template.js)). Rooms without an entry keep the default look. Visual only — not a security feature.

The `background` key (global or per room) sets the default room background: use a built-in id (`none`, `classic`, `aurora`, `mountains`, `lounge`, `waves`, `ocean`, `city`) or an image URL. Users can still pick their own in Settings.

#### Call Now only home page (optional)

Set `callNow` in your `public/config.js` to hide the display name, room name, `Join`, and "call someone directly" fields, leaving only the `Call Now` button (with the microphone and camera switches):

```js
callNow: {
    enable: true,
    user: 'support', // name to call, required
    room: 'Support', // room of the called user, empty for the default Public room
    video: true, // add a "Video" button
    email: 'support@example.com', // add an "Email" button, empty hides it
},
```

With `video: true`, the `Video` button calls with the camera on and `Call Now` with voice only, so the microphone and camera switches are hidden too. The `Email` button opens the visitor's email app, addressed to `email`. Both are off by default.

Visitors join as a random guest and call `user`, who must be online in the same `room`. The called user signs in with a direct link, e.g. [http://localhost:8000/join?user=support&room=Support](http://localhost:8000/join?user=support&room=Support).

> **Note:** Links with a `user` or `room` parameter keep the full sign-in form, so invite links still work. This only simplifies the page, it is not a security feature.

#### MiroTalk app switcher (optional)

Set `appSwitcher.show: true` in your `public/config.js` to add a MiroTalk apps menu (SFU, P2P, C2C, BRO, CME, Cloud) to the home top bar. Use `domain`, `apps`, `urls`, and `docsUrl` to customize the links; it is hidden by default.

</details>

---

## Self-Hosting

> [!TIP]
> **Recommended for production: [Netcup Root Server](https://www.netcup.com/en/?ref=309627)**. Dedicated CPU cores, plenty of RAM, and fast storage at the best price-to-performance. It's our top pick for running MiroTalk in production.

<details>
<summary><strong>Ubuntu requirements and install scripts</strong></summary>

</br>

![setup](/assets/doc/self-hosting.png)

## **Requirements**

- A clean server running **Ubuntu 22.04 or 24.04 LTS**
- **Root access** to the Server
- A **domain or subdomain** pointing to your server’s public IPv4

---

## Note

When **prompted**, simply **enter your domain or subdomain**. Then wait for the installation to complete.

```bash
# Install
wget -qO cme-install.sh https://docs.mirotalk.com/scripts/cme/cme-install.sh \
  && chmod +x cme-install.sh \
  && ./cme-install.sh
```

```bash
# Uninstall
wget -qO cme-uninstall.sh https://docs.mirotalk.com/scripts/cme/cme-uninstall.sh \
  && chmod +x cme-uninstall.sh \
  && ./cme-uninstall.sh
```

```bash
# Update
wget -qO cme-update.sh https://docs.mirotalk.com/scripts/cme/cme-update.sh \
  && chmod +x cme-update.sh \
  && ./cme-update.sh
```

</details>

---

## Fast Integration

![iframe](public/assets/iframe.png)

Easily integrate `Call-Me` into your website or application with a [simple iframe](https://codepen.io/Miroslav-Pejic/pen/qEWBaKP). Just add the following code to your project:

```html
<iframe
    allow="camera; microphone; speaker-selection; fullscreen; clipboard-read; clipboard-write; web-share; autoplay"
    src="https://cme.mirotalk.com/"
    style="width: 100vw; height: 100vh; border: 0px;"
></iframe>
```

---

## API

<details>
<summary><strong>REST endpoints and curl examples</strong></summary>

<br/>

Set your own `API_KEY_SECRET` in `.env` (`openssl rand -hex 32`) and use it in the requests. Every request is refused while it is empty or still the old published default.

Get all connected users

```shell
# Get all connected users
curl -X GET "http://localhost:8000/api/v1/users" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"
curl -X GET "https://cme.mirotalk.com/api/v1/users" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# Get connected users in a specific room (optional `room` filter)
curl -X GET "http://localhost:8000/api/v1/users?room=Support" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# Get detailed users info (room, media status, availability, connectedAt)
curl -X GET "http://localhost:8000/api/v1/users?details=true" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# Generate call links for connected users to call
curl -X GET "http://localhost:8000/api/v1/connected?user=call-me" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"
curl -X GET "https://cme.mirotalk.com/api/v1/connected?user=call-me" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# Generate call links scoped to a room (adds `&room=...` to the links)
curl -X GET "http://localhost:8000/api/v1/connected?user=call-me&room=Support" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"
```

Get rooms, active calls and server statistics

```shell
# List active rooms with user counts and active call counts
curl -X GET "http://localhost:8000/api/v1/rooms" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# List active calls (optional `room` filter)
curl -X GET "http://localhost:8000/api/v1/calls" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"
curl -X GET "http://localhost:8000/api/v1/calls?room=Support" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"

# Get aggregate server statistics (version, uptime, users, rooms, active calls)
curl -X GET "http://localhost:8000/api/v1/stats" -H "authorization: your_api_key_secret" -H "Content-Type: application/json"
```

Docs: http://localhost:8000/api/v1/docs/ or you can check it out live in prod [here](https://cme.mirotalk.com/api/v1/docs/).

</details>

---

## Webhooks

Get notified of call lifecycle events (`user.joined`, `user.left`, `call.started`, `call.ended` with duration) in real time for external integrations. Enable it in your `.env`:

```shell
WEBHOOK_ENABLED=true
WEBHOOK_URL='http://localhost:9099/webhooks/call-me'
WEBHOOK_SECRET='your-shared-secret' # optional, enables HMAC-SHA256 request signing
```

A ready-to-run example receiver and the full event reference (payloads, signature verification) live in [`webhook/`](./webhook/README.md). Run it in parallel with `Call-Me` to watch events live:

```shell
node webhook/server.js
```

---

<p align="center">🌐 Explore the full MiroTalk suite (SFU, P2P, RND, BRO, C2C, WEB, CME, LK, ADM) → <a href="https://docs.mirotalk.com/sites/overview/"><strong>Overview</strong></a> · <a href="https://docs.mirotalk.com/sites/projects/"><strong>Which one should I choose?</strong></a></p>

---

<p align="center">
  <a href="https://www.star-history.com/#miroslavpejic85/call-me&type=date&legend=top-left">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=miroslavpejic85/call-me&type=date&theme=dark&legend=top-left" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=miroslavpejic85/call-me&type=date&legend=top-left" />
      <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=miroslavpejic85/call-me&type=date&legend=top-left" />
    </picture>
  </a>
</p>
