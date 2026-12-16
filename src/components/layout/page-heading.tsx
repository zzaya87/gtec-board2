export function PageHeading({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line bg-surface-alt">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-4 px-5 pt-12 pb-8">
        <div>
          {eyebrow && <p className="font-[Roboto] text-[14px] font-medium tracking-[0.5px] text-ink-3 uppercase">{eyebrow}</p>}
          <h1 className="mt-1 text-page-title font-bold tracking-[-1px] text-ink-title">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
