export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/** On phones, opens the share sheet; elsewhere, or when that fails, copies the text and link. */
export async function shareOrCopy(share: { title: string; text: string; url: string }): Promise<ShareResult> {
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && typeof navigator.share === "function") {
    try {
      await navigator.share(share);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    }
  }
  return (await copyText(`${share.text}\n${share.url}`)) ? "copied" : "failed";
}
