"use client";

import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Code2, Columns3, Heading2, Heading3,
  Highlighter, ImageIcon, Italic, Link2, List, ListOrdered, Minus, Palette, Pilcrow,
  Quote, Redo2, Rows3, Strikethrough, Table as TableIcon, Trash2, Underline, Undo2, Unlink,
} from "lucide-react";
import { cn } from "@/lib/utils";

// GTEC 팔레트에서 글자색으로 읽을 수 있는 색만 골랐습니다.
const TEXT_COLORS = [
  { name: "기본", value: "" },
  { name: "진한 회색", value: "#555555" },
  { name: "그린", value: "#2f7a28" },
  { name: "네이비", value: "#004794" },
  { name: "블루", value: "#0074a8" },
  { name: "오렌지", value: "#c25400" },
  { name: "레드", value: "#d92d2d" },
  { name: "자홍", value: "#bb309e" },
];
const HIGHLIGHTS = [
  { name: "노랑", value: "#fff3a3" },
  { name: "연두", value: "#dff0d4" },
  { name: "하늘", value: "#d6effa" },
  { name: "주황", value: "#ffe2c7" },
];

type Panel = null | "link" | "image" | "color";

export function RichTextEditor({
  initialContent,
  onChange,
  invalid,
}: {
  initialContent?: string;
  onChange: (html: string) => void;
  invalid?: boolean;
}) {
  const editor = useEditor({
    immediatelyRender: false, // 서버 렌더링과 어긋나지 않도록
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image,
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder: "내용을 입력하세요." }),
    ],
    content: initialContent || "",
    editorProps: {
      attributes: {
        class: "rich-content tiptap px-6 py-5",
        "aria-label": "본문",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div
      className={cn(
        "border border-input bg-background focus-within:border-brand",
        invalid && "border-destructive",
      )}
    >
      {editor ? <Toolbar editor={editor} /> : <div className="h-[49px] border-b border-line bg-surface-alt" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [url, setUrl] = useState("");

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      paragraph: e.isActive("paragraph"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      link: e.isActive("link"),
      highlight: e.isActive("highlight"),
      table: e.isActive("table"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      color: (e.getAttributes("textStyle").color as string | undefined) ?? "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  function openPanel(p: Panel) {
    if (panel === p) return setPanel(null);
    setUrl(p === "link" ? ((editor.getAttributes("link").href as string) ?? "") : "");
    setPanel(p);
  }

  function applyUrl() {
    const value = url.trim();
    if (panel === "link") {
      const href = /^https?:\/\//i.test(value) || value.startsWith("mailto:") ? value : `https://${value}`;
      if (!value) chain().extendMarkRange("link").unsetLink().run();
      else if (editor.state.selection.empty && !editor.isActive("link"))
        // 선택한 글자가 없으면 주소 자체를 링크 글자로 넣습니다.
        chain().insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href } }] }).insertContent(" ").run();
      else chain().extendMarkRange("link").setLink({ href }).run();
    } else if (panel === "image" && /^https?:\/\//i.test(value)) {
      chain().setImage({ src: value }).run();
    }
    setPanel(null);
  }

  return (
    <div className="sticky top-0 z-10 border-b border-line bg-surface-alt">
      <div role="toolbar" aria-label="서식 도구" className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <Btn label="본문" active={s.paragraph && !s.h2 && !s.h3} onClick={() => chain().setParagraph().run()}><Pilcrow /></Btn>
        <Btn label="제목 2" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}><Heading2 /></Btn>
        <Btn label="제목 3" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}><Heading3 /></Btn>
        <Sep />
        <Btn label="굵게 (Ctrl+B)" active={s.bold} onClick={() => chain().toggleBold().run()}><Bold /></Btn>
        <Btn label="기울임 (Ctrl+I)" active={s.italic} onClick={() => chain().toggleItalic().run()}><Italic /></Btn>
        <Btn label="밑줄 (Ctrl+U)" active={s.underline} onClick={() => chain().toggleUnderline().run()}><Underline /></Btn>
        <Btn label="취소선" active={s.strike} onClick={() => chain().toggleStrike().run()}><Strikethrough /></Btn>
        <Btn label="글자색·형광펜" active={panel === "color" || !!s.color || s.highlight} onClick={() => openPanel("color")}>
          <Palette />
        </Btn>
        <Sep />
        <Btn label="왼쪽 정렬" active={s.left} onClick={() => chain().setTextAlign("left").run()}><AlignLeft /></Btn>
        <Btn label="가운데 정렬" active={s.center} onClick={() => chain().setTextAlign("center").run()}><AlignCenter /></Btn>
        <Btn label="오른쪽 정렬" active={s.right} onClick={() => chain().setTextAlign("right").run()}><AlignRight /></Btn>
        <Sep />
        <Btn label="글머리 목록" active={s.bullet} onClick={() => chain().toggleBulletList().run()}><List /></Btn>
        <Btn label="번호 목록" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}><ListOrdered /></Btn>
        <Btn label="인용" active={s.quote} onClick={() => chain().toggleBlockquote().run()}><Quote /></Btn>
        <Btn label="코드 블록" active={s.code} onClick={() => chain().toggleCodeBlock().run()}><Code2 /></Btn>
        <Btn label="구분선" onClick={() => chain().setHorizontalRule().run()}><Minus /></Btn>
        <Sep />
        <Btn label="링크" active={s.link || panel === "link"} onClick={() => openPanel("link")}><Link2 /></Btn>
        {s.link && <Btn label="링크 해제" onClick={() => chain().extendMarkRange("link").unsetLink().run()}><Unlink /></Btn>}
        <Btn label="이미지 (주소로 넣기)" active={panel === "image"} onClick={() => openPanel("image")}><ImageIcon /></Btn>
        <Btn label="표 넣기" active={s.table} onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon /></Btn>
        <Sep />
        <Btn label="실행 취소 (Ctrl+Z)" disabled={!s.canUndo} onClick={() => chain().undo().run()}><Undo2 /></Btn>
        <Btn label="다시 실행 (Ctrl+Y)" disabled={!s.canRedo} onClick={() => chain().redo().run()}><Redo2 /></Btn>
      </div>

      {s.table && (
        <div className="flex flex-wrap items-center gap-1 border-t border-line px-3 py-1.5 text-caption text-ink-2">
          <span className="mr-1 font-medium text-ink">표</span>
          <TextBtn onClick={() => chain().addRowAfter().run()}><Rows3 className="size-3.5" />행 추가</TextBtn>
          <TextBtn onClick={() => chain().addColumnAfter().run()}><Columns3 className="size-3.5" />열 추가</TextBtn>
          <TextBtn onClick={() => chain().deleteRow().run()}>행 삭제</TextBtn>
          <TextBtn onClick={() => chain().deleteColumn().run()}>열 삭제</TextBtn>
          <TextBtn onClick={() => chain().toggleHeaderRow().run()}>머리행 전환</TextBtn>
          <TextBtn onClick={() => chain().deleteTable().run()}><Trash2 className="size-3.5" />표 삭제</TextBtn>
        </div>
      )}

      {panel === "color" && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-3 py-2 text-caption text-ink-2">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 font-medium text-ink">글자색</span>
            {TEXT_COLORS.map((c) => (
              <Swatch
                key={c.name}
                name={c.name}
                color={c.value || "#222222"}
                active={s.color === c.value}
                onClick={() => (c.value ? chain().setColor(c.value).run() : chain().unsetColor().run())}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Highlighter className="size-4 text-ink" aria-hidden />
            <span className="mr-1 font-medium text-ink">형광펜</span>
            {HIGHLIGHTS.map((c) => (
              <Swatch key={c.name} name={c.name} color={c.value} onClick={() => chain().toggleHighlight({ color: c.value }).run()} />
            ))}
            <TextBtn onClick={() => chain().unsetHighlight().run()}>지우기</TextBtn>
          </div>
        </div>
      )}

      {(panel === "link" || panel === "image") && (
        <div className="flex items-center gap-2 border-t border-line px-3 py-2">
          <label className="shrink-0 text-caption font-medium text-ink" htmlFor="editor-url">
            {panel === "link" ? "링크 주소" : "이미지 주소"}
          </label>
          <input
            id="editor-url"
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              // 바깥 글쓰기 form 이 제출되지 않도록 Enter 를 여기서 처리
              if (e.key === "Enter") {
                e.preventDefault();
                applyUrl();
              }
              if (e.key === "Escape") setPanel(null);
            }}
            placeholder={panel === "link" ? "https://www.gtec.ac.kr" : "https://example.com/image.jpg"}
            className="h-8 min-w-0 flex-1 border border-input bg-background px-2.5 text-[14px] outline-none focus:border-brand"
          />
          <button type="button" onClick={applyUrl} className="h-8 bg-ink px-3 text-[13px] text-white hover:bg-black">적용</button>
          <button type="button" onClick={() => setPanel(null)} className="h-8 border border-line-2 bg-background px-3 text-[13px] text-ink hover:border-ink">취소</button>
        </div>
      )}
    </div>
  );
}

function Btn({
  label, active, disabled, onClick, children,
}: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // 선택 영역 유지
      onClick={onClick}
      className={cn(
        "relative inline-flex size-9 items-center justify-center text-ink-2 transition-colors hover:bg-white hover:text-ink disabled:opacity-35 [&_svg]:size-[18px] [&_svg]:stroke-[1.75]",
        active && "bg-white text-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-[2px] after:bg-brand",
      )}
    >
      {children}
    </button>
  );
}

function TextBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="inline-flex h-7 items-center gap-1 border border-line-2 bg-background px-2 text-[12px] text-ink hover:border-ink"
    >
      {children}
    </button>
  );
}

function Swatch({ name, color, active, onClick }: { name: string; color: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={name}
      aria-label={name}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn("size-6 border border-black/15 outline-offset-2", active && "outline-2 outline-brand")}
      style={{ background: color }}
    />
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-line-2" aria-hidden />;
}
