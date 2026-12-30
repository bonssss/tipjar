import Link from "next/link";
import { MessagePage } from "@/components/shared/message-page";
import { buttonVariants } from "@/components/ui/button";

export default function CreatorNotFound() {
  return (
    <MessagePage
      title="Nobody plays here"
      actions={<Link href="/" className={buttonVariants()}>Go to the home page</Link>}
    >
      Check the spelling of the username, or ask for the link again. No payment was made.
    </MessagePage>
  );
}
