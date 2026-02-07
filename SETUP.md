# Ralph Loops — Setup Guide for Kimi Code CLI

Get your Kimi building autonomously in 5 minutes.

---

## Requirements

| Requirement | Check | Notes |
|-------------|-------|-------|
| **Node.js** v18+ | `node --version` | Required for loop runner and dashboard |
| **Kimi Code CLI** | `kimi --version` | Python package |
| **Git** | `git --version` | For commits |

### Install Kimi Code CLI

```bash
pip install kimi-cli

# Configure with your Moonshot API key
# Get your key from: https://platform.moonshot.ai/
kimi config set api_key sk-your-moonshot-api-key-here

# Verify installation
kimi --version
kimi config get api_key
```

**Important:** Use `moonshot.ai` (not `moonshot.cn`) for API keys.

---

## Installation

### 1. Copy Skill Files

Copy the skill to your Kimi skills directory:

```bash
# Clone or copy the skill
cp -r skills/ralph-loops ~/.kimi/skills/

# Or copy templates to your project
cp skills/ralph-loops/templates/* ./myproject/
```

### 2. Install Dashboard Dependencies

```bash
cd skills/ralph-loops/dashboard
npm install
```

### 3. Start the Dashboard

```bash
node skills/ralph-loops/dashboard/server.mjs
```

Opens at: **http://localhost:3939**

### 4. Verify

- [ ] Dashboard loads in browser
- [ ] "Running Loops" section visible
- [ ] "Recent Archived" section visible

---

## Quick Test

Run a simple loop to verify everything works:

```bash
# Create test prompt
cat > /tmp/ralph-test.md << 'EOF'
# Test Loop
Each iteration: 
1. Read /tmp/test-count.txt (create with "0" if missing)
2. Increment the number
3. Write it back
4. Say "Count: X"

Do NOT output RALPH_DONE.
EOF

# Run 3 iterations
node skills/ralph-loops/scripts/ralph-loop.mjs \
  --prompt /tmp/ralph-test.md \
  --max 3 \
  --name "Test Loop"
```

**Watch the dashboard** — you'll see:
1. Loop appear in "Running Loops"
2. Iteration count climb
3. Loop move to "Recent Archived" when complete

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| "kimi: command not found" | Kimi CLI not installed | `pip install kimi-cli` |
| "401 Invalid Authentication" | API key not set | `kimi config set api_key sk-...` |
| Dashboard won't start | Missing deps | `cd dashboard && npm install` |
| Dashboard shows stale data | Old process | Kill existing server, restart |

---

## Next Steps

Setup complete! Read **SKILL.md** for:
- The 4 loop phases (Interview → Plan → Build → Generic)
- When to use Ralph (vs regular chat)
- Real project examples
- Cost expectations
