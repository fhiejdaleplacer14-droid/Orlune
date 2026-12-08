"use client";

import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import type { Media } from "@/lib/admin/types";
import { ImageChooser } from "./image-field";
import { Button, TextInput } from "./ui";

/** Cloudinary URL sized for an article column; the server only keeps images from res.cloudinary.com. */
function articleImageUrl(url: string): string {
  return url.replace("/image/upload/", "/image/upload/c_limit,w_1400,f_auto,q_auto/");
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Article body editor (Tiptap). Only offers what the server keeps after sanitising:
 * paragraphs, h2–h4, bold/italic/underline/strike, lists, quotes, rules, links and library images.
 */
export function RichTextEditor({
  id,
  label,
  value,
  onChange,
  invalid = false,
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["mailto"] },
      }),
      Image.configure({ inline: false }),
    ],
    content: value,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(invalid ? { "aria-invalid": "true" } : {}),
        class: "article-body min-h-80 px-5 py-4 outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  if (!editor) {
    return <div className="min-h-96 rounded-md border border-line bg-white" aria-hidden />;
  }

  return (
    <div
      className={`rounded-md border bg-white focus-within:border-olive focus-within:ring-2 focus-within:ring-olive/20 ${invalid ? "border-red-700" : "border-line"}`}
    >
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      <Footer editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [panel, setPanel] = useState<"link" | "image" | null>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      strike: editor.isActive("strike"),
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      blockquote: editor.isActive("blockquote"),
      link: editor.isActive("link"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  return (
    <div className="sticky top-0 z-10 rounded-t-md border-b border-line bg-white">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 p-1.5">
        <Tool label="Heading" pressed={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-4" aria-hidden />
        </Tool>
        <Tool label="Subheading" pressed={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-4" aria-hidden />
        </Tool>
        <Divider />
        <Tool label="Bold" shortcut="Ctrl+B" pressed={state.bold} onClick={() => chain().toggleBold().run()}>
          <Bold className="size-4" aria-hidden />
        </Tool>
        <Tool label="Italic" shortcut="Ctrl+I" pressed={state.italic} onClick={() => chain().toggleItalic().run()}>
          <Italic className="size-4" aria-hidden />
        </Tool>
        <Tool label="Underline" shortcut="Ctrl+U" pressed={state.underline} onClick={() => chain().toggleUnderline().run()}>
          <Underline className="size-4" aria-hidden />
        </Tool>
        <Tool label="Strikethrough" pressed={state.strike} onClick={() => chain().toggleStrike().run()}>
          <Strikethrough className="size-4" aria-hidden />
        </Tool>
        <Divider />
        <Tool label="Bulleted list" pressed={state.bulletList} onClick={() => chain().toggleBulletList().run()}>
          <List className="size-4" aria-hidden />
        </Tool>
        <Tool label="Numbered list" pressed={state.orderedList} onClick={() => chain().toggleOrderedList().run()}>
          <ListOrdered className="size-4" aria-hidden />
        </Tool>
        <Tool label="Quote" pressed={state.blockquote} onClick={() => chain().toggleBlockquote().run()}>
          <Quote className="size-4" aria-hidden />
        </Tool>
        <Tool label="Divider line" onClick={() => chain().setHorizontalRule().run()}>
          <Minus className="size-4" aria-hidden />
        </Tool>
        <Divider />
        <Tool label="Link" pressed={state.link || panel === "link"} onClick={() => setPanel(panel === "link" ? null : "link")}>
          <Link2 className="size-4" aria-hidden />
        </Tool>
        <Tool label="Image" pressed={panel === "image"} onClick={() => setPanel(panel === "image" ? null : "image")}>
          <ImagePlus className="size-4" aria-hidden />
        </Tool>
        <Divider />
        <Tool label="Undo" shortcut="Ctrl+Z" disabled={!state.canUndo} onClick={() => chain().undo().run()}>
          <Undo2 className="size-4" aria-hidden />
        </Tool>
        <Tool label="Redo" shortcut="Ctrl+Shift+Z" disabled={!state.canRedo} onClick={() => chain().redo().run()}>
          <Redo2 className="size-4" aria-hidden />
        </Tool>
      </div>

      {panel === "link" && <LinkPanel editor={editor} onClose={() => setPanel(null)} />}
      {panel === "image" && (
        <div className="border-t border-line p-3">
          <ImageChooser
            label="Upload image"
            onSelect={(media: Media) => {
              chain()
                .setImage({ src: articleImageUrl(media.url), alt: media.alt_text ?? "", width: media.width, height: media.height })
                .run();
              setPanel(null);
            }}
          />
        </div>
      )}
      <ImageAltPanel editor={editor} />
    </div>
  );
}

function Tool({
  label,
  shortcut,
  pressed,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      title={shortcut ? `${label} (${shortcut})` : label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex size-8 items-center justify-center rounded transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-olive disabled:opacity-40 ${
        pressed ? "bg-beige text-charcoal" : "text-muted hover:bg-beige/60 hover:text-charcoal"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-line" aria-hidden />;
}

/** Add, change or remove the link on the selected text. No browser prompt: an inline field. */
function LinkPanel({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [href, setHref] = useState<string>(() => (editor.getAttributes("link").href as string | undefined) ?? "");
  const [error, setError] = useState<string | null>(null);

  function apply() {
    const url = href.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(url)) {
      setError("Start with https://, mailto: or / for a page on this site.");
      return;
    }
    if (editor.state.selection.empty && !editor.isActive("link")) {
      setError("Select the words to link first.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    onClose();
  }

  return (
    <div className="flex flex-wrap items-start gap-2 border-t border-line p-3">
      <div className="min-w-64 flex-1">
        <label htmlFor="editor-link" className="sr-only">
          Link address
        </label>
        <TextInput
          id="editor-link"
          autoFocus
          placeholder="https://…"
          value={href}
          invalid={Boolean(error)}
          aria-describedby={error ? "editor-link-error" : undefined}
          onChange={(event) => {
            setHref(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              apply();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
              editor.commands.focus();
            }
          }}
        />
        {error && (
          <p id="editor-link-error" className="mt-1 text-xs text-red-800">
            {error}
          </p>
        )}
      </div>
      <Button type="button" onClick={apply}>
        Apply
      </Button>
      {editor.isActive("link") && (
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
        >
          Remove link
        </Button>
      )}
    </div>
  );
}

/** When an image is selected, its description (alt text) can be edited here. */
function ImageAltPanel({ editor }: { editor: Editor }) {
  const image = useEditorState({
    editor,
    selector: ({ editor }) => (editor.isActive("image") ? ((editor.getAttributes("image").alt as string | null) ?? "") : null),
  });

  if (image === null) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line p-3 text-sm">
      <label htmlFor="editor-image-alt" className="font-medium">
        Image description
      </label>
      <div className="w-full max-w-md">
        <TextInput
          id="editor-image-alt"
          value={image}
          placeholder="What the image shows, for screen readers"
          onChange={(event) => editor.chain().updateAttributes("image", { alt: event.target.value }).run()}
        />
      </div>
      {image.trim() === "" && <span className="text-xs text-red-800">Every image needs a description.</span>}
    </div>
  );
}

function Footer({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor }) => countWords(editor.getText()) });
  const minutes = Math.max(1, Math.ceil(words / 200));

  return (
    <p className="border-t border-line px-4 py-2 text-xs text-muted" aria-live="polite">
      {words.toLocaleString()} {words === 1 ? "word" : "words"} · about {minutes} min read
    </p>
  );
}
