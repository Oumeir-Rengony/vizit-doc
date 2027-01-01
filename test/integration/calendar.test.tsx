import { act, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CalendarScreen } from "@/components/calendar/calendar-screen";
import { getDiary } from "@/lib/diary/store";

import { goTo } from "../support/fake-router";
import { renderScreen } from "../support/render-screen";
import { setScreenWidth } from "../support/screen-width";
import {
  ANNA,
  at,
  BEN,
  createAppointment,
  createConsultation,
  setNow,
  SOUTH_ID,
  startDiary,
  TODAY,
} from "../support/test-diary";

type User = ReturnType<typeof renderScreen>["user"];

const PHONE_WIDTH = 390;

beforeEach(() => {
  setNow(TODAY, "10:00");
  startDiary();
});

function findBooking(name: RegExp) {
  return screen.findByRole("button", { name });
}

function queryBooking(name: RegExp) {
  return screen.queryByRole("button", { name });
}

async function openForm(user: User, name: string) {
  await user.click(screen.getByRole("button", { name }));
  const form = await screen.findByRole("dialog", { name });
  return within(form);
}

async function typeTime(user: User, field: HTMLElement, time: string) {
  await user.clear(field);
  await user.type(field, time);
  await user.tab();
}

describe("adding a booking", () => {
  it("puts a new patient in the calendar, from now for 20 minutes", async () => {
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    expect(form.getByLabelText("Start time")).toHaveValue("10:00");
    expect(form.getByLabelText("End time")).toHaveValue("10:20");
    expect(form.getByLabelText("Fee, Rs")).toHaveValue(700);

    await user.type(form.getByLabelText("Patient's name"), "Dina Evans");
    await user.click(form.getByRole("button", { name: "Add booking" }));

    expect(await screen.findByText("Booking added")).toBeVisible();
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Add a booking" }),
      ).toBeNull();
    });
    // jsdom leaves out the space that a browser reads before "at".
    const booking = await findBooking(/^10:00 Dina Evans\s*at North Clinic/);
    expect(booking).toBeVisible();
  });

  it("books a patient who already has a record", async () => {
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    await user.type(form.getByLabelText("Patient's name"), "anna");
    await user.click(form.getByRole("button", { name: /Anna Bell/ }));
    await user.click(form.getByRole("button", { name: "Add booking" }));

    expect(await findBooking(/^10:00 Anna Bell/)).toBeVisible();
    expect(getDiary().patients).toHaveLength(3);
    expect(getDiary().appointments[0].patientId).toBe(ANNA.id);
  });

  it("adds a second patient with the same name only after asking", async () => {
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    await user.type(form.getByLabelText("Patient's name"), "ben carter");
    await user.click(form.getByRole("button", { name: "Add booking" }));
    expect(getDiary().appointments).toEqual([]);

    await user.click(
      form.getByRole("checkbox", { name: "No, this is someone else" }),
    );
    await user.click(form.getByRole("button", { name: "Add booking" }));

    expect(await findBooking(/^10:00 ben carter/)).toBeVisible();
    expect(getDiary().patients).toHaveLength(4);
    expect(getDiary().appointments[0].patientId).not.toBe(BEN.id);
  });

  it("uses the fee of the chosen visit, and keeps the length of the booking", async () => {
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    await user.selectOptions(form.getByLabelText("Visit"), "Follow-up");
    expect(form.getByLabelText("Fee, Rs")).toHaveValue(500);

    await typeTime(user, form.getByLabelText("End time"), "1045");
    await typeTime(user, form.getByLabelText("Start time"), "1430");
    expect(form.getByLabelText("End time")).toHaveValue("15:15");
  });

  it("says why a time is not free, and keeps what was typed", async () => {
    startDiary({ appointments: [createAppointment()] });
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    await user.type(form.getByLabelText("Patient's name"), "Dina Evans");
    await typeTime(user, form.getByLabelText("Start time"), "1040");
    await user.click(form.getByRole("button", { name: "Add booking" }));

    expect(form.getByRole("alert")).toHaveTextContent(
      "overlaps another booking",
    );
    expect(form.getByLabelText("Patient's name")).toHaveValue("Dina Evans");
    expect(getDiary().appointments).toHaveLength(1);

    await typeTime(user, form.getByLabelText("Start time"), "1100");
    expect(form.queryByRole("alert")).toBeNull();
    await user.click(form.getByRole("button", { name: "Add booking" }));
    expect(await findBooking(/^11:00 Dina Evans/)).toBeVisible();
  });

  it("can free blocked time from the form", async () => {
    startDiary({
      timeOff: [
        {
          id: 300,
          startsAt: at(TODAY, "10:00"),
          endsAt: at(TODAY, "11:00"),
          reason: "Dentist",
        },
      ],
    });
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    expect(form.getByText("You blocked this time")).toBeVisible();
    await user.click(form.getByRole("button", { name: "Remove blocked time" }));
    expect(form.queryByText("You blocked this time")).toBeNull();

    await user.type(form.getByLabelText("Patient's name"), "Dina Evans");
    await user.click(form.getByRole("button", { name: "Add booking" }));
    expect(await findBooking(/^10:00 Dina Evans/)).toBeVisible();
  });

  it("suggests the location of the visit before, and reminds to travel", async () => {
    startDiary({
      appointments: [
        createAppointment({
          locationId: SOUTH_ID,
          startsAt: at(TODAY, "09:30"),
          endsAt: at(TODAY, "09:50"),
          status: "completed",
        }),
      ],
    });
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Add a booking");

    expect(form.getByLabelText("Location")).toHaveDisplayValue("South Clinic");
    await user.selectOptions(form.getByLabelText("Location"), "North Clinic");
    expect(form.getByText("Leave time to travel")).toBeVisible();
    expect(
      form.getByText(
        "Your previous consultation ends at 09:50 at South Clinic.",
      ),
    ).toBeVisible();
  });
});

