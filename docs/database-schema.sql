-- VizitDocter database schema, for PostgreSQL 16 or later.
-- docs/database-design.md explains the decisions behind it.
--
-- Every record belongs to one doctor. The keys of the diary tables start with
-- doctor_id, so a booking can never point to another doctor's patient, location
-- or visit type.

-- Lets one constraint compare ordinary columns and time ranges together.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Postgres has ranges for dates and timestamps, but not for times of day.
CREATE TYPE time_of_day_range AS RANGE (subtype = time);


CREATE TABLE doctors (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name            text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    specialty       text NOT NULL CHECK (length(specialty) BETWEEN 1 AND 60),
    council_number  text NOT NULL UNIQUE
                    CHECK (length(council_number) BETWEEN 1 AND 40),
    created_at      timestamptz NOT NULL DEFAULT now()
);


-- Links an account at the sign-in service to a doctor. This is the only table
-- that knows about the service, so changing it leaves the other tables alone.
CREATE TABLE doctor_logins (
    -- The sign-in service. Allow a new one here before moving to it.
    provider          text NOT NULL
                      CONSTRAINT doctor_logins_known_provider
                      CHECK (provider IN ('neon')),
    -- The ID that the service gave the account. It is text because each service
    -- has its own format. It has no foreign key to the service's own tables, so
    -- that those can be removed.
    provider_user_id  text NOT NULL
                      CHECK (length(provider_user_id) BETWEEN 1 AND 255),
    doctor_id         bigint NOT NULL REFERENCES doctors,
    created_at        timestamptz NOT NULL DEFAULT now(),

    -- An account can only ever open one doctor's diary.
    PRIMARY KEY (provider, provider_user_id),
    -- A doctor can have a login at two services while moving between them.
    CONSTRAINT doctor_logins_one_per_provider UNIQUE (doctor_id, provider)
);


-- The places where a doctor works, such as their own cabinet or a clinic.
CREATE TABLE locations (
    doctor_id   bigint NOT NULL REFERENCES doctors,
    id          bigint GENERATED ALWAYS AS IDENTITY,
    name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    short_name  text NOT NULL CHECK (length(short_name) BETWEEN 1 AND 3),
    address     text NOT NULL CHECK (length(address) BETWEEN 1 AND 120),
    area        text NOT NULL CHECK (length(area) BETWEEN 1 AND 60),
    phone       text CHECK (length(phone) BETWEEN 1 AND 30),
    -- False once removed. Old bookings still need its name.
    is_active   boolean NOT NULL DEFAULT true,

    PRIMARY KEY (doctor_id, id)
);

-- A removed location gives its short name back.
CREATE UNIQUE INDEX locations_active_short_name_key
    ON locations (doctor_id, lower(short_name))
    WHERE is_active;


CREATE TABLE visit_types (
    doctor_id      bigint NOT NULL REFERENCES doctors,
    id             bigint GENERATED ALWAYS AS IDENTITY,
    name           text NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
    -- The usual fee. Each booking has its own, which starts as this one.
    fee_in_rupees  integer NOT NULL CHECK (fee_in_rupees BETWEEN 0 AND 1000000),
    -- False once removed. Old bookings still need its name.
    is_active      boolean NOT NULL DEFAULT true,

    PRIMARY KEY (doctor_id, id)
);


-- One stretch of work that repeats every week.
CREATE TABLE working_hours (
    doctor_id   bigint NOT NULL REFERENCES doctors,
    id          bigint GENERATED ALWAYS AS IDENTITY,
    -- The usual location. A booking can still be anywhere.
    location_id bigint NOT NULL,
    -- 0 is Sunday.
    weekday     smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
    -- Mauritius time.
    start_time  time NOT NULL,
    end_time    time NOT NULL,

    PRIMARY KEY (doctor_id, id),
    FOREIGN KEY (doctor_id, location_id) REFERENCES locations (doctor_id, id),
    CONSTRAINT working_hours_end_after_start CHECK (end_time > start_time),
    -- A doctor cannot be in two places at once, so this ignores the location.
    CONSTRAINT working_hours_no_overlap EXCLUDE USING gist (
        doctor_id WITH =,
        weekday WITH =,
        time_of_day_range(start_time, end_time) WITH &&
    )
);


-- A pause within working hours, such as lunch. It cannot be booked, but a
-- booking made before the break was added stays.
CREATE TABLE working_hours_breaks (
    doctor_id         bigint NOT NULL,
    working_hours_id  bigint NOT NULL,
    start_time        time NOT NULL,
    end_time          time NOT NULL,
    -- Such as "Lunch". Empty when there is none.
    note              text NOT NULL DEFAULT '' CHECK (length(note) <= 30),

    PRIMARY KEY (doctor_id, working_hours_id, start_time),
    FOREIGN KEY (doctor_id, working_hours_id)
        REFERENCES working_hours (doctor_id, id) ON DELETE CASCADE,
    CONSTRAINT breaks_end_after_start CHECK (end_time > start_time),
    CONSTRAINT breaks_no_overlap EXCLUDE USING gist (
        doctor_id WITH =,
        working_hours_id WITH =,
        time_of_day_range(start_time, end_time) WITH &&
    )
);


