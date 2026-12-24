import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader } from "@tanstack/react-start/server";

/** The address this page was requested on, so the link-preview image URL can be absolute. */
export const getSiteOrigin = createServerFn({ method: "GET" }).handler(async () => {
  const url = new URL(getRequest().url);
  const host = getRequestHeader("x-forwarded-host") ?? url.host;
  const local = host.startsWith("localhost") || host.startsWith("127.");
  return { origin: `${local ? "http" : "https"}://${host}` };
});
