import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./contact-form";

function reply(status: number, body?: unknown) {
  vi.mocked(fetch).mockResolvedValueOnce(
    new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
}

async function fillIn() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Name"), "Maria Santos");
  await user.type(screen.getByLabelText("Email"), "maria@example.com");
  await user.selectOptions(screen.getByLabelText("What is it about?"), "product_suggestion");
  await user.type(screen.getByLabelText("Message"), "Could you review a linen bedding set next?");
  return user;
}

describe("ContactForm", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test/api/v1");
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends the message with the spam-check fields and thanks the sender", async () => {
    render(<ContactForm />);
    const user = await fillIn();
    reply(204);

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("Thank you, your message is on its way")).toBeInTheDocument();
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/contact");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      name: "Maria Santos",
      email: "maria@example.com",
      topic: "product_suggestion",
      message: "Could you review a linen bedding set next?",
      website: "",
      started_at: expect.any(Number),
    });
  });

  it("shows the server's message beside each invalid field", async () => {
    render(<ContactForm />);
    const user = await fillIn();
    reply(422, { message: "Invalid", errors: { email: ["Please enter a real email address."] } });

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("Please enter a real email address.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Please enter a real email address.");
    expect(screen.getByRole("alert")).toHaveTextContent("Please check the highlighted fields.");
  });

  it("explains the limit when too many messages were sent", async () => {
    render(<ContactForm />);
    const user = await fillIn();
    reply(429, { message: "Too Many Attempts." });

    await user.click(screen.getByRole("button", { name: "Send message" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/several messages recently/));
  });

  it("keeps the spam trap out of reach of keyboard and screen-reader users", () => {
    const { container } = render(<ContactForm />);
    const trap = container.querySelector('input[name="website"]');
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap?.closest("[aria-hidden]")).not.toBeNull();
  });
});