-- Time that the doctor blocked on one date. It cannot overlap a booking either,
-- which the server checks. See "Booking and blocking time take turns" in
-- docs/database-design.md.
CREATE TABLE time_off (
    doctor_id  bigint NOT NULL REFERENCES doctors,
    id         bigint GENERATED ALWAYS AS IDENTITY,
    starts_at  timestamptz NOT NULL,
    ends_at    timestamptz NOT NULL,
    reason     text NOT NULL DEFAULT '' CHECK (length(reason) <= 60),

    PRIMARY KEY (doctor_id, id),
    CONSTRAINT time_off_end_after_start CHECK (ends_at > starts_at),
    -- One block can start at the moment that another ends.
    CONSTRAINT time_off_no_overlap EXCLUDE USING gist (
        doctor_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
    )
);

CREATE INDEX time_off_by_time ON time_off (doctor_id, starts_at);


CREATE TABLE patients (
    doctor_id      bigint NOT NULL REFERENCES doctors,
    id             bigint GENERATED ALWAYS AS IDENTITY,
    name           text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
    -- International form, such as +23057123456. Null when there is no number.
    phone          text CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
    -- The language for messages to the patient.
    language       text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'fr')),
    -- Null when unknown.
    date_of_birth  date,
    -- Null when not asked yet. Empty when asked, and there are none known.
    allergies      text CHECK (length(allergies) <= 500),
    -- Empty means that nothing was recorded, not that there is nothing.
    conditions     text NOT NULL DEFAULT '' CHECK (length(conditions) <= 500),
    medicines      text NOT NULL DEFAULT '' CHECK (length(medicines) <= 500),
    created_at     timestamptz NOT NULL DEFAULT now(),

    PRIMARY KEY (doctor_id, id)
);

-- Families often share a phone, so a patient is a number plus a name. Without
-- a number, two patients may have the same name.
CREATE UNIQUE INDEX patients_phone_and_name_key
    ON patients (doctor_id, phone, lower(name))
    WHERE phone IS NOT NULL;


CREATE TABLE appointments (
    doctor_id      bigint NOT NULL REFERENCES doctors,
    id             bigint GENERATED ALWAYS AS IDENTITY,
    patient_id     bigint NOT NULL,
    location_id    bigint NOT NULL,
    -- Null when the doctor had no visit types to choose from.
    visit_type_id  bigint,
    -- The fee for this booking. It stays the same if the usual fee of the visit
    -- type changes later, so it is not a copy to keep up to date.
    fee_in_rupees  integer CHECK (fee_in_rupees BETWEEN 0 AND 1000000),
    starts_at      timestamptz NOT NULL,
    ends_at        timestamptz NOT NULL,
    status         text NOT NULL DEFAULT 'booked' CHECK (
        status IN ('booked', 'arrived', 'completed', 'no_show', 'cancelled')
    ),
    created_at     timestamptz NOT NULL DEFAULT now(),

    PRIMARY KEY (doctor_id, id),
    -- Consultations point to this, to prove that the patient is the same one.
    -- It also finds the visits of a patient.
    UNIQUE (doctor_id, patient_id, id),
    FOREIGN KEY (doctor_id, patient_id) REFERENCES patients (doctor_id, id),
    FOREIGN KEY (doctor_id, location_id) REFERENCES locations (doctor_id, id),
    -- Skipped by Postgres when visit_type_id is null.
    FOREIGN KEY (doctor_id, visit_type_id) REFERENCES visit_types (doctor_id, id),
    -- Only a booking without a visit type can go without a fee.
    CONSTRAINT appointments_visit_type_needs_fee
        CHECK (visit_type_id IS NULL OR fee_in_rupees IS NOT NULL),
    CONSTRAINT appointments_end_after_start CHECK (ends_at > starts_at),
    -- One visit can start at the moment that another ends.
    CONSTRAINT appointments_no_overlap EXCLUDE USING gist (
        doctor_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
    ) WHERE (status <> 'cancelled')
);

-- For the calendar, which reads a day or a week at a time.
CREATE INDEX appointments_by_time ON appointments (doctor_id, starts_at);


-- What the doctor wrote about a visit.
CREATE TABLE consultations (
    doctor_id       bigint NOT NULL REFERENCES doctors,
    id              bigint GENERATED ALWAYS AS IDENTITY,
    patient_id      bigint NOT NULL,
    -- Null when the patient was seen without a booking.
    appointment_id  bigint,
    -- Only for a patient seen without a booking. Otherwise the appointment
    -- already has the time.
    seen_at         timestamptz,
    issue           text NOT NULL DEFAULT '' CHECK (length(issue) <= 2000),
    diagnosis       text NOT NULL DEFAULT '' CHECK (length(diagnosis) <= 2000),
    medication      text NOT NULL DEFAULT '' CHECK (length(medication) <= 2000),
    created_at      timestamptz NOT NULL DEFAULT now(),

    PRIMARY KEY (doctor_id, id),
    CONSTRAINT consultations_one_per_appointment UNIQUE (doctor_id, appointment_id),
    FOREIGN KEY (doctor_id, patient_id) REFERENCES patients (doctor_id, id),
    -- Skipped by Postgres when appointment_id is null.
    FOREIGN KEY (doctor_id, patient_id, appointment_id)
        REFERENCES appointments (doctor_id, patient_id, id),
    CONSTRAINT consultations_has_one_time
        CHECK (num_nonnulls(appointment_id, seen_at) = 1),
    CONSTRAINT consultations_not_empty
        CHECK (issue <> '' OR diagnosis <> '' OR medication <> '')
);

CREATE INDEX consultations_by_patient ON consultations (doctor_id, patient_id);
