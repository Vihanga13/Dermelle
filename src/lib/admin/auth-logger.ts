export function logAuthError(context: string, error: unknown): void {
  if (error instanceof Error) {
    const errWithCode = error as unknown as { code?: unknown };
    const code = typeof errWithCode.code === "string" ? errWithCode.code : undefined;
    console.error(`[AUTH_ERROR] ${context}`, {
      name: error.name,
      message: error.message,
      ...(code ? { code } : {}),
      stack: error.stack,
    });
    return;
  }
  console.error(`[AUTH_ERROR] ${context}`, {
    error: String(error),
  });
}
