# Installation Guide

Complete installation instructions for a fresh computer.

## Prerequisites

### 1. Install Node.js v18+

**Windows:**
```powershell
# Using winget
winget install OpenJS.NodeJS

# Or download from https://nodejs.org/
```

**Mac:**
```bash
# Using Homebrew
brew install node

# Or download from https://nodejs.org/
```

**Linux:**
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Or use nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

Verify:
```bash
node --version  # Should show v18.x.x or higher
npm --version
```

### 2. Install Kimi Code CLI

```bash
pip install kimi-cli
```

**Windows (if pip not found):**
```powershell
# Python usually comes with pip
python -m pip install kimi-cli

# Or install Python first:
winget install Python.Python.3.11
```

Verify:
```bash
kimi --version
```

### 3. Configure Kimi API Key

Get your API key from: https://platform.moonshot.ai/

```bash
kimi config set api_key sk-your-moonshot-api-key-here
```

Verify:
```bash
kimi config get api_key
```

### 4. Install Git

**Windows:**
```powershell
winget install Git.Git
```

**Mac:**
```bash
brew install git
```

**Linux:**
```bash
sudo apt-get install git
```

Verify:
```bash
git --version
```

---

## Install Ralph Loops Skill

### Option 1: Clone from GitHub

```bash
# Clone to your preferred location
git clone https://github.com/nicklynch10/ralph-loops.git

# For OpenClaw: Copy to skills directory
cp -r ralph-loops ~/.openclaw/skills/
# Or on Windows: Copy-Item -Recurse ralph-loops $env:USERPROFILE\.openclaw\skills\
```

### Option 2: Download ZIP

1. Download ZIP from GitHub
2. Extract to `~/.openclaw/skills/ralph-loops/`

---

## Verify Installation

```bash
# Check all components
node --version
kimi --version
git --version

# Test Kimi CLI
echo "Hello" | kimi --print --final-message-only

# Test Ralph loop (dry run)
cd ralph-loops/dashboard
npm install
node server.mjs
# Should show: "Ralph Dashboard running at http://localhost:3939"
# Press Ctrl+C to stop
```

---

## First Use in a Project

```bash
# 1. Go to your project
cd my-project

# 2. Copy Ralph templates
cp -r ~/.openclaw/skills/ralph-loops/templates/* ./
# Windows: Copy-Item -Recurse $env:USERPROFILE\.openclaw\skills\ralph-loops\templates\* .\

# 3. Make loop.sh executable (Mac/Linux)
chmod +x loop.sh

# 4. Initialize git (required)
git init
git add -A
git commit -m "Initial commit"

# 5. Start using Ralph!
# Phase 1: Tell your bot "Interview me about [system]"
# Phase 2: ./loop.sh plan
# Phase 3: ./loop.sh build 20
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `node: command not found` | Reinstall Node.js, restart terminal |
| `kimi: command not found` | Run `pip install kimi-cli` |
| `401 Invalid Authentication` | Run `kimi config set api_key sk-...` |
| `loop.sh: Permission denied` | Run `chmod +x loop.sh` |
| `No specs found` | Run Phase 1 interview first |
| Dashboard won't start | Run `npm install` in dashboard folder |

---

## Windows-Specific Notes

### PowerShell Execution Policy

If you get execution policy errors:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Path Issues

If commands aren't found after installation, restart your terminal or run:
```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

### Using WSL (Recommended)

For best compatibility, use Windows Subsystem for Linux:
```powershell
wsl --install
# Then follow Linux instructions inside WSL
```

---

## Next Steps

1. Read [SKILL.md](./SKILL.md) for full documentation
2. Read [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) for commands
3. Start your first Ralph loop!
