# Spotify Stage

A clean, full-screen Spotify "now playing" display designed for TVs, monitors, and standalone browser windows.

Built with **React + Vite**, using the **Spotify Web API** with OAuth 2.0 PKCE — no backend required.

---

## Features

- Album art, song title, artist name, album name
- Smooth progress bar with elapsed / remaining time
- Optional: playback controls (prev / play-pause / next), clock, background blur
- All display options toggle on/off and persist across page refreshes
- Works in any modern browser; optimised for large screens

---

## Setup

### 1 — Create a Spotify app

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and create a new app.
2. In the app settings, add a **Redirect URI** matching where you'll run the app.
   - Local dev: `http://localhost:5173`
   - LAN (TV on same network): `http://<your-machine-ip>:5173`
3. Copy the **Client ID**.

### 2 — Configure environment variables

Duplicate `.env.example` as `.env.local` and fill in your values:

```
VITE_SPOTIFY_CLIENT_ID=your_client_id_here
VITE_REDIRECT_URI=http://localhost:5173
```

### 3 — Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, click **Connect with Spotify**, and start playing something.

---

## TV / LAN usage

To display on a TV or another device on the same network:

```bash
npm run dev -- --host
```

Then open `http://<your-machine-ip>:5173` on the TV browser. Make sure the `VITE_REDIRECT_URI` in `.env.local` matches this address and it's registered in your Spotify app dashboard.

---

## Build for production / static hosting

```bash
npm run build
```

The `dist/` folder can be served from any static host (Netlify, Vercel, GitHub Pages, a NAS, etc.). Update `VITE_REDIRECT_URI` and your Spotify app's redirect URIs to match your production URL before building.

---

## Permissions requested from Spotify

| Scope | Why |
|---|---|
| `user-read-currently-playing` | Show the currently playing track |
| `user-read-playback-state` | Know if playback is active |
| `user-modify-playback-state` | Playback controls (play, pause, skip) |

Tokens are stored in `localStorage` only — nothing leaves your browser.

