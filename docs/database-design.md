# VizitDocter database design

Only sign-in uses the database so far, through `doctors` and `doctor_logins`. The diary still lives in the browser. This is the design for all of it. The tables are in [database-schema.sql](database-schema.sql), and they match the types in [lib/diary/types.ts](../lib/diary/types.ts) closely.

It needs PostgreSQL 16 or later, with the `btree_gist` extension.

## Tables

```mermaid
erDiagram
    doctors ||--o{ doctor_logins : "signs in with"
    doctors ||--o{ locations : "works at"
    doctors ||--o{ visit_types : offers
    doctors ||--o{ time_off : blocks
    doctors ||--o{ patients : treats
    locations ||--o{ working_hours : "is usual place for"
    working_hours ||--o{ working_hours_breaks : has
    patients ||--o{ appointments : books
    locations ||--o{ appointments : hosts
    visit_types |o--o{ appointments : describes
    patients ||--o{ consultations : has
    appointments |o--o| consultations : "is written up in"

    doctors {
        bigint id PK
        text name
        text specialty
        text council_number UK
    }
    doctor_logins {
        text provider PK "such as neon"
        text provider_user_id PK
        bigint doctor_id FK
    }
    locations {
        bigint doctor_id PK, FK
        bigint id PK
        text name
        text short_name
        text address
        text area
        text phone "null when none"
        boolean is_active
    }
    visit_types {
        bigint doctor_id PK, FK
        bigint id PK
        text name
        integer fee_in_rupees "the usual fee"
        boolean is_active
    }
    working_hours {
        bigint doctor_id PK, FK
        bigint id PK
        bigint location_id FK
        smallint weekday "0 is Sunday"
        time start_time
        time end_time
    }
    working_hours_breaks {
        bigint doctor_id PK, FK
        bigint working_hours_id PK, FK
        time start_time PK
        time end_time
        text note
    }
    time_off {
        bigint doctor_id PK, FK
        bigint id PK
        timestamptz starts_at
        timestamptz ends_at
        text reason
    }
    patients {
        bigint doctor_id PK, FK
        bigint id PK
        text name
        text phone "null when none"
        text language
        date date_of_birth "null when unknown"
        text allergies "null when not asked"
        text conditions
        text medicines
    }
    appointments {
        bigint doctor_id PK, FK
        bigint id PK
        bigint patient_id FK
        bigint location_id FK
        bigint visit_type_id FK "null when none to choose"
        integer fee_in_rupees "null only without a visit type"
        timestamptz starts_at
        timestamptz ends_at
        text status
    }
    consultations {
        bigint doctor_id PK, FK
        bigint id PK
        bigint patient_id FK
        bigint appointment_id FK "null without a booking"
        timestamptz seen_at "only without a booking"
        text issue
        text diagnosis
        text medication
    }
```

`doctors`, `doctor_logins`, `patients`, `appointments` and `consultations` also have a `created_at`.

## Main decisions

### Every record belongs to one doctor

The key of every diary table starts with `doctor_id`. The database refuses a booking that points to another doctor's patient, location or visit type, even if the code has a mistake.

This protects links between records. It does not limit who can read them: every query still has to filter by the doctor who is signed in.

If two doctors treat the same person, each has their own patient record. Neither can see the other's notes.

### Sign-in is kept apart from the diary

Neon's Managed Better Auth handles accounts, passwords and sessions, in its own `neon_auth` schema. `doctor_logins` links each account to a doctor. Every other table uses `doctors.id` and knows nothing about the sign-in service, so the service can change without touching patients, bookings or notes.

To keep it that way:

- Never store the service's user ID outside `doctor_logins`.
- Never add a foreign key to the `neon_auth` schema.
- In the code, only `lib/auth/signed-in-doctor.ts` turns the signed-in account into a doctor. Everything else calls `requireDoctor`.

For every request, the server finds the doctor from the account:

```sql
SELECT doctor_id
FROM doctor_logins
WHERE provider = 'neon' AND provider_user_id = $1;
```

An account without a row here can't see any diary, even if its password is correct. Accounts are not linked by email address, because someone else could sign up with a doctor's email before it is verified.

To move to another service, such as Clerk:

1. Allow `'clerk'` in the `doctor_logins_known_provider` constraint.
2. Create the accounts at Clerk, and add a `'clerk'` row for each doctor. The `'neon'` rows can stay until the move is finished.
3. Change the code to use Clerk.
4. Delete the `'neon'` rows, and then turn off Neon's sign-in.

### The database stops double bookings

The app looks for an overlap and then saves. With a shared database, two requests could both find the time free and both save. The `appointments_no_overlap` constraint refuses the second one. Cancelled bookings don't count, and one visit can start at the moment another ends.

Weekly hours, breaks and blocked time have the same kind of constraint.

### Booking and blocking time take turns

A booking can't overlap blocked time or a break, and blocked time can't overlap a booking or a break. These rules compare different tables, and no constraint can do that.

The server has to check them, and two requests could both pass the check before either one saves. So every transaction that adds or moves a booking or blocked time first locks the doctor's row:

```sql
BEGIN;
SELECT id FROM doctors WHERE id = $1 FOR NO KEY UPDATE;
-- Look for bookings, blocked time and breaks at that time, then save.
COMMIT;
```

A second request for the same doctor waits until the first one finishes, and then sees what it saved. Other doctors don't wait.

