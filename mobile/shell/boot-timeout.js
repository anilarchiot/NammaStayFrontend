/**
 * Boot Timeout Helper
 * Wraps async boot function with timeout and logging
 */

export function withBootTimeout(asyncFn, timeoutMs = 8000) {
  return Promise.race([
    asyncFn().then(result => {
      console.log('[NammaStay] Boot completed successfully');
      return result;
    }).catch(err => {
      console.error('[NammaStay] Boot error:', err);
      throw err;
    }),
    new Promise((_, reject) =>
      setTimeout(() => {
        const msg = `Boot timeout after ${timeoutMs}ms - likely network issue or Supabase unreachable`;
        console.error('[NammaStay]', msg);
        reject(new Error(msg));
      }, timeoutMs)
    )
  ]);
}

export function withStepTimeout(stepName, asyncFn, timeoutMs = 3000) {
  console.log(`[NammaStay] Starting step: ${stepName}`);
  return Promise.race([
    asyncFn().then(result => {
      console.log(`[NammaStay] ✓ ${stepName} completed`);
      return result;
    }).catch(err => {
      console.error(`[NammaStay] ✗ ${stepName} error:`, err);
      throw err;
    }),
    new Promise((_, reject) =>
      setTimeout(() => {
        const msg = `${stepName} timeout after ${timeoutMs}ms`;
        console.error('[NammaStay]', msg);
        reject(new Error(msg));
      }, timeoutMs)
    )
  ]);
}
