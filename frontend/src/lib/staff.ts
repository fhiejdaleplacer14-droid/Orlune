/**
 * Browsers that have signed in to the admin are "staff": their page views and outbound clicks
 * are not counted, so the owner's own browsing doesn't inflate the analytics.
 * Stored in localStorage (not a cookie), so nothing is sent with requests.
 */
const KEY = "orlune:staff";

export function markStaffBrowser(): void {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage can be blocked (private mode); counting a few staff visits is harmless.
  }
}

export function isStaffBrowser(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
