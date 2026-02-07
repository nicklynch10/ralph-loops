#!/usr/bin/env node
/**
 * Ralph Loop Runner for Kimi Code CLI
 * 
 * Continuously runs an AI agent on a task until completion.
 * Named after the Ralph Wiggum technique by Geoffrey Huntley.
 * 
 * Uses `kimi --print` CLI to run non-interactive sessions.
 * Each iteration is a fresh context that builds on saved file state.
 * 
 * Usage:
 *   node ralph-loop.mjs --prompt "path/to/PROMPT.md" --done "DONE" --max 50
 *   node ralph-loop.mjs --prompt "Build feature X" --done "COMPLETE" --max 30
 * 
 * Options:
 *   --prompt, -p    Path to prompt file OR inline prompt text
 *   --done, -d      Completion signal to look for (default: "RALPH_DONE")
 *   --max, -m       Maximum iterations (default: 50, safety limit)
 *   --delay         Seconds between iterations (default: 5)
 *   --state         Path to state file (default: auto-generated)
 *   --name          Human-readable name for the loop
 *   --timeout       Timeout per iteration in seconds (default: 300)
 *   --quiet, -q     Less output
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync, copyFileSync } from 'fs';
import { join, dirname, basename } from 'path';
import { spawn } from 'child_process';
import { randomUUID } from 'crypto';
import { homedir } from 'os';

// Parse args
const args = process.argv.slice(2);
function getArg(names, defaultVal) {
  for (let i = 0; i < args.length; i++) {
    if (names.includes(args[i]) && args[i + 1]) {
      return args[i + 1];
    }
  }
  return defaultVal;
}
function hasFlag(names) {
  return args.some(a => names.includes(a));
}

const promptArg = getArg(['--prompt', '-p'], null);
const doneSignal = getArg(['--done', '-d'], 'RALPH_DONE');
const maxIterations = parseInt(getArg(['--max', '-m'], '50'));
const delaySeconds = parseInt(getArg(['--delay'], '5'));
const loopName = getArg(['--name', '-n'], null);
const timeoutSecs = parseInt(getArg(['--timeout'], '300'));
const quiet = hasFlag(['--quiet', '-q']);
const fresh = hasFlag(['--fresh', '-f']);
const timeLimit = getArg(['--time', '-t'], null);
const hardStopTimestamp = getArg(['--hard-stop'], null);

// Generate unique state file if not specified
function generateStateFilename() {
  const now = new Date();
  const ts = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const hash = randomUUID().slice(0, 4);
  return join(homedir(), '.kimi', 'logs', `ralph-${ts}-${hash}.json`);
}

const stateFileArg = getArg(['--state'], null);
const stateFile = stateFileArg || generateStateFilename();

// Archive directory for completed runs
const archiveDir = join(homedir(), '.kimi', 'logs', 'ralph-archive');

if (!promptArg) {
  console.error('Usage: ralph-loop.mjs --prompt "task or path" [--done SIGNAL] [--max N] [--time LIMIT]');
  console.error('');
  console.error('Options:');
  console.error('  --prompt, -p    Path to prompt file OR inline prompt text');
  console.error('  --done, -d      Completion signal (default: RALPH_DONE)');
  console.error('  --max, -m       Max iterations (default: 50)');
  console.error('  --delay         Seconds between iterations (default: 5)');
  console.error('  --time, -t      Time limit: duration (1h, 30m) or end time (23:59)');
  console.error('  --name          Human-readable name for the loop');
  console.error('  --timeout       Seconds per iteration (default: 300)');
  console.error('  --state         State file path (default: auto-generated)');
  console.error('  --fresh, -f     Force fresh start, ignore existing state');
  console.error('  --quiet, -q     Less output');
  console.error('');
  console.error('Completed runs are archived to: ~/.kimi/logs/ralph-archive/');
  process.exit(1);
}

// Parse time limit
function getEndTime(limit) {
  if (!limit) return null;
  
  // Check if it's a clock time (HH:MM)
  if (/^\d{1,2}:\d{2}$/.test(limit)) {
    const [hours, mins] = limit.split(':').map(Number);
    const end = new Date();
    end.setHours(hours, mins, 0, 0);
    if (end < new Date()) end.setDate(end.getDate() + 1);
    return end;
  }
  
  // Parse duration (1h, 30m, 1h30m)
  const now = Date.now();
  let ms = 0;
  const hours = limit.match(/(\d+)h/);
  const mins = limit.match(/(\d+)m/);
  if (hours) ms += parseInt(hours[1]) * 60 * 60 * 1000;
  if (mins) ms += parseInt(mins[1]) * 60 * 1000;
  return ms > 0 ? new Date(now + ms) : null;
}

const endTime = getEndTime(timeLimit);

// Get the prompt text
function getPrompt() {
  if (existsSync(promptArg)) {
    return readFileSync(promptArg, 'utf8');
  }
  return promptArg;
}

// Load/save state
function loadState() {
  if (fresh && existsSync(stateFile)) {
    log('🧹 Fresh start requested, clearing existing state');
    unlinkSync(stateFile);
    const doneFile = stateFile.replace('.json', '-done.txt');
    if (existsSync(doneFile)) unlinkSync(doneFile);
  }
  
  if (existsSync(stateFile)) {
    try {
      const loaded = JSON.parse(readFileSync(stateFile, 'utf8'));
      log(`📂 Resuming from existing state (iteration ${loaded.iteration})`);
      return loaded;
    } catch {}
  }
  return { 
    iteration: 0, 
    started: new Date().toISOString(), 
    done: false, 
    history: [],
    name: loopName,
    stateFile
  };
}

function saveState(state) {
  const dir = dirname(stateFile);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(stateFile, JSON.stringify(state, null, 2));
}

// Check if done signal was written
function checkDone() {
  const doneFile = stateFile.replace('.json', '-done.txt');
  if (existsSync(doneFile)) {
    const content = readFileSync(doneFile, 'utf8');
    if (content.includes(doneSignal)) {
      return true;
    }
  }
  return false;
}

// Clear the done file
function clearDone() {
  const doneFile = stateFile.replace('.json', '-done.txt');
  writeFileSync(doneFile, '');
}

// Archive completed state file
function archiveState(state) {
  try {
    if (!existsSync(archiveDir)) {
      mkdirSync(archiveDir, { recursive: true });
    }
    
    const status = state.done ? 'done' : (state.maxedOut ? 'maxed' : 'stopped');
    const archiveName = basename(stateFile).replace('.json', `-${status}.json`);
    const archivePath = join(archiveDir, archiveName);
    
    copyFileSync(stateFile, archivePath);
    
    const doneFile = stateFile.replace('.json', '-done.txt');
    if (existsSync(doneFile)) {
      copyFileSync(doneFile, archivePath.replace('.json', '-done.txt'));
    }
    
    log(`📦 Archived to: ${archivePath}`);
    
    if (existsSync(stateFile)) unlinkSync(stateFile);
    if (existsSync(doneFile)) unlinkSync(doneFile);
    
    return archivePath;
  } catch (err) {
    console.error('⚠️ Failed to archive state:', err.message);
    return null;
  }
}

// Run agent iteration via Kimi CLI
async function runIteration(prompt, iteration, state) {
  const doneFile = stateFile.replace('.json', '-done.txt');
  
  const fullPrompt = `[Ralph Loop - Iteration ${iteration}/${maxIterations}]

${prompt}

---
RALPH INSTRUCTIONS:
1. Continue working on the task above
2. Save progress to files (state persists between iterations)
3. When COMPLETELY done, write "${doneSignal}" to ${doneFile}:
   echo "${doneSignal}" > "${doneFile}"
4. If not done, describe what you did and what's left
5. Be concise - no apologies, just execute`;

  return new Promise((resolve) => {
    // Use kimi --print for non-interactive operation
    const cliArgs = [
      '--print',
      '--final-message-only'
    ];
    
    cliArgs.push(fullPrompt);
    
    const child = spawn('kimi', cliArgs, {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: (timeoutSecs + 30) * 1000
    });
    
    let output = '';
    let error = '';
    
    child.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      error += data.toString();
    });
    
    child.on('close', (code) => {
      if (!quiet && output) {
        console.log('\n📝 Agent response:');
        console.log(output.slice(0, 500) + (output.length > 500 ? '...' : ''));
      }
      
      resolve({
        success: code === 0,
        code,
        output,
        error
      });
    });
    
    child.on('error', (err) => {
      resolve({
        success: false,
        error: err.message
      });
    });
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function log(...args) {
  if (!quiet) console.log(...args);
}

// Main loop
async function main() {
  const prompt = getPrompt();
  let state = loadState();
  
  console.log('🔁 Ralph Loop Started (Kimi Code CLI)');
  console.log(`   Prompt: ${promptArg.slice(0, 60)}${promptArg.length > 60 ? '...' : ''}`);
  console.log(`   Done signal: ${doneSignal}`);
  console.log(`   Max iterations: ${maxIterations}`);
  console.log(`   Engine: Kimi Code CLI`);
  if (state.name) console.log(`   Name: ${state.name}`);
  if (endTime) console.log(`   Time limit: until ${endTime.toLocaleTimeString()}`);
  if (hardStopTimestamp) console.log(`   Hard stop: ${new Date(parseInt(hardStopTimestamp) * 1000).toLocaleTimeString()}`);
  console.log(`   State file: ${stateFile}`);
  console.log('');
  
  clearDone();
  saveState(state);
  
  while (state.iteration < maxIterations) {
    // Hard stop check
    if (hardStopTimestamp && Date.now() >= parseInt(hardStopTimestamp) * 1000) {
      console.log('\n⛔ HARD STOP TIME - exiting immediately');
      state.hardStopped = true;
      saveState(state);
      break;
    }
    
    // Time limit check
    if (endTime && new Date() >= endTime) {
      console.log(`\n⏰ Time limit reached (${endTime.toLocaleTimeString()})`);
      state.timeUp = true;
      saveState(state);
      break;
    }
    
    const iterStart = Date.now();
    const currentIter = state.iteration + 1;
    
    state.currentIterationStarted = new Date().toISOString();
    state.runningIteration = currentIter;
    saveState(state);
    
    const timeLeft = endTime ? ` | ${Math.round((endTime - Date.now()) / 60000)}m left` : '';
    log(`\n━━━ Iteration ${currentIter}/${maxIterations}${timeLeft} ━━━`);
    
    log('🤖 Running agent...');
    const result = await runIteration(prompt, currentIter, state);
    
    if (!result.success) {
      console.error('❌ Iteration failed:', result.error || `exit code ${result.code}`);
      state.history.push({ 
        iteration: currentIter, 
        error: result.error || `exit ${result.code}`,
        timestamp: new Date().toISOString()
      });
      saveState(state);
      
      await sleep(Math.min(delaySeconds * 2, 30) * 1000);
      continue;
    }
    
    await sleep(1000);
    
    if (checkDone()) {
      state.iteration = currentIter;
      state.done = true;
      state.completedAt = new Date().toISOString();
      delete state.runningIteration;
      saveState(state);
      
      console.log(`\n✅ RALPH COMPLETE after ${state.iteration} iterations!`);
      const totalTime = Math.round((Date.now() - new Date(state.started).getTime()) / 1000);
      console.log(`   Total time: ${Math.floor(totalTime / 60)}m ${totalTime % 60}s`);
      
      archiveState(state);
      return;
    }
    
    state.iteration = currentIter;
    delete state.runningIteration;
    
    const durationMs = Date.now() - iterStart;
    state.history.push({
      iteration: currentIter,
      timestamp: new Date().toISOString(),
      durationMs
    });
    saveState(state);
    
    log(`   Iteration took ${Math.round(durationMs / 1000)}s`);
    
    if (currentIter < maxIterations) {
      log(`   Waiting ${delaySeconds}s before next iteration...`);
      await sleep(delaySeconds * 1000);
    }
  }
  
  if (!state.done && !state.timeUp) {
    console.log(`\n⚠️ Max iterations (${maxIterations}) reached without completion`);
    state.maxedOut = true;
    saveState(state);
  }
  
  archiveState(state);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
