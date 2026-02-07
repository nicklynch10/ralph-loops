# Ralph Loops - Quick Reference

## For You (The Human)

### Installation
```bash
# Clone the skill
git clone https://github.com/nicklynch10/ralph-loops.git

# Copy to your OpenClaw skills directory
cp -r ralph-loops ~/.openclaw/skills/
```

### Usage

| What You Say | What Happens |
|--------------|--------------|
| "Interview me about [system]" | Bot asks questions, creates specs/*.md |
| "Start planning [system]" | Bot runs `./loop.sh plan` |
| "Start building [system]" | Bot runs `./loop.sh build` |
| "Ralph loop over [system]" | Bot asks which phase |

### The 3 Phases

1. **Requirements** (You + Bot) → Creates `specs/*.md`
2. **Planning** (Bot only) → Creates `IMPLEMENTATION_PLAN.md`
3. **Building** (Bot only) → Implements tasks, commits code

### Project Structure After Setup
```
myproject/
├── loop.sh                    # Run this
├── PROMPT_plan.md             # Planning instructions
├── PROMPT_build.md            # Building instructions
├── AGENTS.md                  # Your project's commands
├── IMPLEMENTATION_PLAN.md     # Generated task list
└── specs/                     # Your requirements
    ├── topic-a.md
    └── topic-b.md
```

---

## For Your OpenClaw Bot

### Minimal System Prompt Addition
```markdown
## Ralph Loops Skill

Location: ~/.openclaw/skills/ralph-loops/

When user says:
- "Interview me about X" → Use templates/requirements-interview.md
- "Start planning X" → Run: ./loop.sh plan
- "Start building X" → Run: ./loop.sh build
- "Ralph loop" → Ask which phase (1-4)

Copy templates before use: cp ~/.openclaw/skills/ralph-loops/templates/* ./
Read SKILL.md for full documentation.
```

### Phase Detection (Auto)
```javascript
// Bot checks what files exist:
if (specs/ is empty) → Phase 1: Requirements
if (specs/ exists but no IMPLEMENTATION_PLAN.md) → Phase 2: Planning  
if (IMPLEMENTATION_PLAN.md exists) → Phase 3: Building
```

### Key Principles to Remember
1. **Context is scarce** — One task per iteration
2. **Plans are disposable** — Regenerate when stale
3. **Backpressure beats direction** — Tests catch errors

### Critical Phrases to Use
- "study" (not "read")
- "don't assume not implemented"
- "using parallel subagents"
- "only 1 subagent for build/tests"
- "Ultrathink"
- "capture the why"

---

## Example Conversation Flows

### Flow 1: New Project
```
You: "Interview me about a task manager app"
Bot: [Asks questions about JTBD, topics, requirements]
Bot: [Creates specs/task-management.md, specs/sharing.md]
Bot: "Phase 1 complete. Ready to plan?"
You: "Yes"
Bot: [Runs ./loop.sh plan]
Bot: "Planning complete. IMPLEMENTATION_PLAN.md created. Ready to build?"
You: "Start building"
Bot: [Runs ./loop.sh build 20]
Bot: "Loop running. I'll check progress periodically."
```

### Flow 2: Existing Project
```
You: "Start building my API"
Bot: [Checks files] "I see specs/ but no IMPLEMENTATION_PLAN.md. 
       Need to run planning first. Run ./loop.sh plan?"
You: "Yes"
[Continues...]
```

### Flow 3: Generic Task
```
You: "Ralph loop over refactoring auth"
Bot: "Which phase?
      1️⃣ Interview  2️⃣ Planning  3️⃣ Building  4️⃣ Generic"
You: "4"
Bot: [Creates custom prompt, runs generic loop]
```

---

## Commands Cheat Sheet

```bash
# Copy templates to project
cp ~/.openclaw/skills/ralph-loops/templates/* ./myproject/
chmod +x loop.sh

# Phase 2: Planning
./loop.sh plan
./loop.sh plan 5        # Max 5 iterations

# Phase 3: Building  
./loop.sh build
./loop.sh build 20      # Max 20 iterations

# Using Node runner directly
node ~/.openclaw/skills/ralph-loops/scripts/ralph-loop.mjs \
  --prompt ./PROMPT_build.md \
  --max 20 \
  --done "RALPH_DONE"

# Start dashboard
node ~/.openclaw/skills/ralph-loops/dashboard/server.mjs
# Opens http://localhost:3939
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "kimi: command not found" | `pip install kimi-cli` |
| "401 Invalid Authentication" | `kimi config set api_key sk-...` |
| Loop not starting | Check `chmod +x loop.sh` |
| No specs found | Run Phase 1 interview first |
| Plan feels stale | Regenerate: `./loop.sh plan` |

---

## Files Your Bot Needs to Know

| File | Purpose |
|------|---------|
| `SKILL.md` | Full documentation |
| `SETUP.md` | Installation guide |
| `templates/PROMPT_plan.md` | Planning mode prompt |
| `templates/PROMPT_build.md` | Building mode prompt |
| `templates/requirements-interview.md` | Phase 1 protocol |
| `templates/AGENTS.md` | Operational guide template |
| `templates/loop.sh` | Main loop script |
| `scripts/ralph-loop.mjs` | Node.js runner |
| `dashboard/server.mjs` | Monitoring dashboard |
