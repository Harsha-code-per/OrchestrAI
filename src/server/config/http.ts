// The HTTP statuses this API answers with, named once.
export const HTTP = {
  badRequest: 400,
  forbidden: 403,
  notFound: 404,
  tooLarge: 413,
  tooManyRequests: 429,
  internal: 500,
} as const;

export type HttpStatus = (typeof HTTP)[keyof typeof HTTP];
