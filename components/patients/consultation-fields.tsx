import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { getText } from "@/lib/diary/form";
import type { ConsultationDetails } from "@/lib/diary/types";

export const MAX_LENGTH = 2000;
const NO_DETAILS: ConsultationDetails = {
  issue: "",
  diagnosis: "",
  medication: "",
};

type ConsultationFieldsProps = {
  /** Keeps the field IDs unique when several forms are open. */
  idPrefix: string;
  details?: ConsultationDetails;
};

/** The three things written down each time the doctor sees a patient. */
export function ConsultationFields({
  idPrefix,
  details = NO_DETAILS,
}: ConsultationFieldsProps) {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-issue`}>Issue</FieldLabel>
        <Textarea
          id={`${idPrefix}-issue`}
          name="issue"
          maxLength={MAX_LENGTH}
          defaultValue={details.issue}
          placeholder="What the patient came for"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-diagnosis`}>Diagnosis</FieldLabel>
        <Textarea
          id={`${idPrefix}-diagnosis`}
          name="diagnosis"
          maxLength={MAX_LENGTH}
          defaultValue={details.diagnosis}
          placeholder="What you found"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-medication`}>
          Medication given
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-medication`}
          name="medication"
          maxLength={MAX_LENGTH}
          defaultValue={details.medication}
          placeholder="Name, dose, how often, how long"
        />
      </Field>
    </FieldGroup>
  );
}

export function readConsultation(form: FormData): ConsultationDetails {
  return {
    issue: getText(form, "issue", MAX_LENGTH),
    diagnosis: getText(form, "diagnosis", MAX_LENGTH),
    medication: getText(form, "medication", MAX_LENGTH),
  };
}
