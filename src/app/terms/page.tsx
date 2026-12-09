import { Policy } from "@/components/Policy";
export const metadata = { title: "Terms" };
export default function Terms() {
  return (
    <Policy title="Terms" lead="The basics of using Quip.">
      <section><h2>Quip is peer support</h2><p>Quip is not therapy, medical advice or an emergency service. If you&apos;re in danger, contact your local emergency number.</p></section>
      <section><h2>Who can join</h2><p>Accounts are for people aged 18 and over.</p></section>
      <section><h2>Your content</h2><p>You own what you write. By posting in the rooms or the lantern sky, you let Quip display it there. You can delete it any time.</p></section>
      <section><h2>Free, always</h2><p>Quip is free. Contributions are voluntary and never unlock extra features.</p></section>
      <section><h2>Following the rules</h2><p>Using Quip means following the community rules. We may remove content or pause accounts that break them, and you can appeal.</p></section>
    </Policy>
  );
}
