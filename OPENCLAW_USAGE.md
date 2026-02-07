# Using Ralph Loops with OpenClaw

This guide shows how to use Ralph Loops with your OpenClaw bot.

---

## Quick Start for OpenClaw

### 1. Install the Skill

Add this skill to your OpenClaw bot's skills directory:

```bash
# Copy the skill to your OpenClaw skills folder
cp -r ralph-loops ~/.openclaw/skills/

# Or clone directly
git clone https://github.com/nicklynch10/ralph-loops.git ~/.openclaw/skills/ralph-loops
```

### 2. Tell Your Bot About It

Add to your bot's `AGENTS.md` or system prompt:

```markdown
## Available Skills

### Ralph Loops
Autonomous AI agent loops for iterative development.

**Location:** `~/.openclaw/skills/ralph-loops/`

**When to use:**
- Building complex features that need multiple iterations
- Implementing from a PRD or spec
- When you want the agent to work autonomously

**How to use:**
1. Phase 1: Run requirements interview → creates specs/*.md
2. Phase 2: Run `./loop.sh plan` → creates IMPLEMENTATION_PLAN.md
3. Phase 3: Run `./loop.sh build N` → implements tasks

**Trigger phrases:**
- "Interview me about [system]" → Phase 1
- "Start planning [system]" → Phase 2
- "Start building [system]" → Phase 3
- "Ralph loop over [system]" → Ask which phase
```

---

## What to Tell Your OpenClaw Bot

Here are the exact instructions you can give your bot:

### Option 1: Full System Prompt Addition

