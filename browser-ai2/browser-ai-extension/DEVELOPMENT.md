# Development Guide

## Project Structure

```
browser-ai-extension/
├── src/
│   ├── manifest.json       # Extension manifest file
│   ├── popup.html          # Popup UI HTML
│   ├── popup.css           # Popup UI styles
│   ├── popup.js            # Popup UI logic
│   ├── background.js       # Background service worker
│   ├── content.js          # Content script
│   └── icons/              # Extension icons
├── dist/                   # Built extension files
├── webpack.config.js       # Webpack configuration
├── .babelrc                # Babel configuration
└── package.json            # Project dependencies and scripts
```

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Build the extension:
   ```
   npm run build
   ```

3. For development with auto-rebuild:
   ```
   npm run dev
   ```

## Loading the Extension

### Chrome
1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select the `dist` directory

### Firefox
1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file in the `dist` directory

## Architecture Overview

The extension follows a modular architecture with the following components:

### Popup UI (popup.html, popup.css, popup.js)
The user interface that appears when clicking the extension icon. Handles:
- Chat interface for user commands
- Voice input/output
- Settings management

### Background Service Worker (background.js)
Runs in the background and handles:
- Extension lifecycle
- Command execution
- Browser API interactions

### Content Script (content.js)
Injected into web pages to:
- Interact with DOM elements
- Extract page information
- Execute user actions on the page

## Development Workflow

1. Make changes to files in the `src` directory
2. Run `npm run build` to compile the extension
3. Reload the extension in your browser
4. Test your changes

For continuous development, run `npm run dev` which will watch for file changes and automatically rebuild the extension.

## Code Structure

### Popup UI
The popup UI is built with vanilla JavaScript and provides:
- A chat interface for natural language commands
- Voice input via the Web Speech API
- Settings panel for configuration

### Background Service
The background service worker handles:
- Communication between popup and content scripts
- Execution of browser actions
- Management of extension state

### Content Script
The content script runs in the context of web pages and:
- Provides information about the current page
- Interacts with DOM elements
- Executes user actions on the page

## Voice Features Implementation

Voice features are implemented using the Web Speech API:
- Speech recognition for voice input
- Speech synthesis for voice output (optional)

Note: The Web Speech API is currently only available in Chromium-based browsers (Chrome, Edge) and Firefox.

## Continuous Conversation

The extension supports continuous conversation mode which:
- Maintains context between commands
- Allows referring to previous actions
- Can be enabled/disabled in settings

## LLM Integration

The extension is designed to work with multiple LLM providers:
- OpenAI (GPT-3, GPT-3.5, GPT-4)
- Anthropic (Claude)
- Google (Gemini)

API keys are stored securely in the browser's storage.

## Testing

Currently, the project does not include automated tests. For manual testing:

1. Load the extension in your browser
2. Open the popup UI
3. Try various commands
4. Test voice input functionality
5. Verify settings can be saved and loaded

## Building for Production

To build the extension for production:

```
npm run build
```

This will:
1. Bundle JavaScript files using Webpack
2. Minify the output
3. Copy static assets to the `dist` directory

The contents of the `dist` directory can then be loaded as an unpacked extension in the browser.

## Future Improvements

1. Add automated tests
2. Implement more sophisticated element detection
3. Add support for more browser APIs
4. Improve voice recognition accuracy
5. Add offline capabilities
6. Implement website-specific adapters