import { WebContainer } from '@webcontainer/api';

// NodeContainer class
export class NodeContainer {
  private webContainer: WebContainer;
  private static instance: NodeContainer | null = null;
  private static booting: Promise<NodeContainer> | null = null;

  private constructor(webContainer: WebContainer) {
    this.webContainer = webContainer;
  }

  /**
   * Boot the NodeContainer singleton instance
   * Creates and initializes a WebContainer instance if one doesn't exist
   * @returns Promise resolving to the NodeContainer singleton instance
   */
  static async boot(): Promise<NodeContainer> {
    // Return existing instance if available
    if (NodeContainer.instance) {
      return NodeContainer.instance;
    }

    // Wait for existing boot promise
    if (NodeContainer.booting) {
      return NodeContainer.booting;
    }

    // Start new WebContainer boot
    NodeContainer.booting = (async () => {
      try {
        const webContainer = await WebContainer.boot();
        NodeContainer.instance = new NodeContainer(webContainer);
        NodeContainer.booting = null;
        return NodeContainer.instance;
      } catch (error) {
        NodeContainer.booting = null;
        throw error;
      }
    })();

    return NodeContainer.booting;
  }

  /**
   * Teardown the singleton instance
   * Use this to force recreation of WebContainer on next boot()
   */
  static teardown(): void {
    NodeContainer.instance = null;
    NodeContainer.booting = null;
  }

  async run(
    code: string,
    options: {
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
      filename?: string;
    } = {}
  ): Promise<string> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    let processedCode = code;
    let filename = options.filename || 'main.js';

    // Handle TypeScript files
    if (this.isTypeScript(filename)) {
      await this.ensureTypeScriptInstalled();
      await this.createTsConfigIfNeeded();
      processedCode = await this.compileTypeScript(code, filename);
      filename = filename.replace(/\\.tsx?$/, '.js');
    }

    // Write and execute the file
    await this.webContainer.fs.writeFile(filename, processedCode);
    const process = await this.webContainer.spawn('node', [filename]);

    let output = '';
    process.output.pipeTo(
      new WritableStream({
        write(data) {
          output += data;
        },
      })
    );

    const exitCode = await process.exit;
    if (exitCode !== 0) {
      throw new Error(
        `Node process exited with code ${exitCode}\\nOutput: ${output}`
      );
    }

    return output;
  }

  async installPackage(
    packageName: string,
    options: {
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<void> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    const process = await this.webContainer.spawn('npm', [
      'install',
      packageName,
    ]);
    const exitCode = await process.exit;
    if (exitCode !== 0) {
      throw new Error(`Failed to install package: ${packageName}`);
    }
  }

  async readFile(
    path: string,
    options: {
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<string> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    return await this.webContainer.fs.readFile(path, 'utf-8');
  }

  async writeFile(
    path: string,
    content: string | Uint8Array,
    options: {
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<void> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    await this.webContainer.fs.writeFile(path, content);
  }

  async readdir(
    path: string,
    options: {
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<string[]> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    return await this.webContainer.fs.readdir(path);
  }

  async mkdir(
    path: string,
    options: {
      recursive?: boolean;
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<void> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    if (options.recursive) {
      await this.webContainer.fs.mkdir(path, { recursive: true });
    } else {
      await this.webContainer.fs.mkdir(path);
    }
  }

  async rm(
    path: string,
    options: {
      recursive?: boolean;
      force?: boolean;
      packageJson?: Record<string, any>;
      files?: Record<string, string>;
    } = {}
  ): Promise<void> {
    // Set up environment if needed
    if (options.packageJson || options.files) {
      await this.setupNodeEnvironment(options);
    }

    await this.webContainer.fs.rm(path, {
      recursive: options.recursive,
      force: options.force,
    });
  }

  // Private helper methods
  private async setupNodeEnvironment(options: {
    packageJson?: Record<string, any>;
    files?: Record<string, string>;
  }): Promise<void> {
    const files: Record<string, any> = {};

    // Setup package.json
    if (options.packageJson) {
      files['package.json'] = {
        file: {
          contents: JSON.stringify(
            {
              name: 'container-project',
              type: 'module',
              dependencies: {},
              ...options.packageJson,
            },
            null,
            2
          ),
        },
      };
    }

    // Setup additional files
    if (options.files) {
      Object.entries(options.files).forEach(([path, content]) => {
        files[path] = {
          file: { contents: content },
        };
      });
    }

    if (Object.keys(files).length > 0) {
      await this.webContainer.mount(files);
    }
  }

  private isTypeScript(filename: string): boolean {
    return filename.endsWith('.ts') || filename.endsWith('.tsx');
  }

  private async ensureTypeScriptInstalled(): Promise<void> {
    try {
      await this.webContainer.fs.readFile('./node_modules/typescript/bin/tsc');
    } catch (_error) {
      await this.installTypeScriptDeps();
    }
  }

  private async installTypeScriptDeps(): Promise<void> {
    const installProcess = await this.webContainer.spawn(
      'npm',
      ['install', 'typescript', '@types/node'],
      { output: false }
    );
    const exitCode = await installProcess.exit;

    if (exitCode !== 0) {
      throw new Error('Failed to install TypeScript dependencies');
    }
  }

  private async createTsConfigIfNeeded(): Promise<void> {
    try {
      await this.webContainer.fs.readFile('tsconfig.json');
    } catch (_error) {
      const defaultConfig = {
        compilerOptions: {
          target: 'ES2020',
          module: 'CommonJS',
          outDir: './dist',
          rootDir: './',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true,
          moduleResolution: 'node',
        },
        include: ['*.ts'],
        exclude: ['node_modules', 'dist'],
      };

      await this.webContainer.fs.writeFile(
        'tsconfig.json',
        JSON.stringify(defaultConfig, null, 2)
      );
    }
  }

  private async compileTypeScript(
    code: string,
    filename: string
  ): Promise<string> {
    await this.webContainer.fs.writeFile(filename, code);

    const compileProcess = await this.webContainer.spawn(
      'node',
      [
        './node_modules/typescript/bin/tsc',
        filename,
        '--outDir',
        'dist',
        '--target',
        'ES2020',
        '--module',
        'CommonJS',
      ],
      { output: false }
    );

    const exitCode = await compileProcess.exit;

    if (exitCode !== 0) {
      throw new Error(`TypeScript compilation failed for ${filename}`);
    }

    const baseFileName = filename
      .split('/')
      .pop()
      ?.replace(/\\.tsx?$/, '.js');
    return await this.webContainer.fs.readFile(`dist/${baseFileName}`, 'utf-8');
  }
}
