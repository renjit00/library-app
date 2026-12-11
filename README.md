# Library Management (TypeScript / Node.js CLI)

## Run
```bash
./start.sh        # installs deps, builds, starts the CLI (needs Node.js + npm)
npm test          # builds and runs the unit tests (node:test, no extra deps)
```
Every run starts empty: all state is in memory only.

## Commands
`login [name]`, `add [book]` (admin only), `list`, `borrow [book]`, `return [book]`,
`waitlist [book]`, `status`, `logout`, plus `help` and `exit`.
Quote names with spaces: `borrow "The Great Gatsby"` (unquoted also works).

## Structure
- `src/library.ts`: domain logic (books, borrowing, wait lists, notices). No I/O.
- `src/app.ts`: session handling, command dispatch, output text.
- `src/parser.ts`: line parsing and quote handling.
- `src/index.ts`: readline loop.
- `test/`: unit tests plus a replay of the full example session.

## Decisions and assumptions
- **Waitlist hand-off:** on `return`, the book goes directly to the first person
  on the wait list (it never shows as available in between). They see a notice on
  their next `login`, as in the example. Remaining positions shift down.
- **Notices** are shown once, then cleared.
- **Admin** is the exact name `admin` (case-sensitive; `Admin` is a normal user).
  Admin has no borrowed-books summary on login.
- **Book names** are matched ignoring case and surrounding spaces; the name keeps
  the casing used when it was added. Duplicate books are rejected.
- **Login required** for everything except `login`, `help`, `exit`. Logging in
  while logged in is rejected (logout first).
- **Waitlist errors:** waitlisting an available book (suggests borrowing), a book
  you already hold, or one you are already waiting on is rejected.
- **Borrowing a book you already hold** is rejected with a clear message.
- **No borrow limit** per user, and no `remove book` (not in the requirements).
- Unexpected exceptions never crash the loop; the user sees a generic message.
