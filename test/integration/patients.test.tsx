import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { PatientsScreen } from "@/components/patients/patients-screen";
import { RecordScreen } from "@/components/patients/record-screen";
import { getDiary } from "@/lib/diary/store";

import { getAddress, goTo } from "../support/fake-router";
import { renderScreen } from "../support/render-screen";
import {
  ANNA,
  at,
  BEN,
  createAppointment,
  createConsultation,
  setNow,
  startDiary,
  TODAY,
} from "../support/test-diary";

beforeEach(() => {
  setNow(TODAY, "10:35");
  startDiary();
});

describe("the list of patients", () => {
  it("finds a patient, and shows everyone again", async () => {
    const { user } = renderScreen(<PatientsScreen />);
    const search = screen.getByRole("searchbox");
    expect(screen.getByText("3 patients.")).toBeVisible();

    await user.type(search, "chloe");
    expect(screen.getByText("1 patient found.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Chloé Durand" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Anna Bell" })).toBeNull();

    await user.type(search, "zz");
    expect(screen.getByText("Nobody matches “chloezz”")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Show everyone" }));
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("shows allergies and when each patient was seen", () => {
    startDiary({
      appointments: [
        createAppointment({
          status: "completed",
          startsAt: at("2026-03-02", "09:00"),
        }),
        createAppointment({ id: 102, startsAt: at("2026-03-20", "09:00") }),
      ],
    });
    renderScreen(<PatientsScreen />);

    const [anna, ben] = screen.getAllByRole("listitem");
    expect(anna).toHaveTextContent("Allergy: Penicillin");
    expect(anna).toHaveTextContent("Last seen 2 Mar 2026");
    expect(anna).toHaveTextContent("Next visit 20 Mar 2026");
    expect(ben).toHaveTextContent("Not seen yet");
  });

  it("adds a patient with a first consultation, and opens the record", async () => {
    const { user } = renderScreen(<PatientsScreen />);
    await user.click(screen.getByRole("button", { name: "Add a patient" }));
    const form = within(await screen.findByRole("dialog"));

    await user.type(form.getByLabelText("Full name"), "Dina Evans");
    await user.type(form.getByLabelText(/Mobile number/), "123");
    await user.type(form.getByLabelText("Issue"), "Headache");
    await user.click(form.getByRole("button", { name: "Add patient" }));
    expect(form.getByRole("alert")).toHaveTextContent("valid mobile number");
    expect(getDiary().patients).toHaveLength(3);

    await user.clear(form.getByLabelText(/Mobile number/));
    await user.type(form.getByLabelText(/Mobile number/), "5999 1234");
    await user.click(form.getByRole("button", { name: "Add patient" }));

    const added = getDiary().patients.at(-1);
    expect(added?.phone).toBe("+23059991234");
    expect(getDiary().consultations[0].issue).toBe("Headache");
    expect(getAddress()).toBe(`/patients/record?id=${added?.id}`);
  });
});

describe("the record of a patient", () => {
  it("says so when the patient does not exist", () => {
    goTo("/patients/record?id=999");
    renderScreen(<RecordScreen />);
    expect(
      screen.getByText("There is no patient at this address"),
    ).toBeVisible();
  });

  it("does not save allergies without saying which", async () => {
    goTo(`/patients/record?id=${BEN.id}`);
    const { user } = renderScreen(<RecordScreen />);
    expect(screen.getByText("Not asked yet")).toBeVisible();

    await user.click(screen.getByRole("button", { name: /^Edit allergies/ }));
    const form = within(await screen.findByRole("dialog"));
    await user.click(form.getByRole("radio", { name: "Has allergies" }));
    await user.click(
      form.getByRole("button", { name: "Save medical summary" }),
    );
    expect(form.getByRole("alert")).toHaveTextContent(
      "Write what they are allergic to",
    );
    expect(getDiary().patients[1].allergies).toBeNull();

    await user.type(
      form.getByLabelText("What they are allergic to"),
      "Peanuts",
    );
    await user.click(
      form.getByRole("button", { name: "Save medical summary" }),
    );
    expect(await screen.findByText("Medical summary saved")).toBeVisible();
    expect(getDiary().patients[1].allergies).toBe("Peanuts");
  });

  it("writes up the visit that the link points to", async () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });
    goTo(`/patients/record?id=${ANNA.id}&visit=101`);
    const { user } = renderScreen(<RecordScreen />);

    await user.click(screen.getByRole("button", { name: "Save consultation" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Fill in the issue");

    await user.type(screen.getByLabelText("Issue"), "Cough");
    await user.clear(screen.getByLabelText("Fee, Rs"));
    await user.type(screen.getByLabelText("Fee, Rs"), "1250");
    await user.click(screen.getByRole("button", { name: "Save consultation" }));

    expect(await screen.findByText("Consultation saved")).toBeVisible();
    expect(screen.getByText("Cough")).toBeVisible();
    expect(screen.getByText("Rs 1,250")).toBeVisible();
  });

  it("deletes today's consultation only after confirming", async () => {
    startDiary({
      consultations: [createConsultation({ appointmentId: null })],
    });
    goTo(`/patients/record?id=${ANNA.id}`);
    const { user } = renderScreen(<RecordScreen />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    const question = within(await screen.findByRole("alertdialog"));
    expect(getDiary().consultations).toHaveLength(1);
    await user.click(
      question.getByRole("button", { name: "Delete consultation" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Nothing here yet")).toBeVisible();
    });
  });

  it("shows older consultations without a way to change them", () => {
    startDiary({
      consultations: [
        createConsultation({
          appointmentId: null,
          createdAt: at("2026-03-10", "09:00"),
        }),
      ],
    });
    goTo(`/patients/record?id=${ANNA.id}`);
    renderScreen(<RecordScreen />);

    expect(screen.getByText("Cough")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });
});
