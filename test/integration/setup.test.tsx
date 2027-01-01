import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { CalendarScreen } from "@/components/calendar/calendar-screen";
import { SetupScreen } from "@/components/setup/setup-screen";
import { getDiary } from "@/lib/diary/store";

import { renderScreen } from "../support/render-screen";
import { setNow, startDiary, TODAY } from "../support/test-diary";

beforeEach(() => {
  setNow(TODAY, "10:00");
  startDiary();
});

describe("setup", () => {
  it("offers a new visit and its fee when adding a booking", async () => {
    const setup = renderScreen(<SetupScreen />);
    await setup.user.type(screen.getByLabelText("New visit"), "Vaccine");
    const addButton = screen.getByRole("button", { name: "Add visit" });
    const row = within(
      screen.getByRole("listitem", {
        name: (_name, element) => element.contains(addButton),
      }),
    );
    await setup.user.type(row.getByLabelText("Fee, Rs"), "300");
    await setup.user.click(addButton);
    expect(await screen.findByText("Vaccine added")).toBeVisible();
    expect(screen.getByLabelText("New visit")).toHaveValue("");
    setup.unmount();

    const { user } = renderScreen(<CalendarScreen />);
    await user.click(screen.getByRole("button", { name: "Add a booking" }));
    const form = within(await screen.findByRole("dialog"));
    await user.selectOptions(form.getByLabelText("Visit"), "Vaccine");
    expect(form.getByLabelText("Fee, Rs")).toHaveValue(300);
  });

  it("refuses a location with a short name that is taken", async () => {
    const { user } = renderScreen(<SetupScreen />);
    await user.click(screen.getByRole("button", { name: "Add a location" }));
    const form = within(await screen.findByRole("dialog"));

    await user.type(form.getByLabelText("Name"), "East Clinic");
    await user.type(form.getByLabelText("Short name"), "nc");
    await user.type(form.getByLabelText("Address"), "3 East Road");
    await user.click(form.getByRole("button", { name: "Add location" }));
    expect(form.getByRole("alert")).toHaveTextContent("has that short name");

    await user.clear(form.getByLabelText("Short name"));
    await user.type(form.getByLabelText("Short name"), "EC");
    await user.click(form.getByRole("button", { name: "Add location" }));
    expect(await screen.findByText("Location added")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Edit East Clinic", hidden: true }),
    ).toBeInTheDocument();
  });

  it("removes a location and its hours after confirming", async () => {
    const { user } = renderScreen(<SetupScreen />);
    await user.click(
      screen.getByRole("button", { name: "Remove North Clinic" }),
    );
    const question = within(await screen.findByRole("alertdialog"));
    await user.click(question.getByRole("button", { name: "Remove location" }));

    await waitFor(() => {
      expect(screen.getByText(/No weekly hours yet/)).toBeVisible();
    });
    expect(
      screen.queryByRole("button", { name: "Edit North Clinic" }),
    ).toBeNull();
  });

  it("changes the same hours on every day at once", async () => {
    const { user } = renderScreen(<SetupScreen />);
    await user.click(
      screen.getByRole("button", { name: "Edit Monday, 09:00 to 17:00" }),
    );
    const form = within(await screen.findByRole("dialog"));

    await user.click(form.getByRole("checkbox", { name: /^Also change/ }));
    const start = form.getByLabelText("From");
    await user.clear(start);
    await user.type(start, "0830");
    await user.tab();
    await user.click(form.getByRole("button", { name: "Save hours" }));

    expect(await screen.findByText("Weekly hours saved")).toBeVisible();
    const starts = getDiary().workingHours.map((hours) => hours.start);
    expect(starts).toEqual(["08:30", "08:30", "08:30", "08:30", "08:30"]);
  });
});
