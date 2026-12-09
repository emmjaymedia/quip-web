import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

export const metadata = { title: "Thank you" };

export default function Thanks() {
  return (
    <AuthShell title={<>Thank you. <em className="accent">The lamp stays lit.</em></>} lead="Your contribution covers someone's quiet hour tonight. That matters more than you know." art="/illustrations/lanterns.svg">
      <Link href="/" className="btn btn-primary w-fit">Back to Quip</Link>
    </AuthShell>
  );
}
