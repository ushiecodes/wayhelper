# WayHelper

A browser-based tool that helps Pokémon GO players with Niantic Wayfarer status generate optimized wayspot nomination content — descriptions and tags — by analyzing photos and notes through the Gemini API.

---

## Prerequisites

- A **modern browser** with ES module support (no build step or bundler required)
- A **Gemini API key** (free tier available)

---

## Setup

1. **Get a Gemini API key**
   Visit [aistudio.google.com](https://aistudio.google.com), sign in with a Google account, and create an API key.

2. **Serve the project locally** (see [Running Locally](#running-locally) below — opening as a `file://` URL will not work)

3. **Enter your API key**
   Click the ⚙ gear icon in the top-right corner of the app, paste your Gemini API key into the field, and click **Save**.
   The key is stored in `localStorage` under the key `wayhelper_api_key` and never sent anywhere other than the Gemini API endpoint.

---

## Running Locally

ES module `import` statements require the files to be served over HTTP. Opening `index.html` directly as a `file://` URL will fail with a CORS/module error.

**Recommended options:**

```bash
# Option 1 — npx serve (Node.js required)
npx serve .

# Option 2 — Python built-in server
python -m http.server 8080
# Then open http://localhost:8080

# Option 3 — VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

---

## Usage

1. Drop a pin on the map to set the wayspot's coordinates. Use the **Standard / Satellite** toggle to switch tile layers.
2. Upload a **primary photo** of the wayspot (clear, unobstructed).
3. Upload a **surrounding area photo** showing the context and accessibility.
4. Enter the **wayspot title** (max 60 characters).
5. Enter **description notes** — history, context, and significance (max 500 characters).
6. Click **Generate Nomination ✦** to call the Gemini API.
7. Review the generated **description** and **3 tags**. Use the copy buttons to transfer them into your Niantic Wayfarer nomination form.
8. Click **Start New Session** to reset the app.

---

## Browser Requirements

| Browser | Minimum Version |
|---------|----------------|
| Chrome  | 80+            |
| Firefox | 75+            |
| Safari  | 14+            |

> **Note:** `navigator.clipboard.writeText()` (used by the copy buttons) requires either **HTTPS** or **localhost**. Copy buttons will silently fail if you serve the app over plain HTTP on a non-localhost address.

---

## Project Structure

```
wayhelper/
├── index.html
├── style.css
├── README.md
└── js/
    ├── config.js     # Constants and system prompt
    ├── storage.js    # localStorage API key helpers
    ├── map.js        # Leaflet map init, layer toggle, coordinate capture
    ├── upload.js     # Drag-and-drop / click-to-browse image upload
    ├── form.js       # Character counters and submit guard
    ├── api.js        # Gemini API call with timeout and error handling
    ├── render.js     # DOM updates: results, errors, toast, loading state
    └── main.js       # App entry point — wires all modules together
```

---

## Privacy

- Your API key is stored only in your browser's `localStorage`. It is never sent to any server other than `generativelanguage.googleapis.com`.
- Uploaded photos are converted to base64 in-browser and sent directly to the Gemini API. They are not stored or logged by WayHelper.
