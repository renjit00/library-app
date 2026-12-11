/** Expected, user-facing failure. Its message is shown to the user as-is. */
export class LibraryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LibraryError';
  }
}
