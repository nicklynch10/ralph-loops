# Task Management

## Overview
Core functionality for creating, reading, updating, and deleting tasks.

## Requirements

### Create Tasks
- [ ] User can add a new task with title
- [ ] Optional: due date, priority, tags
- [ ] Task has unique ID

### Read Tasks
- [ ] List all tasks
- [ ] Filter by status (active/completed)
- [ ] Sort by priority, due date, or creation date

### Update Tasks
- [ ] Mark task as complete/incomplete
- [ ] Edit task title
- [ ] Change priority

### Delete Tasks
- [ ] Delete individual tasks
- [ ] Clear all completed tasks

## Acceptance Criteria
- [ ] Can add a task and see it in the list
- [ ] Can mark task complete and it moves to completed section
- [ ] Can delete a task and it disappears
- [ ] Filters work correctly (show only active, only completed, or all)

## Edge Cases
- [ ] Empty task title → show error
- [ ] Very long title → truncate with ellipsis
- [ ] Duplicate task names → allowed, differentiated by ID

## Dependencies
- **Requires:** UI (for rendering), Persistence (for storage)
- **Provides:** Task data to UI for display
