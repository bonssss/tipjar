"use client";

import * as React from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

export function QRCodeDialog({
  open,
  onOpenChange,
  url,
  creatorName,
  username,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  creatorName: string;
  username: string;
}) {
  const [dataUrl, setDataUrl] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    let current = true;
    QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#2A0A28", light: "#ffffff" } })
      .then((res) => current && setDataUrl(res))
      .catch((err) => console.error("QR code error:", err));
    return () => {
      current = false;
    };
  }, [open, url]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Scan to tip ${creatorName}`}
      description="Print it for a counter, a stage or a guitar case."
      className="max-w-sm"
    >
      <div className="mx-auto aspect-square w-full max-w-64 rounded-2xl bg-white p-3">
        {dataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt={`QR code for ${url}`} className="size-full" />
        )}
      </div>
      <p className="mt-3 text-center text-sm break-all text-muted-foreground">{url}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <a
          href={dataUrl || undefined}
          download={`tiply-${username}.png`}
          className={cn(buttonVariants({ size: "sm" }))}
        >
          <Download className="size-4" /> Download
        </a>
        <CopyButton text={url} />
      </div>
    </Dialog>
  );
}
