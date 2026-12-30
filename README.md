# Letters Social Mini

A small React social feed with a location picker.

## Run locally

```bash
npm install
npm run dev
```

## Map

The map works out of the box with OpenStreetMap tiles and place search (no API key needed). Click a point or search for a place, then optionally attach its coordinates to a new post.

To use Mapbox streets and its geocoder instead, copy `.env.example` to `.env.local` and add a Mapbox **public** access token:

```env
VITE_MAPBOX_TOKEN=pk.your_public_mapbox_token
```

Restart the dev server after changing environment variables. Only use a public token restricted to the app's allowed URLs; never put a secret token in this frontend project. `.env.local` is excluded from Git.
