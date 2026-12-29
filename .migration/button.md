# button

2026-12-30, shadcn CLI Base Nova template. Migrated.

## Changed

`components/ui/button.tsx` uses Base UI Button. `components/carousel.tsx`, `features/dining/components/categories-navigation.tsx` and `components/Navbar.tsx` use the shared button styles. The reservation date trigger uses `render`. Radix scan clean.

## Left alone

Links keep native navigation.

## Behavior changes

Base UI buttons default to type button. Submission controls explicitly use submit.

## Verify by hand

Tab to the cart and press Enter. Increase and decrease an item.
