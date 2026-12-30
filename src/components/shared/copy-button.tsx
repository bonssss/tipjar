"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function CopyButton({
  text,
  label = "Copy link",
  variant = "outline",
  size = "sm",
  className,
  compact = false,
}: { text: string; label?: string; /** Just the icon on phones */ compact?: boolean } & Pick<ButtonProps, "variant" | "size" | "className">) {
  const [copied, setCopied] = React.useState(false);
  const toast = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(`Your browser blocked copying. The link is ${text}`, "error");
    }
  };

  return (
    <Button type="button" variant={variant} size={size} className={className} onClick={copy}>
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      <span className={compact ? "max-sm:sr-only" : undefined}>{copied ? "Copied" : label}</span>
    </Button>
  );
}
