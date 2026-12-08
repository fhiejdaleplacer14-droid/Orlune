import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Offer } from "@/types/public";
import { BuyButtons } from "./buy-buttons";

const amazon: Offer = {
  id: 7,
  merchant: "Amazon",
  url: "https://www.amazon.com/dp/B000TEST?tag=orlune-20",
  is_primary: true,
  disclosure: null,
};
const other: Offer = { id: 8, merchant: "Shop", url: "https://shop.example/item", is_primary: false, disclosure: "ORLUNE may earn a commission." };

describe("BuyButtons", () => {
  const sendBeacon = vi.fn(() => true);

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test/api/v1");
    Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    sendBeacon.mockClear();
    localStorage.clear();
  });

  it("links straight to the store, undisguised, in a new tab", () => {
    render(<BuyButtons offers={[other, amazon]} context={{ source: "product" }} disclosure="As an Amazon Associate I earn from qualifying purchases." />);

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAccessibleName(/Check on Amazon/);
    expect(links[0]).toHaveAttribute("href", amazon.url);
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "sponsored noopener");
  });

  it("shows the Amazon disclosure and each program's own disclosure next to the buttons", () => {
    render(<BuyButtons offers={[amazon, other]} context={{ source: "product" }} disclosure="As an Amazon Associate I earn from qualifying purchases." />);

    expect(screen.getByText("As an Amazon Associate I earn from qualifying purchases.")).toBeInTheDocument();
    expect(screen.getByText("ORLUNE may earn a commission.")).toBeInTheDocument();
  });

  it("leaves out the Amazon line when no offer is from Amazon", () => {
    render(<BuyButtons offers={[other]} context={{ source: "product" }} disclosure="As an Amazon Associate I earn from qualifying purchases." />);
    expect(screen.queryByText(/Amazon Associate/)).not.toBeInTheDocument();
  });

  it("counts the click with a beacon that carries no personal data", () => {
    render(<BuyButtons offers={[amazon]} context={{ source: "article", article: "best-desk-lamps" }} />);

    fireEvent.click(screen.getByRole("link"));

    expect(sendBeacon).toHaveBeenCalledOnce();
    const [url, body] = sendBeacon.mock.calls[0] as unknown as [string, URLSearchParams];
    expect(url).toBe("http://api.test/api/v1/affiliate-clicks");
    expect(Object.fromEntries(body)).toEqual({ offer_id: "7", source: "article", article: "best-desk-lamps" });
  });

  it("does not count clicks from a browser that signed in to the admin", () => {
    localStorage.setItem("orlune:staff", "1");
    render(<BuyButtons offers={[amazon]} context={{ source: "product" }} />);

    fireEvent.click(screen.getByRole("link"));
    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("still works as a plain link when counting is not possible", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(<BuyButtons offers={[amazon]} context={{ source: "product" }} />);

    fireEvent.click(screen.getByRole("link"));
    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("says so when there is no store link", () => {
    render(<BuyButtons offers={[]} context={{ source: "product" }} />);
    expect(screen.getByText(/don’t have a store link/)).toBeInTheDocument();
  });
});
