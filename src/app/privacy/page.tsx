import { Policy } from "@/components/Policy";
export const metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <Policy title="Privacy" lead="What we keep, why, and how you stay in control.">
      <section><h2>What we collect</h2><ul><li>Your email address, only to sign you in. It&apos;s never shown to anyone.</li><li>Your alias, posts, replies, lanterns and saved chats.</li><li>Guest chats are not stored. A small cookie counts free replies for the day.</li></ul></section>
      <section><h2>What we never do</h2><ul><li>We don&apos;t sell or share your data, run ads, or use advertising trackers.</li><li>We don&apos;t ask for your real name, photo or location.</li></ul></section>
      <section><h2>Safety checks</h2><p>Messages are checked automatically for signs that someone may be at risk, so we can offer help. Content that sounds urgent may be read by a trained moderator.</p></section>
      <section><h2>Your controls</h2><ul><li>Delete any chat or post at any time.</li><li>Download all your data from My space.</li><li>Delete your account, which removes your chats and lanterns permanently.</li></ul></section>
    </Policy>
  );
}
