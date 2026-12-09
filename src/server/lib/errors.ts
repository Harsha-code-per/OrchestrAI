import type { HttpStatus } from '../config/http';

// One error type for everything the user can be told about. Internals are logged, never returned.
export class AppError extends Error {
  constructor(
    readonly status: HttpStatus,
    readonly code: string,
    /** Safe to show to the user. */
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
