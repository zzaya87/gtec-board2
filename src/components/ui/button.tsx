import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// GTEC .btnC: 직각, 그림자 없음, 녹색 테두리. 작은 글자 대비를 위해 라벨은 ink.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium tracking-[-0.5px] transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // 검정 채움 (.btnC.Black) — 주요 동작
        default: "bg-primary text-primary-foreground hover:bg-black",
        // 녹색 테두리 (.btnC) — 보조 동작
        outline:
          "border border-brand bg-background text-ink hover:bg-brand hover:text-white",
        secondary: "border border-line-2 bg-background text-ink hover:border-ink",
        ghost: "text-ink-2 hover:bg-surface-cool hover:text-ink",
        destructive:
          "border border-destructive bg-background text-destructive hover:bg-destructive hover:text-white",
        link: "text-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 text-body-sm",
        sm: "h-9 px-4 text-[14px]",
        lg: "h-[60px] min-w-[180px] px-10 text-menu",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