describe("a visit from arrival to the end", () => {
  it("unlocks the notes on arrival and locks them when finished", async () => {
    startDiary({ appointments: [createAppointment()] });
    const { user } = renderScreen(<CalendarScreen />);

    await user.click(await findBooking(/^10:30 Anna Bell/));
    const details = within(await screen.findByRole("dialog"));
    expect(details.getByText("Allergy: Penicillin")).toBeVisible();
    expect(details.getByLabelText("Issue")).toHaveAttribute("readonly");

    await user.click(details.getByRole("button", { name: "Mark as arrived" }));
    expect(screen.getByText(/1 waiting/)).toBeVisible();
    await user.type(details.getByLabelText("Issue"), "Sore throat");
    await user.click(details.getByRole("button", { name: "Finish visit" }));

    expect(details.getByText("This visit is finished")).toBeVisible();
    expect(details.getByLabelText("Issue")).toHaveValue("Sore throat");
    expect(details.getByLabelText("Issue")).toHaveAttribute("readonly");

    await user.click(details.getByRole("button", { name: "Undo" }));
    await user.click(details.getByRole("button", { name: "Mark as arrived" }));
    expect(details.getByLabelText("Issue")).not.toHaveAttribute("readonly");
    expect(details.getByLabelText("Issue")).toHaveValue("Sore throat");
  });

  it("keeps a visit of an earlier day locked", async () => {
    setNow("2026-03-12", "09:00");
    startDiary({
      appointments: [createAppointment({ status: "completed" })],
      consultations: [createConsultation()],
    });
    const { user } = renderScreen(<CalendarScreen />);

    await user.click(await findBooking(/^10:30 Anna Bell/));
    const details = within(await screen.findByRole("dialog"));
    expect(details.getByLabelText("Issue")).toHaveAttribute("readonly");
    expect(details.queryByRole("button")).toBeNull();
  });

  it("asks whether the patient came once the start time passes", async () => {
    startDiary({ appointments: [createAppointment()] });
    vi.useFakeTimers({
      toFake: ["Date", "setInterval", "clearInterval"],
      now: at(TODAY, "10:29"),
    });
    renderScreen(<CalendarScreen />);
    expect(screen.getByText(/0 waiting, 1 still to come/)).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText(/0 waiting, 1 not arrived/)).toBeVisible();
  });
});

describe("changing a booking", () => {
  it("moves it to another time", async () => {
    startDiary({ appointments: [createAppointment()] });
    const { user } = renderScreen(<CalendarScreen />);

    await user.click(await findBooking(/^10:30 Anna Bell/));
    await user.click(await findBooking(/^Edit booking for Anna Bell/));
    const form = within(
      await screen.findByRole("dialog", { name: "Edit booking" }),
    );
    await typeTime(user, form.getByLabelText("Start time"), "1500");
    await user.click(form.getByRole("button", { name: "Save booking" }));

    expect(await findBooking(/^15:00 Anna Bell/)).toBeVisible();
    expect(queryBooking(/^10:30 Anna Bell/)).toBeNull();
  });

  it("cancels only after confirming", async () => {
    startDiary({ appointments: [createAppointment()] });
    const { user } = renderScreen(<CalendarScreen />);

    await user.click(await findBooking(/^10:30 Anna Bell/));
    await user.click(await findBooking(/^Cancel booking$/));
    const question = within(await screen.findByRole("alertdialog"));
    const keepButton = question.getByRole("button", { name: "Keep booking" });
    // Pressed before it has the focus, it would close the details as well.
    await waitFor(() => expect(keepButton).toHaveFocus());
    await user.click(keepButton);
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });
    expect(getDiary().appointments[0].status).toBe("booked");

    await user.click(await findBooking(/^Cancel booking$/));
    const secondQuestion = within(await screen.findByRole("alertdialog"));
    await user.click(
      secondQuestion.getByRole("button", { name: "Cancel booking" }),
    );
    expect(await screen.findByText("Booking cancelled")).toBeVisible();
    await waitFor(() => {
      expect(queryBooking(/^10:30 Anna Bell/)).toBeNull();
    });
  });
});

