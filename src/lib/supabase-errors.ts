/**
 * Supabase error handling utilities
 */

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

/**
 * Parse Supabase error responses
 */
export function parseSupabaseError(error: unknown): ApiError {
  if (error instanceof Error) {
    // Handle Supabase specific errors
    if ('status' in error && 'message' in error) {
      return {
        message: (error as any).message || error.message,
        status: (error as any).status,
        code: (error as any).code,
      };
    }
    return {
      message: error.message || 'An unexpected error occurred',
    };
  }

  if (typeof error === 'object' && error !== null) {
    if ('message' in error) {
      return {
        message: (error as any).message,
        code: (error as any).code,
        status: (error as any).status,
      };
    }
  }

  return {
    message: 'An unexpected error occurred',
  };
}

/**
 * User-friendly error messages
 */
export function getUserFriendlyMessage(error: ApiError): string {
  const message = error.message?.toLowerCase() || '';

  if (message.includes('invalid login credentials')) {
    return 'Invalid email or password. Please try again.';
  }

  if (message.includes('user already registered')) {
    return 'This email is already registered. Please sign in instead.';
  }

  if (message.includes('email not confirmed')) {
    return 'Please confirm your email before signing in.';
  }

  if (message.includes('network')) {
    return 'Network error. Please check your connection and try again.';
  }

  return error.message || 'An unexpected error occurred. Please try again.';
}
