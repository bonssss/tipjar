import Link from "next/link";
import { MessagePage } from "@/components/shared/message-page";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MessagePage
      title="This page doesn't exist"
      actions={<Link href="/" className={buttonVariants()}>Go to the home page</Link>}
    >
      The link may be old or mistyped.
    </MessagePage>
  );
}
