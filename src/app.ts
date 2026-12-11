import { LibraryError } from './errors';
import { Library, UserStatus } from './library';
import { parseLine } from './parser';

const ADMIN = 'admin';

const HELP = [
  'Commands:',
  '  login [name]         log in (creates the user if new)',
  '  add [book_name]      add a book (admin only)',
  '  list                 show all books',
  '  borrow [book_name]   borrow a book',
  '  return [book_name]   return a borrowed book',
  '  waitlist [book_name] join the wait list of a borrowed book',
  '  status               show your borrowed books and wait lists',
  '  logout               log out',
  '  exit                 quit the program',
];

/** Session + command dispatch. Takes a line, returns the lines to print. */
export class App {
  exited = false;
  private user: string | null = null;

  constructor(private readonly library = new Library()) {}

  execute(line: string): string[] {
    try {
      return this.dispatch(line);
    } catch (e) {
      if (e instanceof LibraryError) return [e.message];
      return ['Something went wrong. Please try again.'];
    }
  }

  private dispatch(line: string): string[] {
    const parsed = parseLine(line);
    if (!parsed) return [];
    const { command, arg } = parsed;

    switch (command) {
      case 'help': return HELP;
      case 'exit': case 'quit': this.exited = true; return ['Bye!'];
      case 'login': return this.login(arg);
      case 'logout': return this.logout();
    }
    const user = this.requireUser(command);
    switch (command) {
      case 'add':
        if (user !== ADMIN) throw new LibraryError('Sorry, only admin can add books.');
        return [`Book "${this.library.addBook(this.need(arg, 'add'))}" has been added to the library.`];
      case 'list': {
        const books = this.library.listBooks();
        if (!books.length) return ['No books are registered'];
        return books.map((b, i) => `${i + 1}. ${b.name} (${b.available ? 'available' : 'borrowed'})`);
      }
      case 'borrow':
        return [`You borrowed "${this.library.borrow(user, this.need(arg, 'borrow'))}".`];
      case 'return':
        return [`You returned "${this.library.giveBack(user, this.need(arg, 'return')).book}".`];
      case 'waitlist': {
        const r = this.library.joinWaitlist(user, this.need(arg, 'waitlist'));
        return [`You are added to the wait list of "${r.book}", your position is ${r.position}.`];
      }
      case 'status': return this.statusLines(this.library.statusOf(user));
      default: return [`Unknown command "${command}". Type "help" for the list of commands.`];
    }
  }

  private login(name: string): string[] {
    if (this.user) throw new LibraryError(`Already logged in as ${this.user}. Please logout first.`);
    this.need(name, 'login');
    this.user = name;
    const lines = [`Hello, ${name}!`];
    if (name === ADMIN) return [...lines, 'You have access to library management.'];
    return [...lines, ...this.library.takeNotices(name), ...this.statusLines(this.library.statusOf(name))];
  }

  private logout(): string[] {
    if (!this.user) throw new LibraryError('You are not logged in.');
    const name = this.user;
    this.user = null;
    return [`Goodbye, ${name}!`];
  }

  private statusLines(s: UserStatus): string[] {
    const lines = s.borrowed.length
      ? ['Your borrowed books:', ...s.borrowed.map((b, i) => `${i + 1}. ${b}`)]
      : ["You don't have any books borrowed yet."];
    if (s.waitlists.length) {
      lines.push('Your wait lists:', ...s.waitlists.map((w, i) => `${i + 1}. ${w.book} - position ${w.position}`));
    }
    return lines;
  }

  private requireUser(command: string): string {
    if (!this.user) throw new LibraryError(`Please login first (e.g. login Alice) before using "${command}".`);
    return this.user;
  }

  private need(arg: string, command: string): string {
    if (!arg) throw new LibraryError(`Usage: ${command} [name]`);
    return arg;
  }
}
