# Vehicle source data

One text file per brand (or brand group). One line = one **engine variant of one generation/facelift period**.
No part numbers here: this is only the vehicle list.

```
Brand|Model|Series|Years|Engine|CC|Fuel|Gearbox
Toyota|Corolla|E210 / 12th gen|2018-now|2.0L M20A-FKS|1987|Petrol|CVT
Toyota|Corolla|E210 / 12th gen|2018-2022|1.8L 2ZR-FXE Hybrid|1798|Hybrid|CVT
Tesla|Model 3|Highland|2023-now|Single motor 60 kWh|0|Electric|EV
```

| Field | Rule |
|---|---|
| Brand | exactly as spelled in `catalog-src/brands.txt` |
| Model | the marketing name only, without the brand ("Corolla", "3 Series", "C-Class") |
| Series | generation / chassis code / facelift, short ("E210 / 12th gen", "G20 LCI") |
| Years | `YYYY-YYYY` production years of **that engine in that generation**; `now` = still produced (stored as 2026). Plain hyphen, not an en dash |
| Engine | displacement and engine code and type as commonly named ("1.5L Kappa", "2.0L B48 Turbo"). Electric: motor/battery ("Dual motor 77 kWh") |
| CC | integer displacement in cc. `0` for Electric only |
| Fuel | `Petrol` `Diesel` `Hybrid` `PHEV` `Electric` `CNG` `LPG` |
| Gearbox | any of `MT` `AT` `AMT` `DCT` `CVT` joined by `/`, e.g. `MT/AT`. Electric uses `EV` |

Rules
1. Accuracy over quantity. If you are not confident of a year range, engine code or capacity, **leave the row out**. Never guess.
2. Do not invent engine codes. A row with a plain description ("1.2L Petrol") is better than a wrong code.
3. Cover models from about 2005 onward (older only if very notable). Give each generation's main engines (usually 2 to 5 rows per generation).
4. Market: global. Use the main-market production years of that engine.
5. Check your files: `node scripts/vehicles/validate.mjs catalog-src/vehicles/yourfile.txt`
