# ☁ CloudDrop

A Vite plugin that injects a dev overlay into your app. Click any element to capture its React component context (name, props, file path, styles, DOM) and send it to Claude.

## Setup

### Option 1: Copy into your project

Copy the `clouddrop/` folder into your project root, then add to `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudDrop } from './clouddrop/src/plugin'

export default defineConfig({
  plugins: [
    react(),
    cloudDrop()
  ]
})
```

### Option 2: Install as a local dependency

```bash
# From your project root
npm install ./path/to/clouddrop
```

Then in `vite.config.ts`:

```ts
import { cloudDrop } from 'vite-plugin-clouddrop'
```

## Usage

1. Start your dev server (`npm run dev`)
2. Click the ☁ button (bottom right) or press **Ctrl+Shift+C** / **Cmd+Shift+C**
3. Hover over elements to see component names highlighted
4. Click any element to capture it
5. In the panel:
   - Type what you want Claude to change
   - Click **"Open in Claude"** to send it to claude.ai with full context
   - Click **"Copy prompt"** to copy the structured context to clipboard

## What gets captured

- **React component name** and nearest function/class component
- **File path** (when React dev source maps are available)
- **Props** (sanitized, functions shown as `[Function]`)
- **Component tree** (up to 10 ancestors)
- **Computed styles** (layout, typography, colors)
- **DOM structure** (trimmed to 3 levels of depth)
- **Element dimensions** and position

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+C` / `Cmd+Shift+C` | Toggle inspect mode |
| `Escape` | Close panel or exit inspect mode |
| `Enter` (in message input) | Send to Claude |

## Notes

- Only injects in development mode (not in production builds)
- React component detection works best with React DevTools compatible builds
- File paths require source maps to be enabled (default in Vite dev mode)
- The overlay lives in a `#clouddrop-root` container and won't interfere with your app