This relies on `READ COMMITTED`, the default isolation level in Postgres.

One table holding both bookings and blocked time would let a constraint do this. It isn't worth it: the two share little more than their times, so most columns would be empty for blocked time.

A break added later can overlap bookings and blocked time that already exist. They stay, and a booking can still be edited as long as its time doesn't change.

### Each booking has its own fee

`visit_types.fee_in_rupees` is the usual fee. A booking starts with it, because the final fee isn't known yet. The doctor may charge more or less depending on the case, and can change the fee when adding or editing the booking, or when writing the consultation. Once the visit is finished or its day is over, the fee is locked. Changing the usual fee later doesn't change old bookings.

A booking has no visit type when Setup had none to choose from. Only then can its fee be `null`, which means that no fee was set. A fee of `0` means that the visit is free.

Saving a consultation can change the fee too, so both tables must change in one transaction.

### Removed locations and visit types stay in the table

Old bookings need their names, so `is_active` becomes false and the row stays. A removed location gives its short name back, because only active locations need different ones.

### A consultation gets its time from its booking

A consultation has an `appointment_id` or a `seen_at`, never both. With a booking, the time is the `starts_at` of the appointment, so two copies can't disagree. The app's `createdAt` becomes `seen_at`, because it means when the patient was seen.

There is at most one consultation per booking, and it must be for the same patient as the booking.

### A visit left as arrived counts as finished

When a day ends, nobody is waiting any more. The app then shows a visit that is still `arrived` as finished, but the row keeps `arrived`, because nothing runs at midnight to change it. `getCurrentStatus` does this in the app.

Every query that counts or lists finished visits has to do the same, or it misses them. A visit is finished when its status is `completed`, or when it is `arrived` and its day, in Mauritius time, is over:

```sql
WHERE status = 'completed'
   OR (status = 'arrived'
       AND (starts_at AT TIME ZONE 'Indian/Mauritius')::date
         < (now() AT TIME ZONE 'Indian/Mauritius')::date)
```

### Allergies have three states in one column

A doctor about to prescribe needs to know whether a blank means "none" or "nobody asked".

| The record shows | `allergies` |
|---|---|
| The allergies, such as "Penicillin" | `'Penicillin'` |
| "No known allergies" | `''` |
| "Not asked yet" | `null` |

A second column, such as `has_no_known_allergies`, could contradict this one. With one column there is nothing to contradict.

`null` means unknown here, as it does for `date_of_birth`. New patients start with it.

The app uses the same three values. `readAllergies` refuses a blank text box when the doctor chose "Has allergies", because saving `''` would claim that there are none.

### Moments and local times have different types

- Bookings and blocked time are moments, so they use `timestamptz`.
- Weekly hours are Mauritius clock times, so they use `time`.
- A date of birth is a day, so it uses `date`.

### Start and end are two columns

Postgres can store a period in one range column. Two columns match the app's types and work with any database library. The constraints build the range themselves, so overlaps and backwards periods are still refused.

## What the app must still check

The database can't check these, or can't check them simply:

| Rule | Where it is now |
|---|---|
| A booking can't overlap blocked time or a break, unless its time stays the same | `findTimeProblem` |
| Blocked time can't overlap a booking or a break | `findBlockProblem` |
| A booking or blocked time can't be added on, or moved to, a past day | `findTimeProblem`, `findBlockProblem` |
| A booking can only be edited until the patient arrives or the day is over | `canEditBooking` |
| A booking needs an active location, or the removed one it already had | `addBooking`, `changeBooking` |
| A new booking needs a visit type, if there are any to choose from | `BookingForm` only |
| A booking for a new patient with a name that another patient has needs the doctor to say that it is someone else | `addBooking` |
| A status can only change in certain ways. After the day of the visit, an open one can only be closed | `getAllowedChanges` |
| The consultation and final fee of a booking can only change on its day, while the patient is marked as arrived | `canWriteDetails` |
| A consultation without a booking can only change on the day it was written | `isWrittenEarlier` |
| Breaks are inside the working hours | `findHoursProblem` |
| Removing a location also removes its hours | `removeLocation` |
| A date of birth isn't in the future | `findContactProblem` |
| The area is one of the towns offered | `saveLocation` |

These checks must move to the server, because anyone can skip a check that runs in the browser. An action that changes several tables must do it in one transaction.

When a constraint refuses a change, use its name to choose the message. For example, `appointments_no_overlap` means "That time overlaps another booking".

## What changes from the app's types

| App | Database |
|---|---|
| `phone: ""`, `dateOfBirth: ""` | `null` |
| Milliseconds | `timestamptz` |
| `feeInRupees` | `fee_in_rupees` |
| `breaks` inside `WorkingHours` | Rows in `working_hours_breaks` |
| `Consultation.createdAt` | `seen_at`, or the start of the appointment |
| `nextId` | Not needed, because Postgres makes the IDs |

## Scope

- **Only the doctor signs in.** There are no receptionists or shared practices, so there are no tables for roles or shared access.
- **Medical notes work as in the app today.** They can only change on the day itself. During that day, saving over a consultation or deleting it loses the earlier text.
- **Payments are not recorded.** A booking has a fee, but nothing says whether the patient paid it.
- **A consultation without a booking has no fee.** The app doesn't ask for one.
- **Doctors can't sign up by themselves.** Someone adds the account, the row in `doctors` and the row in `doctor_logins` for them.
