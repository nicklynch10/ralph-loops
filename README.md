# Ralph Loops for Kimi Code CLI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

**Autonomous AI agent loops for iterative development with Kimi Code CLI.**

Based on [Geoffrey Huntley's Ralph Wiggum technique](https://ghuntley.com/ralph/), as documented by [Clayton Farr](https://github.com/ClaytonFarr/ralph-playbook). This is a battle-tested adaptation for use with [Moonshot AI's Kimi Code CLI](https://platform.moonshot.ai/).

> **🚀 New to Ralph?** Start with [INSTALL.md](./INSTALL.md) for complete setup instructions.

---

## What is Ralph?

Ralph is a methodology for autonomous AI-driven development that uses **iterative loops** with fresh context for each iteration.

```
❌ Traditional: One long conversation → context bloat → errors accumulate
✅ Ralph: Fresh context each iteration → clean slate → errors don't compound
```

**Key principles:**
1. **Context is scarce** — One task per iteration (~176K usable tokens)
2. **Plans are disposable** — Regenerate when they drift (cheaper than fixing)
3. **Backpressure beats direction** — Tests catch errors automatically

---

## Quick Start

### 1. Install Prerequisites

```bash
# Node.js v18+ (https://nodejs.org/)
node --version

# Kimi Code CLI
pip install kimi-cli
kimi config set api_key sk-your-moonshot-api-key-here

# Git
git --version
```

### 2. Install Ralph Loops

```bash
# Clone this repo
git clone https://github.com/nicklynch10/ralph-loops.git

# For OpenClaw: Copy to skills directory
cp -r ralph-loops ~/.openclaw/skills/
```

### 3. Use in Your Project

```bash
cd my-project

# Copy templates
cp ~/.openclaw/skills/ralph-loops/templates/* ./
chmod +x loop.sh

# Initialize git (required)
git init && git add -A && git commit -m "Initial commit"

# Start using!
# Phase 1: Tell your bot "Interview me about [system]"
# Phase 2: ./loop.sh plan
# Phase 3: ./loop.sh build 20
```

---

## The Three-Phase Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│  Phase 1: REQUIREMENTS  (You + Bot)                                 │
│  Identify JTBD → Break into Topics → Create specs/*.md              │
├─────────────────────────────────────────────────────────────────────┤
│  Phase 2: PLANNING  (Bot only)                                      │
│  Study specs vs code → Generate IMPLEMENTATION_PLAN.md              │
├─────────────────────────────────────────────────────────────────────┤
│  Phase 3: BUILDING  (Bot only)                                      │
│  One task per iteration → fresh context → backpressure → commit     │
└─────────────────────────────────────────────────────────────────────┘
```

### Phase 1: Requirements (Talk to Human)

**Trigger:** Say "Interview me about [system]"

The bot will:
1. Identify the Job to Be Done (JTBD) — outcomes, not features
2. Break into Topics of Concern (one per spec file)
3. Create specs with acceptance criteria

**Result:** `specs/*.md` files

### Phase 2: Planning (Gap Analysis)

**Trigger:** Say "Start planning [system]"

The bot runs `./loop.sh plan`:
- Studies all specs
- Studies existing codebase
- Compares specs vs code (gap analysis)
- Generates prioritized task list

**Result:** `IMPLEMENTATION_PLAN.md`

### Phase 3: Building (One Task Per Iteration)

**Trigger:** Say "Start building [system]"

The bot runs `./loop.sh build 20`:
- Picks most important task from plan
- Implements with fresh context
- Runs validation (tests, lint, typecheck)
- Commits changes
- Exits → next iteration

**Result:** Working code in `src/`

---

## Trigger Phrases

| What You Say | What Happens |
|--------------|--------------|
| "Interview me about [system]" | Start Phase 1: Requirements Interview |
| "Start planning [system]" | Start Phase 2: Planning (needs specs first) |
| "Start building [system]" | Start Phase 3: Building (needs plan first) |
| "Ralph loop over [system]" | Bot asks which phase (1-4) |

---

## File Structure

```
project/
├── loop.sh                    # Main loop script
├── PROMPT_plan.md             # Planning mode instructions
├── PROMPT_build.md            # Building mode instructions  
├── AGENTS.md                  # Your project's commands (~60 lines max)
├── IMPLEMENTATION_PLAN.md     # Generated task list
└── specs/                     # Your requirements
    ├── topic-a.md
    └── topic-b.md
```

---

## Dashboard

Monitor your loops in real-time:

```bash
cd ~/.openclaw/skills/ralph-loops/dashboard
npm install
node server.mjs
```

Opens at **http://localhost:3939**

---

## Commands

```bash
# Planning mode
./loop.sh plan
./loop.sh plan 5        # Max 5 iterations

# Building mode
./loop.sh build
./loop.sh build 20      # Max 20 iterations

# Using Node runner directly
node ~/.openclaw/skills/ralph-loops/scripts/ralph-loop.mjs \
  --prompt ./PROMPT_build.md \
  --max 20 \
  --done "RALPH_DONE"
```

---

## Documentation

| File | Description |
|------|-------------|
| [INSTALL.md](./INSTALL.md) | Complete installation guide for fresh computers |
| [SETUP.md](./SETUP.md) | Quick setup verification |
| [SKILL.md](./SKILL.md) | Full skill documentation |
| [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) | Command cheat sheet |
| [OPENCLAW_USAGE.md](./OPENCLAW_USAGE.md) | OpenClaw integration guide |

---

## Example

See [examples/todo-app/](./examples/todo-app/) for a complete example:

- `specs/` - Example requirement specifications
- `IMPLEMENTATION_PLAN.md` - Example generated plan

---

## Key Concepts

### The Scope Test

> Can you describe this topic in ONE sentence WITHOUT "and"?

- ✓ "The color extraction system analyzes images to identify dominant colors"
- ✗ "The user system handles authentication, profiles, and billing" → Split into 3 topics

### The Numbered Guardrails Pattern

Use escalating numbers for priority in prompts:

```markdown
99999. Important: Capture the why in documentation.
999999. Important: Single sources of truth, no migrations.
9999999. Create git tags after successful builds.
```

### Critical Phrases

Use these specific phrases in prompts:
- "study" (not "read" or "look at")
- "don't assume not implemented"
- "using parallel subagents"
- "only 1 subagent for build/tests"
- "Ultrathink" (deep reasoning trigger)
- "capture the why"

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `kimi: command not found` | `pip install kimi-cli` |
| `401 Invalid Authentication` | `kimi config set api_key sk-...` |
| `loop.sh: Permission denied` | `chmod +x loop.sh` |
| No specs found | Run Phase 1 interview first |
| Plan feels stale | Regenerate: `./loop.sh plan` |

---

## Credits

- **Original Ralph Loops** by Johnathan & Q — [clawhub.ai/skills/ralph-loops](https://clawhub.ai/skills/ralph-loops)
- **Ralph Wiggum Technique** by Geoffrey Huntley — [ghuntley.com/ralph](https://ghuntley.com/ralph/)
- **Playbook** by Clayton Farr — [github.com/ClaytonFarr/ralph-playbook](https://github.com/ClaytonFarr/ralph-playbook)
- **Kimi Adaptation** for Moonshot AI's Kimi Code CLI

---

## License

MIT License — see [LICENSE](./LICENSE) file.
