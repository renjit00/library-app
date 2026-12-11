import { LibraryError } from './errors';

interface Book {
  name: string;
  borrower: string | null;
  waitlist: string[];
}

export interface BookView {
  name: string;
  available: boolean;
}

export interface UserStatus {
  borrowed: string[];
  waitlists: { book: string; position: number }[];
}

/** Book lookups ignore case and surrounding whitespace. */
const keyOf = (name: string) => name.trim().toLowerCase();

/** Pure in-memory domain logic: no I/O, no knowledge of the CLI. */
export class Library {
  private books = new Map<string, Book>(); // insertion order = listing order
  private notices = new Map<string, string[]>();

  addBook(rawName: string): string {
    const name = rawName.trim();
    if (!name) throw new LibraryError('Book name cannot be empty.');
    if (this.books.has(keyOf(name))) {
      throw new LibraryError(`Book "${name}" already exists in the library.`);
    }
    this.books.set(keyOf(name), { name, borrower: null, waitlist: [] });
    return name;
  }

  listBooks(): BookView[] {
    return [...this.books.values()].map((b) => ({ name: b.name, available: b.borrower === null }));
  }

  borrow(user: string, name: string): string {
    const book = this.find(name);
    if (book.borrower === user) throw new LibraryError(`You have already borrowed "${book.name}".`);
    if (book.borrower !== null) throw new LibraryError(`Sorry, "${book.name}" is currently not available.`);
    book.borrower = user;
    return book.name;
  }

  /**
   * Returns the book. If people are waiting, it passes straight to the first
   * in line (so it never becomes "available" in between) and they get a notice.
   */
  giveBack(user: string, name: string): { book: string; handedTo: string | null } {
    const book = this.find(name);
    if (book.borrower !== user) throw new LibraryError(`Sorry, you didn't borrow "${book.name}"`);
    const next = book.waitlist.shift() ?? null;
    book.borrower = next;
    if (next) this.notify(next, `You got the book "${book.name}" from your waitlist`);
    return { book: book.name, handedTo: next };
  }

  joinWaitlist(user: string, name: string): { book: string; position: number } {
    const book = this.find(name);
    if (book.borrower === null) {
      throw new LibraryError(`"${book.name}" is available right now, you can borrow it instead.`);
    }
    if (book.borrower === user) throw new LibraryError(`You already have "${book.name}" borrowed.`);
    const existing = book.waitlist.indexOf(user);
    if (existing >= 0) {
      throw new LibraryError(`You are already on the wait list of "${book.name}", your position is ${existing + 1}.`);
    }
    book.waitlist.push(user);
    return { book: book.name, position: book.waitlist.length };
  }

  statusOf(user: string): UserStatus {
    const status: UserStatus = { borrowed: [], waitlists: [] };
    for (const b of this.books.values()) {
      if (b.borrower === user) status.borrowed.push(b.name);
      const idx = b.waitlist.indexOf(user);
      if (idx >= 0) status.waitlists.push({ book: b.name, position: idx + 1 });
    }
    return status;
  }

  /** Returns and clears pending messages (e.g. waitlist hand-offs). */
  takeNotices(user: string): string[] {
    const n = this.notices.get(user) ?? [];
    this.notices.delete(user);
    return n;
  }

  private notify(user: string, msg: string) {
    this.notices.set(user, [...(this.notices.get(user) ?? []), msg]);
  }

  private find(name: string): Book {
    const book = this.books.get(keyOf(name));
    if (!book) throw new LibraryError(`Sorry, "${name.trim()}" is not registered.`);
    return book;
  }
}
