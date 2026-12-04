// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FormCombobox, type ComboboxOption } from "./combobox";

afterEach(cleanup);

const PEOPLE: ComboboxOption[] = [
  { value: "p1", label: "Erikk", meta: "@erikk" },
  { value: "p2", label: "Dragincody", meta: "name only" },
  { value: "p3", label: "Xavier" },
];

describe("FormCombobox", () => {
  it("filters by label and meta, selects an option, and submits its value in FormData", () => {
    const { container } = render(
      <form>
        <label htmlFor="who">Credit</label>
        <FormCombobox id="who" name="from" options={PEOPLE} placeholder="Search people…" required />
      </form>,
    );

    const input = screen.getByRole("combobox", { name: "Credit" }) as HTMLInputElement;
    expect(input.placeholder).toBe("Search people…");

    // Open via trigger and check all items appear.
    fireEvent.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.getByRole("option", { name: /Erikk/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /Dragincody/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Xavier" })).toBeTruthy();

    // Filter by @username (meta).
    fireEvent.change(input, { target: { value: "@erikk" } });
    expect(screen.getByRole("option", { name: /Erikk/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Dragincody/ })).toBeNull();

    // Filter to zero matches shows the empty message.
    fireEvent.change(input, { target: { value: "zzzzz" } });
    expect(screen.getByText("No matches found.")).toBeTruthy();

    // Empty query matches all again, then pick Dragincody.
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(screen.getByRole("option", { name: /Dragincody/ }));
    expect(input.value).toBe("Dragincody");
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("from")).toBe("p2");

    // Clear resets the selected value.
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(input.value).toBe("");
    expect(new FormData(form).get("from")).toBe("");
  });

  it("supports defaultValue when found or missing", () => {
    const { container, rerender } = render(
      <form>
        <FormCombobox name="entryId" options={PEOPLE} defaultValue="p1" ariaLabel="Entry" />
      </form>,
    );
    expect((screen.getByRole("combobox", { name: "Entry" }) as HTMLInputElement).value).toBe("Erikk");
    expect(new FormData(container.querySelector("form")!).get("entryId")).toBe("p1");

    rerender(
      <form>
        <FormCombobox key="missing" name="entryId" options={PEOPLE} defaultValue="nope" ariaLabel="Entry" />
      </form>,
    );
    expect((screen.getByRole("combobox", { name: "Entry" }) as HTMLInputElement).value).toBe("");
  });
});
