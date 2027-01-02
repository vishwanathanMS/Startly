/**
 * Copies plain text to the system clipboard using the async Clipboard API.
 * Returns `true` when copying succeeds, or `false` when unavailable or denied.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
