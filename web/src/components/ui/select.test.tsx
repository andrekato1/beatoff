// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FormSelect } from "./select";

afterEach(cleanup);

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "hidden", label: "Hidden" },
  { value: "disqualified", label: "Disqualified" },
];

describe("FormSelect", () => {
  it("renders the default label, lets the user pick another option, and submits its value in FormData", () => {
    const { container } = render(
      <form>
        <FormSelect name="status" options={STATUSES} defaultValue="hidden" ariaLabel="Status of Song B" />
      </form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Status of Song B" });
    expect(trigger.textContent).toContain("Hidden");
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("status")).toBe("hidden");

    fireEvent.click(trigger);
    const option = screen.getByRole("option", { name: "Disqualified" });
    fireEvent.pointerDown(option);
    fireEvent.pointerUp(option);
    fireEvent.click(option);
    expect(trigger.textContent).toContain("Disqualified");
    expect(new FormData(form).get("status")).toBe("disqualified");
  });
});
