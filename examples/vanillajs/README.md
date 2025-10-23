# Vanilla JavaScript Example

A minimal example demonstrating how to use `@examples-ai/code-container` with plain JavaScript and Vite.

## Features

- Simple HTML + JavaScript setup
- Fast development with Vite
- Cross-origin isolation headers configured
- Split-view interface with code editor and console
- Real-time code execution in browser
- Console output with timestamps and log types
- Clear console functionality

## Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

## How It Works

This example demonstrates the core NodeContainer API:

1. **Boot the container** - Initialize the singleton WebContainer instance
2. **Run code** - Execute JavaScript/Node.js code in the browser
3. **Display output** - Show console output and results

### Code Example

```javascript
import { NodeContainer } from '@examples-ai/code-container';

// Boot the container (singleton)
const container = await NodeContainer.boot();

// Run some code
const code = `
console.log('Hello from NodeContainer!');
console.log('Node.js version:', process.version);
`;

const result = await container.run(code);
console.log(result); // Output from the code
```

## Important Notes

### Cross-Origin Isolation

WebContainer requires cross-origin isolation to work. This example configures the required headers in `vite.config.js`:

```javascript
server: {
  headers: {
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Opener-Policy': 'same-origin',
  },
}
```

### Browser Requirements

- Modern browser with SharedArrayBuffer support
- HTTPS in production (or localhost for development)
- Cross-origin isolation enabled

## Project Structure

```
vanillajs/
├── index.html          # Main HTML file
├── src/
│   └── main.js         # JavaScript entry point
├── vite.config.js      # Vite configuration
└── package.json        # Dependencies
```

## Learn More

- [NodeContainer API Documentation](../../README.md#api-reference)
- [WebContainer Documentation](https://webcontainers.io/)
- [Vite Documentation](https://vitejs.dev/)
