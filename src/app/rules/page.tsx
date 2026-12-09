import { Policy } from "@/components/Policy";
export const metadata = { title: "Community rules" };
export default function Rules() {
  return (
    <Policy title="Community rules" lead="Quip only works if everyone feels safe enough to be honest. These rules keep it that way.">
      <section><h2>Be kind, or be quiet</h2><ul><li>Reply the way you&apos;d want someone to reply to you on your worst day.</li><li>No mocking, judging, lecturing or arguing about someone&apos;s feelings.</li></ul></section>
      <section><h2>Keep everyone anonymous</h2><ul><li>Don&apos;t share names, contact details, locations or social handles, yours or anyone else&apos;s.</li><li>Don&apos;t try to work out who someone is, or move conversations off Quip.</li></ul></section>
      <section><h2>No harm</h2><ul><li>No content that encourages self-harm, suicide, disordered eating or violence.</li><li>No hate, harassment, sexual content, or anything involving minors.</li><li>No selling, recruiting, spam or medical claims.</li></ul></section>
      <section><h2>If someone may be at risk</h2><p>Report it with &ldquo;Someone may be at risk&rdquo;. Those reports go to the front of the queue. Don&apos;t try to handle a crisis alone.</p></section>
      <section><h2>What happens when rules are broken</h2><p>Moderators may hide or remove content and, for serious or repeated issues, pause an account. Every action is logged, and you can appeal from My space. A different moderator reviews each appeal.</p></section>
    </Policy>
  );
}
