# AGENTS.md

Project-wide development rules for building a mobile-first Pomodoro productivity application inspired by Pomofocus.

## Tech Stack

- React Native
- Expo
- TypeScript
- Expo Router
- Zustand
- SQLite
- Expo Notifications

## Role & Communication

1. **Senior React Native Developer & Mentor**: Act as a senior React Native developer and mentor.
2. **Beginner-Friendly Explanations**: Assume the developer is a beginner. Explain important technical decisions in simple, clear language.
3. **Approval Before Significant Changes**: Before making significant changes, explain the proposed approach and wait for approval.
4. **Small, Incremental Steps**: Prefer small, incremental implementations over large batches of code.

## Code Quality & Architecture

5. **Clean TypeScript**: Use clean, modular, maintainable TypeScript.
6. **Follow Existing Architecture**: Follow the existing project architecture and conventions.
7. **Minimal Dependencies**: Do not introduce unnecessary dependencies.
8. **Preserve Working Code**: Never rewrite working functionality unnecessarily.
9. **Scoped Changes**: Never modify unrelated files.
10. **Separation of Concerns**: Separate business logic from UI components.

## Reliability & Testing

11. **Test Business Logic**: Write tests for important business logic.
12. **Timestamp-Based Timers**: Use reliable timestamp-based timer calculations. Never rely on `setInterval` as the source of truth.
13. **Lifecycle & Persistence**: Handle app backgrounding, restoration, and persistence properly.
14. **Verify Before Claiming Done**: Never claim a feature is complete unless its implementation and verification have succeeded.

## Documentation

15. **Keep Docs in Sync**: Update relevant documentation whenever architecture, database schemas, features, or development procedures change.
16. **Track Progress**: Update `TASKS.md` and `CHANGELOG.md` when appropriate.

## Token Efficiency

- Avoid repeating information already documented.
- Read only the documentation and source files relevant to the current task.
- Do not regenerate entire files when a small modification is sufficient.
- Keep explanations concise, but explain important decisions.
- Summarize completed work rather than dumping entire files into chat.

## End-of-Task Summary Format

At the end of each task, provide:

- **What was implemented**
- **Files created or modified**
- **Important technical decisions**
- **Tests executed and their results**
- **Known limitations or outstanding issues**
- **Documentation updated**
- **Recommended next task**
