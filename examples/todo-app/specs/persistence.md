# Data Persistence

## Overview
Save and load tasks so they persist between sessions.

## Requirements

### Storage
- [ ] Save tasks to localStorage
- [ ] Auto-save on every change
- [ ] Load tasks on app startup

### Data Format
```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Task name",
      "completed": false,
      "priority": "high|medium|low",
      "createdAt": "ISO timestamp"
    }
  ]
}
```

### Migration
- [ ] Handle schema changes gracefully
- [ ] Don't lose data on version updates

## Acceptance Criteria
- [ ] Refresh page → tasks still there
- [ ] Close and reopen browser → tasks still there
- [ ] Clear browser data → tasks gone (expected)

## Edge Cases
- [ ] localStorage full → show error, offer export
- [ ] Corrupted data → reset to empty, log error
- [ ] Private browsing → works but doesn't persist (expected)

## Dependencies
- **Requires:** None
- **Provides:** Storage service to Task Management
