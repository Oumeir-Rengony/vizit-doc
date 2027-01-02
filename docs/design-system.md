# VizitDocter design system

The tokens live in `app/globals.css`. This file explains what they are for.

## Idea

A doctor glances at this screen between two patients. The page should answer two questions at once: who is waiting, and is there anything dangerous to know about them. So most of the screen is quiet, and strong colour means something.

## Colour

Each colour has one job. Do not borrow it for anything else.

| Colour | Tokens | Its one job |
|---|---|---|
| Paper | `background`, `card` | The page, and the surfaces on it |
| Ink | `foreground`, `muted-foreground` | Text, the demo bar and the footer |
| Cane green | `primary`, `ring` | Things you can press, keyboard focus, and bookings still to come |
| Leaf | `accent`, `secondary`, `muted` | The current page, hover, quiet surfaces |
| Lychee pink | `allergy` | Allergies, and nothing else. "No known allergies" and "Not asked yet" are plain text |
| Mango | `waiting` | A patient who has arrived and is waiting, the current time, and warnings |
| Sage | `finished` | A finished visit |
| Wine | `destructive`, `missed` | No-shows, mistakes and deleting |
| Closed | `closed` | Calendar hours outside working hours, and breaks, which also show their note |
| Grey | `elsewhere` | Bookings at a location that is filtered out. It has no green in it, so that it is not mistaken for closed or finished |
| WhatsApp green | `whatsapp` | Links that open a WhatsApp chat with the owner, and nothing else |
| Logo | `logo`, `logo-foreground` | The VizitDocter mark, and nothing else |

Rules:

- Status is always written as a word too. Colour is never the only sign.
- Use semantic classes such as `bg-waiting`. Do not use raw colours such as `bg-amber-200`.
- Text needs a contrast of at least 4.5:1 against its surface, and form borders at least 3:1.
- There is no dark theme yet.

## Locations

- Each booking has its own location. A doctor can move between locations from one consultation to the next, so never treat that as a mistake.
- The location of working hours is only the usual one. Use it to suggest, never to limit or warn.
- Tell locations apart by name, never by colour. Colours already mean a status.
- Where the full name does not fit, show the short name, such as BR. The location filter and Setup show it with the full name, so they explain it.
- Show locations only when the doctor has more than one.
- The filter is a dropdown at the end of the row of actions. A row of location buttons competes with them.
- When the calendar is filtered to one location, bookings elsewhere stay as "Busy", in solid grey. Never hide them, or the time looks free.

## Logo

- The mark is a capsule and a tick inside a speech bubble. The name beside it is set in Gabarito, in the ink colour.
- In the app, use the `Logo` component. `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` and `app/opengraph-image.png` (the picture in link previews) show the same mark, so change them together.
- Only the footer mark moves (`AnimatedLogoMark`). It rests as the normal logo, and stays still for people who ask for less motion.
- The logo is pink too, so keep it in the header and the footer, away from allergy badges.

## Type

- **Gabarito** for headings and appointment times.
- **Atkinson Hyperlegible Next** for everything else. It keeps 0 and O, and 1 and l, apart, which matters for doses and phone numbers.

| Role | Class |
|---|---|
| Page title | `type-title` |
| Section heading | `type-heading` |
| Small heading | `type-subheading` |
| Appointment time | `type-time` |

The base size is 17px. Nothing goes below 14px.

## Controls and layout

- Buttons and inputs are at least 40px high, so they work on a phone or tablet.
- Pick dates and times with `DatePicker` and `TimePicker`, never with the date and time inputs of the browser, which look different on every device. A time can also be typed, such as 930.
- One filled button per group, for the most likely next step. The rest are outlined or plain.
- The calendar is the first page. There is no separate home page, because a second list of today's bookings is a second way to do the same work. What a doctor needs at a glance is the summary of today above the calendar.
- On a phone the calendar shows one day at a time, and an hour is taller so that a booking is easier to press. From 48rem up it shows the week. The bookings and their details work the same in both.
- When today is shown, the current time is always written beside the hours of the calendar. Before the first hour or after the last one, it sits in a strip above or below them. A line leads from it across the week, behind the bookings: strong on today, faint on the other days.
- A booking changes in one place only: its details (`VisitDetails`), which open beside it. Do not add a second way.
- A booking whose start time has passed without an answer is white with a wine outline, so that it does not look like one still to come.
- The details of a booking ask one question, such as "Did Lucas B. come?", and the buttons are its answers. Edit sits beside the date, because it changes the booking and is not an answer.
- The doctor writes the notes and the final fee straight into the details of a booking, while the patient is marked as arrived. In any other state they are locked: the same fields lose their line, and one short line above them says how to unlock them. After the day of the visit they stay locked, without a message. A consultation without a booking locks after the day it was written. The text to read is also the field to type in, on a ruled line, and each change is saved at once. Do not add a separate view for editing.
- Lists are rows with a line between them, not cards. A card is for a group of facts, such as the summary of a patient.
- Forms open in a panel on the right, so the diary stays in place behind them.
- On a small screen, the main menu sits along the bottom.
- The pages outside the diary, such as the login page, show only the logo and one narrow column. They have no menu, demo bar or footer.
- The demo bar is solid ink and stays at the top while scrolling. It is loud without borrowing a status colour. Every form that saves something also shows `DemoNotice` just above its button, because a form can cover the bar. Remove both when the diary saves real data.

## Writing

- Say what happens: "Add booking", then "Booking added".
- An error says what is wrong and what to do next.
- Sentence case everywhere.
