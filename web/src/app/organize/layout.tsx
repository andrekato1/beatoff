import Link from "next/link";
import { requireOrganizer } from "@/lib/auth";

export const metadata = { title: { default: "Organize", template: "%s · Organize · Beatoff" } };

export default async function OrganizeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOrganizer();
  return (
    <div className="page wrap">
      <nav className="org-nav" aria-label="Organizer" style={{ marginTop: 0, marginBottom: 28 }}>
        <Link href="/organize">Editions</Link>
        <Link href="/organize/people">People</Link>
        {user.siteRole === "owner" && <Link href="/organize/team">Organizers</Link>}
        <Link href="/organize/audit">Audit log</Link>
      </nav>
      {children}
    </div>
  );
}
