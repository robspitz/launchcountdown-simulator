const SITE = "https://robspitz.com";

/** Link to Rob's site, tagged so click-throughs from the game show up in his analytics. */
export function robLink(placement: string, path = "/", hash = ""): string {
  const query = new URLSearchParams({
    utm_source: "launch-countdown",
    utm_medium: "referral",
    utm_campaign: placement,
  });
  const extra = path.includes("?") ? "&" : "?";
  return `${SITE}${path}${extra}${query.toString()}${hash}`;
}
