# Vataavaran PIN lookup

- `pins.js`: finds an Indian PIN code or village name. It asks Zippopotam.us first and falls back to the India Post table when that service is unreachable or has no entry for the PIN.
- `pin-data.js`: the India Post PIN directory (open data, data.gov.in), one row per PIN with district, state and position. It is loaded only when a PIN or village search needs it.
- About 680 rows in the source data had positions hundreds of kilometres from their own district. They were moved next to neighbouring PINs of the same district (see `tools/pin-table` in the Vaatavaran repo).
- Tests: `node --test weather/pins.test.js`
