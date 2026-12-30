"use client";

import * as React from "react";
import { QrCode } from "lucide-react";
import { CopyButton } from "@/components/shared/copy-button";
import { QRCodeDialog } from "@/components/shared/qr-code-dialog";
import { Button } from "@/components/ui/button";

export function ShareLink({ url, name, username }: { url: string; name: string; username: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <QrCode className="size-4" /> QR code
      </Button>
      <CopyButton text={url} label="Copy my link" variant="default" />
      <QRCodeDialog open={open} onOpenChange={setOpen} url={url} creatorName={name} username={username} />
    </>
  );
}
