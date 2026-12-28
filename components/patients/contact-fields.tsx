import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getText } from "@/lib/diary/form";
import type { ContactDetails } from "@/lib/diary/patients";

const NO_DETAILS: ContactDetails = { name: "", phone: "", dateOfBirth: "" };

type ContactFieldsProps = {
  /** A date of birth cannot be after this day. */
  today: string;
  details?: ContactDetails;
};

export function ContactFields({
  today,
  details = NO_DETAILS,
}: ContactFieldsProps) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="patient-name">Full name</FieldLabel>
        <Input
          id="patient-name"
          name="name"
          required
          maxLength={80}
          autoComplete="off"
          defaultValue={details.name}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="patient-phone">
          Mobile number, if they have one
        </FieldLabel>
        <Input
          id="patient-phone"
          name="phone"
          type="tel"
          autoComplete="off"
          defaultValue={details.phone}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="patient-birth">Date of birth, if known</FieldLabel>
        <Input
          id="patient-birth"
          name="birth"
          type="date"
          max={today}
          defaultValue={details.dateOfBirth}
        />
      </Field>
    </>
  );
}

export function readContactDetails(form: FormData): ContactDetails {
  return {
    name: getText(form, "name", 80),
    phone: getText(form, "phone"),
    dateOfBirth: getText(form, "birth"),
  };
}
