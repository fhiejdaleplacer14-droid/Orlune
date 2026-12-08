import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RichTextEditor } from "./rich-text-editor";

vi.mock("./image-field", () => ({ ImageChooser: () => <p>Image chooser</p> }));

function renderEditor(value = "<h2>Why linen</h2><p>It breathes well in the heat.</p>") {
  const onChange = vi.fn();
  render(<RichTextEditor id="content" label="Article" value={value} onChange={onChange} />);
  return { onChange };
}

describe("RichTextEditor", () => {
  it("shows the saved article and counts its words", async () => {
    renderEditor();

    const editor = await screen.findByRole("textbox", { name: "Article" });
    expect(editor).toHaveTextContent("Why linen");
    expect(screen.getByText(/8 words · about 1 min read/)).toBeInTheDocument();
  });

  it("has a labelled toolbar where the current block's format is pressed", async () => {
    renderEditor();
    await screen.findByRole("textbox", { name: "Article" });

    const toolbar = screen.getByRole("toolbar", { name: "Formatting" });
    expect(toolbar).toContainElement(screen.getByRole("button", { name: "Bold" }));
    expect(screen.getByRole("button", { name: "Numbered list" })).toHaveAttribute("aria-pressed", "false");
  });

  it("refuses links that are not web, email or site addresses", async () => {
    renderEditor();
    await screen.findByRole("textbox", { name: "Article" });

    fireEvent.click(screen.getByRole("button", { name: "Link" }));
    fireEvent.change(screen.getByLabelText("Link address"), { target: { value: "javascript:alert(1)" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText(/Start with https:\/\//)).toBeInTheDocument();
  });
});
