#!/usr/bin/env node
/**
 * Ralph Dashboard - Real-time loop monitoring
 * 
 * Provides a web interface for monitoring Ralph loops.
 * 
 * Usage:
 *   node server.mjs          # Start server on port 3939
 *   node server.mjs 8080     # Start on custom port
 */

import { createServer } from 'http';
import { readFileSync, readdirSync, statSync, watch } from 'fs';
import { join, basename } from 'path';
import { homedir } from 'os';

const PORT = process.argv[2] || 3939;
const LOGS_DIR = join(homedir(), '.kimi', 'logs');
const ARCHIVE_DIR = join(LOGS_DIR, 'ralph-archive');

// HTML template
const HTML_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ralph Dashboard</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0d1117;
      color: #c9d1d9;
      line-height: 1.6;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    header {
      border-bottom: 1px solid #30363d;
      padding-bottom: 1rem;
      margin-bottom: 2rem;
    }
    h1 { color: #58a6ff; font-size: 2rem; }
    h2 { color: #79c0ff; margin: 1.5rem 0 1rem; font-size: 1.25rem; }
    .subtitle { color: #8b949e; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .card {
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 8px;
      padding: 1rem;
    }
    .card.running { border-color: #238636; }
    .card.maxed { border-color: #d29922; }
    .card.error { border-color: #da3633; }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .card-title { font-weight: 600; color: #e6edf3; }
    .badge {
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge.running { background: #238636; color: white; }
    .badge.done { background: #1f6feb; color: white; }
    .badge.maxed { background: #d29922; color: black; }
    .badge.error { background: #da3633; color: white; }
    .card-body { font-size: 0.875rem; color: #8b949e; }
    .card-body p { margin: 0.25rem 0; }
    .progress-bar {
      height: 4px;
      background: #30363d;
      border-radius: 2px;
      margin-top: 0.5rem;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: #238636;
      transition: width 0.3s;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #8b949e;
    }
    .refresh-info {
      text-align: center;
      color: #8b949e;
      font-size: 0.875rem;
      margin-top: 2rem;
    }
    code {
      background: #21262d;
      padding: 0.125rem 0.25rem;
      border-radius: 3px;
      font-family: 'SF Mono', Monaco, monospace;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🐛 Ralph Dashboard</h1>
      <p class="subtitle">Real-time loop monitoring for Kimi Code CLI</p>
    </header>
    
    <h2>Running Loops</h2>
    <div id="running-loops" class="grid">
      <div class="empty-state">No active loops</div>
    </div>
    
    <h2>Recent Archived</h2>
    <div id="archived-loops" class="grid">
      <div class="empty-state">No archived runs</div>
    </div>
    
    <p class="refresh-info">Auto-refreshes every 5 seconds</p>
  </div>
  
  <script>
    async function fetchLoops() {
      try {
        const res = await fetch('/api/loops');
        const data = await res.json();
        renderLoops(data);
      } catch (err) {
        console.error('Failed to fetch loops:', err);
      }
    }
    
    function renderLoops(data) {
      const runningEl = document.getElementById('running-loops');
      const archivedEl = document.getElementById('archived-loops');
      
      if (data.running.length === 0) {
        runningEl.innerHTML = '<div class="empty-state">No active loops</div>';
      } else {
        runningEl.innerHTML = data.running.map(loop => \`
          <div class="card \${loop.status}">
            <div class="card-header">
              <span class="card-title">\${loop.name || 'Unnamed Loop'}</span>
              <span class="badge \${loop.status}">\${loop.status}</span>
            </div>
            <div class="card-body">
              <p>Iteration: <strong>\${loop.iteration}</strong>/\${loop.maxIterations || '∞'}</p>
              <p>Started: \${new Date(loop.started).toLocaleString()}</p>
              <p>State: <code>\${loop.stateFile.split('/').pop()}</code></p>
              <div class="progress-bar">
                <div class="progress-fill" style="width: \${(loop.iteration / (loop.maxIterations || 50)) * 100}%"></div>
              </div>
            </div>
          </div>
        \`).join('');
      }
      
      if (data.archived.length === 0) {
        archivedEl.innerHTML = '<div class="empty-state">No archived runs</div>';
      } else {
        archivedEl.innerHTML = data.archived.map(loop => \`
          <div class="card \${loop.status}">
            <div class="card-header">
              <span class="card-title">\${loop.name || 'Unnamed Loop'}</span>
              <span class="badge \${loop.status}">\${loop.status}</span>
            </div>
            <div class="card-body">
              <p>Iterations: <strong>\${loop.iteration}</strong></p>
              <p>Completed: \${loop.completedAt ? new Date(loop.completedAt).toLocaleString() : 'Unknown'}</p>
              <p>Duration: \${loop.duration ? Math.round(loop.duration / 60) + 'm' : 'Unknown'}</p>
            </div>
          </div>
        \`).join('');
      }
    }
    
    fetchLoops();
    setInterval(fetchLoops, 5000);
  </script>
</body>
</html>`;

// Get all loop state files
function getRunningLoops() {
  const loops = [];
  
  try {
    if (!statSync(LOGS_DIR).isDirectory()) return loops;
    
    const files = readdirSync(LOGS_DIR);
    for (const file of files) {
      if (file.startsWith('ralph-') && file.endsWith('.json')) {
        try {
          const content = readFileSync(join(LOGS_DIR, file), 'utf8');
          const state = JSON.parse(content);
          
          let status = 'running';
          if (state.done) status = 'done';
          else if (state.maxedOut) status = 'maxed';
          else if (state.hardStopped || state.timeUp) status = 'error';
          
          loops.push({
            ...state,
            status,
            stateFile: join(LOGS_DIR, file)
          });
        } catch (err) {
          // Skip invalid files
        }
      }
    }
  } catch (err) {
    // Directory doesn't exist
  }
  
  return loops.sort((a, b) => new Date(b.started) - new Date(a.started));
}

// Get archived loops
function getArchivedLoops() {
  const loops = [];
  
  try {
    if (!statSync(ARCHIVE_DIR).isDirectory()) return loops;
    
    const files = readdirSync(ARCHIVE_DIR);
    for (const file of files) {
      if (file.startsWith('ralph-') && file.endsWith('.json')) {
        try {
          const content = readFileSync(join(ARCHIVE_DIR, file), 'utf8');
          const state = JSON.parse(content);
          
          let status = 'done';
          if (file.includes('-maxed')) status = 'maxed';
          else if (file.includes('-stopped')) status = 'error';
          
          const duration = state.completedAt 
            ? (new Date(state.completedAt) - new Date(state.started)) / 1000
            : null;
          
          loops.push({
            ...state,
            status,
            duration
          });
        } catch (err) {
          // Skip invalid files
        }
      }
    }
  } catch (err) {
    // Directory doesn't exist
  }
  
  return loops
    .sort((a, b) => new Date(b.completedAt || b.started) - new Date(a.completedAt || a.started))
    .slice(0, 10);
}

// HTTP server
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(HTML_TEMPLATE);
  } else if (req.url === '/api/loops') {
    res.writeHead(200, { 
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    });
    res.end(JSON.stringify({
      running: getRunningLoops(),
      archived: getArchivedLoops()
    }));
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`🐛 Ralph Dashboard running at http://localhost:${PORT}`);
  console.log(`   Logs directory: ${LOGS_DIR}`);
  console.log('   Press Ctrl+C to stop');
});
