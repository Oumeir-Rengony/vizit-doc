# Known issues

Small problems that we know about and have not fixed yet. Remove an entry in the commit that fixes it.

## The old booking form comes back after a quick reopen

- **How to see it:** save a new booking, then press "Add a booking" again within about 0.2 seconds, while the panel is still closing.
- **What happens:** the panel opens with the details of the booking that was just saved, instead of an empty form.
- **Impact:** low. Saving it again at the same time is refused as an overlap. Closing the panel fully and opening it again gives an empty form.
- **Cause:** the form stays on the page until the closing animation ends, so reopening the panel before then shows the same form.
- **Where:** `components/bookings/add-booking-sheet.tsx`
