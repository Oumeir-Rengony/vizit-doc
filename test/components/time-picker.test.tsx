import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TimePicker } from "@/components/app/time-picker";

function renderPicker(onlyFiveMinuteSteps: boolean) {
  const handleChange = vi.fn();
  render(
    <>
      <label htmlFor="start">Start time</label>
      <TimePicker
        id="start"
        defaultValue="09:00"
        onlyFiveMinuteSteps={onlyFiveMinuteSteps}
        onValueChange={handleChange}
      />
    </>,
  );
  const field = screen.getByRole("combobox", { name: "Start time" });
  return { field, handleChange, user: userEvent.setup() };
}

describe("TimePicker", () => {
  it("accepts a typed time when the field is left", async () => {
    const { field, handleChange, user } = renderPicker(true);

    await user.clear(field);
    await user.type(field, "1435");
    await user.tab();

    expect(field).toHaveValue("14:35");
    expect(handleChange).toHaveBeenCalledExactlyOnceWith("14:35");
  });

  it("picks a time from the list", async () => {
    const { field, handleChange, user } = renderPicker(false);

    await user.clear(field);
    await user.type(field, "17");
    await user.click(await screen.findByRole("option", { name: "17:15" }));

    expect(field).toHaveValue("17:15");
    expect(handleChange).toHaveBeenCalledExactlyOnceWith("17:15");
  });

  it("marks a time between the five-minute steps as invalid", async () => {
    const { field, handleChange, user } = renderPicker(true);

    await user.clear(field);
    await user.type(field, "9:07");
    await user.tab();

    expect(field).toHaveValue("9:07");
    expect(field).toBeInvalid();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("accepts any minute when the steps are not limited", async () => {
    const { field, handleChange, user } = renderPicker(false);

    await user.clear(field);
    await user.type(field, "9:07");
    await user.tab();

    expect(field).toHaveValue("09:07");
    expect(handleChange).toHaveBeenCalledExactlyOnceWith("09:07");
  });
});
