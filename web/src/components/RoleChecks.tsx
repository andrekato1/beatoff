import { MEMBER_ROLES } from "@/lib/roles";

/** Checkboxes for the member roles, in a labelled fieldset. */
export function RoleChecks({
  name = "roles",
  selected = [],
  legend,
}: {
  name?: string;
  selected?: string[];
  legend: string;
}) {
  return (
    <fieldset className="fieldset">
      <legend>{legend}</legend>
      <div className="checks">
        {MEMBER_ROLES.map((r) => (
          <label className="check" key={r}>
            <input type="checkbox" name={name} value={r} defaultChecked={selected.includes(r)} />
            {r}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
