"use client";

import { type KeyboardEvent, useState } from "react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { addMinutes, isStartOfTime, parseTypedTime } from "@/lib/diary/time";

const MINUTES_IN_DAY = 24 * 60;
const TIMES_EVERY_5_MINUTES = listTimes(5);
const TIMES_EVERY_15_MINUTES = listTimes(15);

const ANY_TIME_PATTERN = "([01][0-9]|2[0-3]):[0-5][0-9]";
const FIVE_MINUTE_PATTERN = "([01][0-9]|2[0-3]):[0-5][05]";

type TimePickerProps = {
  /** For the label of the field. */
  id: string;
  /** Adds the time to the form data, such as "09:30". */
  name?: string;
  /** The time, when the form keeps it. Otherwise use defaultValue. */
  value?: string;
  defaultValue?: string;
  /** Lists every five minutes and accepts nothing in between. */
  onlyFiveMinuteSteps?: boolean;
  /** Called with whole times only, never with half-typed text. */
  onValueChange?: (timeOfDay: string) => void;
};

/** A required time, to pick from a list or to type, such as 930 or 9:30. */
export function TimePicker({
  id,
  name,
  value,
  defaultValue = "",
  onlyFiveMinuteSteps = false,
  onValueChange,
}: TimePickerProps) {
  const [ownTime, setOwnTime] = useState(defaultValue);
  // What is being typed. Null when the field shows the chosen time.
  const [draft, setDraft] = useState<string | null>(null);
  const timeOfDay = value ?? ownTime;

  const typedTime = draft === null ? null : parseTypedTime(draft);
  const isTypedTimeAllowed =
    typedTime !== null &&
    (!onlyFiveMinuteSteps || TIMES_EVERY_5_MINUTES.includes(typedTime));

  // A time between the steps, such as 09:07, is listed once it is in use.
  const options = new Set(
    onlyFiveMinuteSteps ? TIMES_EVERY_5_MINUTES : TIMES_EVERY_15_MINUTES,
  );
  if (timeOfDay !== "") options.add(timeOfDay);
  if (isTypedTimeAllowed) options.add(typedTime);
  const sortedOptions = [...options].sort();

  function handlePick(newTime: string) {
    setDraft(null);
    setOwnTime(newTime);
    if (newTime !== timeOfDay) {
      onValueChange?.(newTime);
    }
  }

  // Unclear text stays in the field, where the browser points it out.
  function acceptTypedTime() {
    if (isTypedTimeAllowed) {
      handlePick(typedTime);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      acceptTypedTime();
    }
  }

  return (
    <Combobox
      items={sortedOptions}
      value={timeOfDay === "" ? null : timeOfDay}
      onValueChange={(newTime) => {
        // Null while the field is being emptied to type another time.
        if (newTime !== null) handlePick(newTime);
      }}
      inputValue={draft ?? timeOfDay}
      onInputValueChange={(text, { reason }) => {
        if (reason === "input-change") setDraft(text);
      }}
      filter={(option, text) => isStartOfTime(text, option)}
      autoHighlight
    >
      <ComboboxInput
        id={id}
        name={name}
        required
        inputMode="numeric"
        autoComplete="off"
        placeholder="Pick or type"
        pattern={onlyFiveMinuteSteps ? FIVE_MINUTE_PATTERN : ANY_TIME_PATTERN}
        title={
          onlyFiveMinuteSteps
            ? "A time in steps of five minutes, such as 09:35"
            : "A time, such as 09:30"
        }
        // Typing then replaces the time, as in a time field of the browser. The
        // browser would otherwise clear the selection when the field is pressed.
        onMouseUp={(event) => {
          event.preventDefault();
          event.currentTarget.select();
        }}
        onBlur={acceptTypedTime}
        onKeyDown={handleKeyDown}
      />
      <ComboboxContent>
        <ComboboxEmpty>No such time</ComboboxEmpty>
        <ComboboxList>
          {(option: string) => (
            <ComboboxItem
              key={option}
              value={option}
              className="min-h-10 tabular-nums"
            >
              {option}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function listTimes(stepInMinutes: number): string[] {
  const times: string[] = [];
  for (let minutes = 0; minutes < MINUTES_IN_DAY; minutes += stepInMinutes) {
    times.push(addMinutes("00:00", minutes));
  }
  return times;
}
