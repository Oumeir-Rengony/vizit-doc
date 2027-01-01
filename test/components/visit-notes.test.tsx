import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { FeeField, getFeeId } from "@/components/bookings/visit-notes/fee-field";
import {
  getNoteId,
  NoteField,
} from "@/components/bookings/visit-notes/note-field";
import { getDiary, useDiary } from "@/lib/diary/store";

import {
  createAppointment,
  createConsultation,
  setNow,
  startDiary,
  TODAY,
} from "../support/test-diary";

beforeEach(() => {
  setNow(TODAY, "10:35");
});

/** Passes on what is saved, as the calendar does. */
function SavedFeeField({ isLocked }: { isLocked: boolean }) {
  const [appointment] = useDiary().appointments;
  return (
    <>
      <label htmlFor={getFeeId(appointment.id)}>Fee</label>
      <FeeField appointment={appointment} isLocked={isLocked} />
    </>
  );
}

function SavedIssueField({ isLocked }: { isLocked: boolean }) {
  const [consultation = null] = useDiary().consultations;
  return (
    <>
      <label htmlFor={getNoteId(101, "issue")}>Issue</label>
      <NoteField
        appointmentId={101}
        name="issue"
        placeholder="What they came for"
        consultation={consultation}
        isLocked={isLocked}
      />
    </>
  );
}

describe("FeeField", () => {
  it("saves each valid fee, and goes back to it after an invalid one", async () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });
    const user = userEvent.setup();
    render(<SavedFeeField isLocked={false} />);
    const field = screen.getByLabelText("Fee");

    await user.clear(field);
    expect(field).toBeInvalid();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter the fee");

    await user.type(field, "900");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(getDiary().appointments[0].feeInRupees).toBe(900);

    await user.clear(field);
    await user.tab();
    expect(field).toHaveValue(900);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("cannot be typed in while it is locked", async () => {
    startDiary({ appointments: [createAppointment({ status: "completed" })] });
    const user = userEvent.setup();
    render(<SavedFeeField isLocked />);

    await user.type(screen.getByLabelText("Fee"), "5");
    expect(screen.getByLabelText("Fee")).toHaveValue(700);
  });
});

describe("NoteField", () => {
  it("keeps a space that is being typed, and saves the text", async () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });
    const user = userEvent.setup();
    render(<SavedIssueField isLocked={false} />);

    await user.type(screen.getByLabelText("Issue"), "Sore throat");

    expect(screen.getByLabelText("Issue")).toHaveValue("Sore throat");
    expect(getDiary().consultations[0].issue).toBe("Sore throat");
  });

  it("shows the text but cannot be typed in while it is locked", async () => {
    startDiary({
      appointments: [createAppointment({ status: "completed" })],
      consultations: [createConsultation()],
    });
    const user = userEvent.setup();
    render(<SavedIssueField isLocked />);

    await user.type(screen.getByLabelText("Issue"), "!");
    expect(screen.getByLabelText("Issue")).toHaveValue("Cough");
  });
});
