import { NodeContainer } from '@examples-ai/code-container';

// Get DOM elements
const codeEditor = document.getElementById('code-editor');
const runBtn = document.getElementById('run-btn');
const consoleOutput = document.getElementById('console-output');
const clearBtn = document.getElementById('clear-btn');

// Container instance
let container = null;
let logIdCounter = 0;
const logs = [];

// Strip ANSI escape codes
function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

// Add log entry
function addLog(message, type = 'log') {
  const log = {
    id: logIdCounter++,
    type,
    message: stripAnsi(message),
    timestamp: new Date(),
  };
  logs.push(log);
  renderConsole();
}

// Render console output
function renderConsole() {
  if (logs.length === 0) {
    consoleOutput.className = 'empty';
    consoleOutput.textContent =
      'Console is empty. Run some code to see output here.';
    return;
  }

  consoleOutput.className = '';
  consoleOutput.innerHTML = logs
    .map(
      (log) => `
    <div class="log-entry ${log.type}">
      <span class="log-timestamp">${log.timestamp.toLocaleTimeString()}</span>
      <span class="log-type">[${log.type}]</span>
      <span class="log-message">${escapeHtml(log.message)}</span>
    </div>
  `
    )
    .join('');

  // Auto-scroll to bottom
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Clear console
function clearConsole() {
  logs.length = 0;
  renderConsole();
}

// Initialize NodeContainer
async function init() {
  try {
    addLog('Initializing NodeContainer...', 'info');

    // Boot the container (singleton)
    container = await NodeContainer.boot();

    addLog('NodeContainer is ready', 'info');
    runBtn.disabled = false;
  } catch (error) {
    addLog(`Failed to initialize: ${error.message}`, 'error');
    console.error('Failed to initialize NodeContainer:', error);
  }
}

// Run code
async function runCode() {
  if (!container) {
    addLog('Node container is not ready. Please wait...', 'error');
    return;
  }

  const code = codeEditor.value.trim();
  if (!code) {
    addLog('Please enter some code to run', 'error');
    return;
  }

  try {
    runBtn.disabled = true;
    addLog('Running JavaScript code...', 'info');

    // Run the code
    const result = await container.run(code);

    if (result) {
      result.split('\n').forEach((line) => {
        if (line.trim()) {
          addLog(line, 'log');
        }
      });
    }

    addLog('Execution completed', 'info');
  } catch (error) {
    addLog(`Execution failed: ${error.message}`, 'error');
  } finally {
    runBtn.disabled = false;
  }
}

// Event listeners
runBtn.addEventListener('click', runCode);
clearBtn.addEventListener('click', clearConsole);

// Initialize on page load
init();