```markdown
# Ralph Loops Skill

You have access to the Ralph Loops skill for autonomous iterative development.

**Skill location:** ~/.openclaw/skills/ralph-loops/

## Core Philosophy

"Human roles shift from 'telling the agent what to do' to 'engineering conditions 
where good outcomes emerge naturally through iteration."

Three principles:
1. Context is scarce — keep each iteration lean
2. Plans are disposable — regenerate when they drift
3. Backpressure beats direction — tests catch errors automatically

## Three-Phase Workflow

Phase 1: REQUIREMENTS (Human + LLM)
- Identify Jobs to Be Done (JTBD)
- Break into Topics of Concern
- Create specs/*.md files

Phase 2: PLANNING (Gap Analysis)
- Study specs vs existing code
- Generate IMPLEMENTATION_PLAN.md
- NO implementation — planning only

Phase 3: BUILDING (One Task Per Iteration)
- Pick most important task from plan
- Implement with fresh context
- Run validation (backpressure)
- Commit, exit, next iteration

## Trigger Phrases

When I say:
- "Interview me about X" → Start Phase 1 requirements interview
- "Start planning X" → Run ./loop.sh plan (needs specs first)
- "Start building X" → Run ./loop.sh build (needs plan first)
- "Ralph loop over X" → Ask which phase

## File Structure

project/
├── loop.sh                    # Ralph loop script
├── PROMPT_plan.md             # Planning mode instructions
├── PROMPT_build.md            # Building mode instructions  
├── AGENTS.md                  # Operational guide (~60 lines max)
├── IMPLEMENTATION_PLAN.md     # Prioritized task list (generated)
└── specs/                     # Requirement specs

## Key Language Patterns

Use these specific phrases in prompts:
- "study" (not "read" or "look at")
- "don't assume not implemented" (critical!)
- "using parallel subagents" / "up to N subagents"
- "only 1 subagent for build/tests" (backpressure)
- "Ultrathink" (deep reasoning trigger)
- "capture the why"
- "keep it up to date"

## Guardrails Pattern

Use escalating numbers for priority:
99999. Important: Capture the why in documentation.
999999. Important: Single sources of truth, no migrations.
9999999. Create git tags after successful builds.

## Usage Commands

```bash
# Copy templates
cp ~/.openclaw/skills/ralph-loops/templates/* ./myproject/
chmod +x loop.sh

# Phase 2: Planning
./loop.sh plan

# Phase 3: Building (max 20 iterations)
./loop.sh build 20
```

## Dashboard

Monitor loops at http://localhost:3939:
```bash
cd ~/.openclaw/skills/ralph-loops/dashboard
node server.mjs
```
```

### Option 2: Minimal Instructions

```markdown
## Ralph Loops Skill

Location: ~/.openclaw/skills/ralph-loops/

Usage:
1. Copy templates: cp ~/.openclaw/skills/ralph-loops/templates/* ./
2. Phase 1: Interview → specs/*.md
3. Phase 2: ./loop.sh plan → IMPLEMENTATION_PLAN.md
4. Phase 3: ./loop.sh build N

Triggers: "Interview me about X", "Start planning X", "Start building X"

Read ~/.openclaw/skills/ralph-loops/SKILL.md for full details.
```

---

## Example Conversations

### Example 1: Starting Fresh

**User:** "Interview me about a task management app"

**Bot:** "Starting Phase 1: Requirements Interview for task management app.

Let's identify the Job to Be Done:
- What problem are we solving?
- Who is the user? What outcome do they need?
- How will we know it's working?"

[Conducts interview, creates specs/task-management.md, specs/sharing.md, etc.]

**Bot:** "Phase 1 complete ✅ — specs approved. Ready to run planning? This will generate IMPLEMENTATION_PLAN.md with prioritized tasks."

**User:** "Yes, start planning"

**Bot:** "Running `./loop.sh plan`..."

[Generates IMPLEMENTATION_PLAN.md]

**Bot:** "Planning complete. IMPLEMENTATION_PLAN.md generated with 12 prioritized tasks. Ready to build?"

**User:** "Start building"

**Bot:** "Running `./loop.sh build 20`... Loop is now running autonomously. I'll check progress periodically. You can also monitor at http://localhost:3939"

### Example 2: Already Have Specs

**User:** "Start building my API"

**Bot:** "Checking project state... I see specs/ directory with 3 spec files, but no IMPLEMENTATION_PLAN.md. We need to run planning first. Shall I run `./loop.sh plan`?"

**User:** "Yes"

[Continues with planning...]

### Example 3: Generic Loop

**User:** "Ralph loop over refactoring the auth module"

**Bot:** "Which type of Ralph loop are we doing?

1️⃣ Interview — I'll ask questions to build specs (Phase 1)
2️⃣ Planning — I'll iterate on an implementation plan (Phase 2)
3️⃣ Building — I'll implement from a plan, one task per iteration (Phase 3)
4️⃣ Generic — Simple iterative refinement on a single topic

Which would you like?"

**User:** "Generic"

**Bot:** "Creating a generic Ralph loop for refactoring the auth module...

Clarifying the task:
- What exactly should be refactored?
- What signals 'done'?

[Creates prompt file, runs loop]"

---

## For OpenClaw Skill Registry

If you want to register this skill with OpenClaw, create this file:

### `skill.json`

```json
{
  "name": "ralph-loops",
  "version": "1.0.0",
  "description": "Autonomous AI agent loops for iterative development with Kimi Code CLI",
  "author": "@nicklynch10",
  "license": "MIT",
  "entry": "SKILL.md",
  "templates": [
    "templates/PROMPT_plan.md",
    "templates/PROMPT_build.md",
    "templates/AGENTS.md",
    "templates/loop.sh",
    "templates/requirements-interview.md"
  ],
  "scripts": [
    "scripts/ralph-loop.mjs"
  ],
  "dashboard": "dashboard/server.mjs",
  "triggers": [
    "Interview me about",
    "Start planning",
    "Start building",
    "Ralph loop"
  ],
  "requirements": [
    "Node.js v18+",
    "Kimi Code CLI",
    "Git"
  ]
}
```

---

## Integration with OpenClaw's System

If OpenClaw uses a specific skill format, here's the adapted version:

### OpenClaw Skill Format

```yaml
# skill.yaml
name: ralph-loops
description: |
  Autonomous AI agent loops for iterative development.
  Based on Geoffrey Huntley's Ralph Wiggum technique.

version: 1.0.0
author: "@nicklynch10"
license: MIT

entrypoint: SKILL.md

triggers:
  - pattern: "Interview me about (.+)"
    action: start_phase_1
    description: "Start requirements interview"
  
  - pattern: "Start planning (.+)"
    action: start_phase_2
    description: "Run planning loop"
  
  - pattern: "Start building (.+)"
    action: start_phase_3
    description: "Run build loop"
  
  - pattern: "Ralph loop"
    action: clarify_phase
    description: "Ask which phase to run"

templates:
  - source: templates/PROMPT_plan.md
    dest: PROMPT_plan.md
  - source: templates/PROMPT_build.md
    dest: PROMPT_build.md
  - source: templates/AGENTS.md
    dest: AGENTS.md
  - source: templates/loop.sh
    dest: loop.sh
  - source: templates/requirements-interview.md
    dest: requirements-interview.md

commands:
  - name: plan
    script: ./loop.sh plan
    description: "Run planning mode"
  
  - name: build
    script: ./loop.sh build
    description: "Run build mode"
  
  - name: dashboard
    script: node dashboard/server.mjs
    description: "Start monitoring dashboard"
```

---

## Testing the Integration

Test your OpenClaw bot with these prompts:

1. **"What skills do you have?"** 
   - Bot should mention Ralph Loops

2. **"Interview me about a todo app"**
   - Bot should start Phase 1 protocol

3. **"Start planning my project"**
   - Bot should check for specs, then run `./loop.sh plan`

4. **"Ralph loop over refactoring"**
   - Bot should ask which phase

5. **"How do I use Ralph loops?"**
   - Bot should explain the three phases
