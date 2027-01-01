import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { PatientPicker } from "@/components/bookings/patient-picker";

import { ANNA, startDiary } from "../support/test-diary";

function renderPicker() {
  const { container } = render(
    <form>
      <PatientPicker />
    </form>,
  );
  const form = container.querySelector("form");
  if (!form) throw new Error("The form is missing.");

  return { user: userEvent.setup(), form };
}

function getNameField() {
  return screen.getByRole("textbox", { name: "Patient's name" });
}

beforeEach(() => {
  startDiary();
});

describe("PatientPicker", () => {
  it("suggests patients from the second letter", async () => {
    const { user } = renderPicker();

    await user.type(getNameField(), "a");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    await user.type(getNameField(), "n");
    const suggestion = screen.getByRole("button", { name: /Anna Bell/ });
    expect(suggestion).toHaveTextContent("Born 14 May 1984, +23057123456");
  });

  it("sends the ID of the picked patient, until it is changed", async () => {
    const { user, form } = renderPicker();

    await user.type(getNameField(), "anna");
    await user.click(screen.getByRole("button", { name: /Anna Bell/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Anna Bell");
    expect(new FormData(form).get("patient")).toBe(String(ANNA.id));

    await user.click(screen.getByRole("button", { name: "Change" }));
    expect(getNameField()).toHaveValue("");
    expect(new FormData(form).get("patient")).toBeNull();
  });

  it("blocks the form on a taken name until the doctor answers", async () => {
    const { user, form } = renderPicker();

    await user.type(getNameField(), "anna bell");
    expect(screen.getByText("Is this the same Anna Bell?")).toBeVisible();
    expect(form.checkValidity()).toBe(false);

    await user.click(
      screen.getByRole("checkbox", { name: "No, this is someone else" }),
    );
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get("someone-else")).toBe("yes");
  });

  it("asks again when the name changes to another taken name", async () => {
    const { user, form } = renderPicker();

    await user.type(getNameField(), "anna bell");
    await user.click(screen.getByRole("checkbox"));
    await user.clear(getNameField());
    await user.type(getNameField(), "ben carter");

    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(form.checkValidity()).toBe(false);
  });
});
