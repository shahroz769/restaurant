# select

2026-12-30, shadcn CLI Base Nova template. Migrated.

## Changed

`components/ui/select.tsx` uses Base UI Select. `features/home/components/reservation-form.tsx` groups time options. Radix scan clean.

## Left alone

All 24 reservation times remain available.

## Behavior changes

The popup aligns with the selected option when space allows.

## Verify by hand

Open the time list, use the arrow keys and press Enter. Check the displayed time.
