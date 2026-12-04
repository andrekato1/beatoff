import { NavLink } from "@/components/NavLink";
import { requireOrganizer } from "@/lib/auth";

export const metadata = { title: { default: "Organize", template: "%s · Organize · Beatoff" } };

export default async function OrganizeLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOrganizer();
  return (
    <div className="page wrap">
      <nav className="org-nav" aria-label="Organizer" style={{ marginTop: 0, marginBottom: 28 }}>
        <NavLink href="/organize" exact alsoMatchPrefix="/organize/editions">
          Editions
        </NavLink>
        <NavLink href="/organize/people">People</NavLink>
        {user.siteRole === "owner" && <NavLink href="/organize/team">Organizers</NavLink>}
        <NavLink href="/organize/export">Export</NavLink>
        <NavLink href="/organize/audit">Audit log</NavLink>
      </nav>
      {children}
    </div>
  );
}
