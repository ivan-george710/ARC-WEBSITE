import { ATTRIBUTION_KEYS, campaignLabel } from "./validation";

const STORAGE_KEY = "arc-beta-campaign";

export function getCampaign() {
  const query = new URLSearchParams(window.location.search);
  const fromUrl = Object.fromEntries(ATTRIBUTION_KEYS.flatMap((key) => {
    const label = campaignLabel(query.get(key));
    return label ? [[key, label]] : [];
  }));

  try {
    if (Object.keys(fromUrl).length) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }

    const stored: Record<string, unknown> = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || "{}");
    return Object.fromEntries(ATTRIBUTION_KEYS.map((key) => [key, campaignLabel(stored[key])]));
  } catch {
    return fromUrl;
  }
}
