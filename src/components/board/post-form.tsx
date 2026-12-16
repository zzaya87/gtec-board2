"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { PostFormState } from "@/app/actions/posts";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PostForm({
  action, initial, submitLabel, cancelHref,
}: {
  action: (state: PostFormState, formData: FormData) => Promise<PostFormState>;
  initial?: { title: string; content: string };
  submitLabel: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  // 서버 오류 문구는 그 칸을 다시 고치면 사라지게 합니다.
  const [touched, setTouched] = useState({ title: false, content: false });
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    setTouched({ title: false, content: false });
  }
  const titleError = touched.title ? undefined : state.errors?.title;
  const contentError = touched.content ? undefined : state.errors?.content;

  return (
    <form action={formAction} className="border-t-2 border-ink">
      {state.errors?.form && (
        <p role="alert" className="mt-4 border-l-[3px] border-destructive bg-surface-cool px-4 py-3 text-body-sm text-destructive">
          {state.errors.form}
        </p>
      )}

      <div className="grid gap-2 border-b border-line py-5 sm:grid-cols-[140px_1fr] sm:items-center">
        <Label htmlFor="title" className="sm:pl-6">제목 <span className="text-destructive">*</span></Label>
        <div>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setTouched((t) => ({ ...t, title: true })); }}
            maxLength={100}
            placeholder="제목을 입력하세요"
            aria-invalid={!!titleError}
            aria-describedby={titleError ? "title-error" : undefined}
          />
          {titleError && <p id="title-error" className="mt-1.5 text-[14px] text-destructive">{titleError}</p>}
        </div>
      </div>

      <div className="grid gap-2 border-b border-line py-5 sm:grid-cols-[140px_1fr]">
        <span className="pt-2 text-body-sm font-medium text-ink sm:pl-6">내용 <span className="text-destructive">*</span></span>
        <div>
          <RichTextEditor initialContent={initial?.content} onChange={(html) => { setContent(html); setTouched((t) => ({ ...t, content: true })); }} invalid={!!contentError} />
          <input type="hidden" name="content" value={content} />
          {contentError && <p className="mt-1.5 text-[14px] text-destructive">{contentError}</p>}
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-2">
        <Button asChild variant="secondary" size="lg">
          <Link href={cancelHref}>취소</Link>
        </Button>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "저장 중…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
