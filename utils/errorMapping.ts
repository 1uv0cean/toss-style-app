export const mapErrorToLocaleKey = (error: string): string => {
  // Normalize error string to lowercase for consistent matching
  const normalizedError = error.toLowerCase();

  // AWS Cognito specific error mappings
  if (normalizedError.includes('usernameexistsexception') || normalizedError.includes('username already exists')) {
    return 'errors.emailExists';
  }

  if (normalizedError.includes('user already exists')) {
    return 'errors.emailExists';
  }

  if (normalizedError.includes('invalid email') || normalizedError.includes('email format')) {
    return 'validation.invalidEmail';
  }

  if (normalizedError.includes('password') && normalizedError.includes('weak')) {
    return 'errors.weakPassword';
  }

  if (normalizedError.includes('password') && normalizedError.includes('min')) {
    return 'validation.passwordMinLength';
  }

  if (normalizedError.includes('user not found') || normalizedError.includes('usernotfound')) {
    return 'errors.userNotFound';
  }

  if (normalizedError.includes('invalid code') || normalizedError.includes('code mismatch')) {
    return 'errors.invalidCode';
  }

  if (normalizedError.includes('code expired') || normalizedError.includes('expired')) {
    return 'errors.codeExpired';
  }

  if (normalizedError.includes('too many attempts') || normalizedError.includes('throttled')) {
    return 'errors.tooManyAttempts';
  }

  if (normalizedError.includes('network') || normalizedError.includes('connection')) {
    return 'errors.networkError';
  }

  if (normalizedError.includes('server') || normalizedError.includes('internal')) {
    return 'errors.serverError';
  }

  if (normalizedError.includes('timeout')) {
    return 'errors.timeout';
  }

  if (normalizedError.includes('unauthorized') || normalizedError.includes('401')) {
    return 'errors.unauthorized';
  }

  if (normalizedError.includes('forbidden') || normalizedError.includes('403')) {
    return 'errors.forbidden';
  }

  if (normalizedError.includes('validation') || normalizedError.includes('invalid input')) {
    return 'errors.invalidInput';
  }

  // Default fallback for unknown errors
  return 'errors.unknownError';
};