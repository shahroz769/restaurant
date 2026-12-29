# popover

2026-12-30, shadcn CLI Base Nova template. Migrated.

## Changed

`components/ui/popover.tsx` uses Base UI positioning and popup components. `features/home/components/reservation-form.tsx` uses a rendered trigger. Radix scan clean.

## Left alone

The calendar still loads on demand.

## Behavior changes

Base UI chooses the available side of the trigger.

## Verify by hand

Open a dish, select a size, and press Escape. Open the reservation date picker and select a day.
