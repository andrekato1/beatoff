// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NewEditionRubric } from "./NewEditionRubric";

afterEach(cleanup);

describe("NewEditionRubric", () => {
  it("starts with the three default criteria and lets organizers edit, add, and remove them", () => {
    render(<NewEditionRubric />);
    expect((screen.getByLabelText("Category 1") as HTMLInputElement).value).toBe("Originality");
    expect((screen.getByLabelText("Category 2") as HTMLInputElement).value).toBe("Execution");
    expect((screen.getByLabelText("Category 3") as HTMLInputElement).value).toBe("Use of the theme");

    fireEvent.change(screen.getByLabelText("Category 1"), { target: { value: "Creativity" } });
    fireEvent.change(screen.getAllByLabelText("Description")[0], { target: { value: "Fresh ideas" } });
    fireEvent.change(screen.getAllByLabelText("Weight")[0], { target: { value: "1.4" } });
    expect((screen.getByLabelText("Category 1") as HTMLInputElement).value).toBe("Creativity");
    expect((screen.getAllByLabelText("Description")[0] as HTMLInputElement).value).toBe("Fresh ideas");
    expect((screen.getAllByLabelText("Weight")[0] as HTMLInputElement).value).toBe("1.4");

    fireEvent.click(screen.getByRole("button", { name: "Add criterion" }));
    expect(screen.getByLabelText("Category 4")).toBeTruthy();

    // Remove all four criteria to verify the empty message.
    for (let i = 0; i < 4; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Remove criterion 1" }));
    }
    expect(screen.getByText(/No criteria configured/)).toBeTruthy();
  });
});