describe("blocking time", () => {
  it("shows the blocked time, and removes it again", async () => {
    const { user } = renderScreen(<CalendarScreen />);
    const form = await openForm(user, "Block time");

    await typeTime(user, form.getByLabelText("From"), "14");
    await typeTime(user, form.getByLabelText("To"), "15");
    await user.type(form.getByLabelText(/Reason/), "Dentist");
    await user.click(form.getByRole("button", { name: "Block time" }));

    const list = await screen.findByRole("region", {
      name: "Blocked time this week",
    });
    expect(list).toHaveTextContent(
      "Wednesday 11 March, 14:00 to 15:00. Dentist",
    );

    await user.click(
      within(list).getByRole("button", { name: /^Remove blocked time/ }),
    );
    expect(screen.queryByText(/Dentist/)).toBeNull();
  });
});

describe("what the calendar shows", () => {
  const nextWednesday = createAppointment({
    id: 102,
    patientId: BEN.id,
    startsAt: at("2026-03-18", "09:00"),
    endsAt: at("2026-03-18", "09:20"),
  });

  it("goes from week to week and back to today", async () => {
    startDiary({ appointments: [createAppointment(), nextWednesday] });
    const { user } = renderScreen(<CalendarScreen />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "9 to 15 March 2026",
    );
    expect(queryBooking(/Ben Carter/)).toBeNull();

    await user.click(screen.getByRole("link", { name: "Next week" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "16 to 22 March 2026",
    );
    expect(queryBooking(/Ben Carter/)).toBeVisible();
    expect(queryBooking(/Anna Bell/)).toBeNull();

    await user.click(screen.getByRole("link", { name: "Today" }));
    expect(queryBooking(/Anna Bell/)).toBeVisible();
  });

  it("shows one day at a time on a phone", () => {
    setScreenWidth(PHONE_WIDTH);
    startDiary({
      appointments: [
        createAppointment(),
        createAppointment({
          id: 102,
          patientId: BEN.id,
          startsAt: at("2026-03-12", "09:00"),
          endsAt: at("2026-03-12", "09:20"),
        }),
      ],
    });
    renderScreen(<CalendarScreen />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Wednesday 11 March",
    );
    expect(queryBooking(/Anna Bell/)).toBeVisible();
    expect(queryBooking(/Ben Carter/)).toBeNull();
  });

  it("hides who is booked at another location, but not that it is busy", async () => {
    startDiary({ appointments: [createAppointment()] });
    const { user } = renderScreen(<CalendarScreen />);

    await user.selectOptions(
      screen.getByLabelText("Filter by location"),
      "South Clinic, SC",
    );

    expect(queryBooking(/Anna Bell/)).toBeNull();
    expect(screen.getByText(/10:30 Busy/)).toBeVisible();
  });

  it.each([
    { time: "05:40", when: "before the first hour", edgeLabel: "7:00" },
    { time: "10:24", when: "during the day", edgeLabel: null },
    { time: "21:15", when: "after the last hour", edgeLabel: "20:00" },
  ])("shows the current time $when", ({ time, edgeLabel }) => {
    setNow(TODAY, time);
    renderScreen(<CalendarScreen />);
    const calendar = within(
      screen.getByRole("region", { name: "Week calendar" }),
    );

    expect(calendar.getByText(time)).toHaveTextContent(`Now ${time}`);
    for (const label of ["7:00", "20:00"]) {
      const count = label === edgeLabel ? 1 : 0;
      expect(calendar.queryAllByText(label)).toHaveLength(count);
    }
  });

  it("does not show the current time in another week", () => {
    goTo("/?day=2026-03-18");
    renderScreen(<CalendarScreen />);
    expect(screen.queryByText("10:00", { ignore: "span" })).toBeNull();
  });

  it("opens today when the address has no valid day", () => {
    goTo("/?day=someday");
    renderScreen(<CalendarScreen />);
    expect(screen.getByText("This week")).toBeVisible();
  });
});
