// One error type for everything the user can be told about. Internals are logged, never returned.
export class AppError extends Error {
  constructor(
    readonly status: 400 | 403 | 404 | 413 | 429 | 500,
    readonly code: string,
    /** Safe to show to the user. */
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
