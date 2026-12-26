"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  React.useEffect(() => console.error(error), [error]);
  return (
    <div className="panel m-6 max-w-lg p-8">
      <h2 className="text-2xl font-bold">This part of your dashboard didn&apos;t load</h2>
      <p className="mt-2 text-muted-foreground">
        Your tips are safe. Try again in a moment.{error.digest && ` Reference: ${error.digest}`}
      </p>
      <Button className="mt-5" onClick={() => retry()}>Try again</Button>
    </div>
  );
}
