"use client";

import * as React from "react";
import { MessagePage } from "@/components/shared/message-page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  React.useEffect(() => console.error(error), [error]);
  return (
    <MessagePage title="This page didn't load" actions={<Button onClick={() => retry()}>Try again</Button>}>
      The problem is on our side.{error.digest && ` Reference: ${error.digest}`}
    </MessagePage>
  );
}
