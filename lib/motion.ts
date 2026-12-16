/**
 * Shared motion language. Mirrors the `--ease-*` and `--duration-*` tokens in `app/globals.css`.
 */
export const ease = {
  arrive: [0.22, 1, 0.36, 1],
  travel: [0.65, 0, 0.35, 1],
} as const;

/**
 * Durations in seconds.
 */
export const duration = { quick: 0.25, base: 0.7, slow: 1.1 } as const;
