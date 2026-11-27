import { describe, expect, it } from "vitest";
import { MEMBER_ROLES, formatRoles } from "./roles";

describe("formatRoles", () => {
  it("joins roles and capitalizes the first", () => {
    expect(formatRoles(["guitar", "vocals"])).toBe("Guitar, vocals");
    expect(formatRoles(["mix"])).toBe("Mix");
  });
  it("is empty with no roles", () => {
    expect(formatRoles([])).toBe("");
  });
  it("covers the exempt defaults", () => {
    expect(MEMBER_ROLES).toEqual(expect.arrayContaining(["vocals", "drums"]));
  });
});
