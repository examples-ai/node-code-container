# Code Container

Browser-based code execution environment for Node.js with TypeScript support and React bindings.

**Features:**
- 🌐 **Browser-based**: Run Node.js code directly in the browser
- 🏗️ **WebContainer Integration**: Full Node.js runtime powered by StackBlitz WebContainer
- 🔒 **Isolated**: Secure isolated execution environment
- 📦 **Package Support**: Install and use npm packages
- 📁 **File System**: Virtual file system operations
- 🔄 **Singleton Pattern**: Efficient resource sharing across instances
- 🎯 **TypeScript**: Full TypeScript support with type definitions
- ⚛️ **React Integration**: Hooks and providers for React applications
- 🛡️ **Error Handling**: Comprehensive error handling and retry mechanisms

## Installation

```bash
npm install code-container
# or
yarn add code-container
# or
pnpm add code-container
```

## Quick Start

### Core API

```typescript
import { NodeContainer, bootWebContainer } from 'code-container';

// Node.js container
const nodeContainer = await bootWebContainer();
const result = await nodeContainer.run('console.log("Hello World!"); return 42;');
```

### React Hooks

Code Container provides React hooks for easy integration with React applications.

#### Basic Setup

```typescript
import { NodeContainerProvider } from 'code-container';

function App() {
  return (
    <NodeContainerProvider>
      <YourComponents />
    </NodeContainerProvider>
  );
}
```

#### useNodeContainer Hook

```typescript
import { useNodeContainer } from 'code-container';

function NodeCodeRunner() {
  const { webContainer, isLoading, error } = useNodeContainer();

  const executeCode = async () => {
    if (!webContainer) return;

    const result = await webContainer.run(`
      console.log('Hello from Node.js!');
      return 'Node.js execution complete';
    `);

    console.log(result);
  };

  if (error) return <div>Error: {error.message}</div>;
  if (isLoading) return <div>Loading Node.js environment...</div>;
  if (!webContainer) return <div>Initializing...</div>;

  return (
    <button onClick={executeCode}>
      Execute Node.js Code
    </button>
  );
}
```

#### Hook Return Values

**useNodeContainer()** returns:
- `webContainer: NodeContainer | null` - Container instance when ready
- `isLoading: boolean` - True while initializing
- `error: Error | null` - Any initialization errors

#### Using Context Providers

The providers must wrap your components to make containers available through context:

```typescript
import React from 'react';
import { NodeContainerProvider, useNodeContainer } from 'code-container';

// Step 1: Wrap your app with provider
function App() {
  return (
    <NodeContainerProvider>
      <CodeExecutor />
    </NodeContainerProvider>
  );
}

// Step 2: Use hooks inside provider-wrapped components

function CodeExecutor() {
  const { webContainer, isLoading, error } = useNodeContainer();

  const executeCode = async () => {
    if (!webContainer) return;

    const result = await webContainer.run(`
      const fs = require('fs');
      fs.writeFileSync('/tmp/test.txt', 'Hello from Node.js!');
      const content = fs.readFileSync('/tmp/test.txt', 'utf8');
      console.log('File content:', content);
      return content;
    `);

    console.log('Node.js result:', result);
  };

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  if (isLoading) {
    return <div>Loading environment...</div>;
  }

  return (
    <div>
      <h3>Code Execution Environment</h3>
      <div>
        <h4>Node.js Environment</h4>
        <p>Status: {webContainer ? '✅ Ready' : '⏳ Initializing'}</p>
        <button
          onClick={executeCode}
          disabled={!webContainer}
        >
          Run Node.js Code
        </button>
      </div>
    </div>
  );
}
```

#### Provider Configuration

**NodeContainerProvider** - No configuration needed, automatically initializes WebContainer.

## API Reference

### Core Functions

#### `bootWebContainer(): Promise<NodeContainer>`
Initializes a Node.js container with WebContainer runtime.

#### `resetNodeRuntime(): void`
Resets the Node.js runtime singleton.

### Container Classes

#### `NodeContainer`
- `run(code: string, options?: RunOptions): Promise<string>` - Execute Node.js code
- File system operations: `readFile()`, `writeFile()`, etc.
- Package management: Install npm packages

### React Hooks

#### `useNodeContainer(): NodeContainerHookResult`
Returns:
- `webContainer: NodeContainer | null` - The Node.js container instance
- `isLoading: boolean` - Loading state
- `error: Error | null` - Error state

### React Providers

#### `NodeContainerProvider`
Provides Node.js container context to child components. Automatically handles WebContainer initialization.

## Features

### Automatic Initialization
Containers are initialized automatically when providers mount, with singleton pattern ensuring efficient resource usage.

### Error Handling
Comprehensive error handling with proper error states exposed through hooks.

### TypeScript Support
Full TypeScript definitions with proper typing for all APIs and hooks.

## Development

### Setup
```bash
pnpm install
```

### Build
```bash
pnpm build
```

### Test
```bash
pnpm test
```

### Run Example
```bash
cd examples/react-demo
pnpm dev
```

## Browser Requirements

- **Node.js Container**: Requires modern browsers with SharedArrayBuffer support
- **HTTPS**: Required for WebContainer in production environments

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request