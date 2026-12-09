import { ComfortSettings } from "@/components/ComfortSettings";
import { PageHeader } from "@/components/ui";
export const metadata = { title: "Comfort settings" };
export default function Comfort() {
  return (
    <div className="wrap reading pb-16">
      <PageHeader title="Comfort settings" lead="Make Quip easier on your eyes and mind. Saved on this device only." />
      <ComfortSettings />
    </div>
  );
}
