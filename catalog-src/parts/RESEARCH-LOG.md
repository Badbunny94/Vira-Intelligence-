# Part-number research log

This file is the memory of the parts research, so progress is never lost between sessions.
Update it whenever a batch is added.

## Rules (do not break these)

1. **Never invent a part number or a price.** Every number in `catalog-src/parts/*.txt` must come from a named source, written on the row.
2. **A price needs a trustworthy source in the right currency.** US dealer sites quoted different prices for the same part on different pages, so those rows carry no price. They show "Price not listed" in the app.
3. **Fit is stated the way the source states it.** If the source gives years, litres and fuel, the row carries them. If it gives only the model, the app shows "Listed for the <model> only".
4. Vehicle rows in `catalog-src/vehicles/*.txt` are written from general knowledge and are **not verified**. Part rows are the sourced data.
5. Do not render `src/components/AIPartsAssistant.tsx` specs, `servicepartslist.xlsx`, `import.parts.ts` or `database.sqlite`. They hold unsourced or fabricated values.

## How a batch is added

1. Add rows to a file in `catalog-src/parts/`. Format: `Brand|Model|Part|Kind|PartNo|Price|Currency|Source[|Years|Litres|Fuel|FitNote]`. Price and Currency may both be `-`.
2. `node scripts/parts/compile.mjs` validates the rows and writes `src/data/partListings.generated.ts`.
3. Check that every row attaches to at least one car in the catalogue (a test enforces this).
4. Run the tests and both type-checks, then open a PR.

## Source status

| Source | Brands | Status | Notes |
|---|---|---|---|
| Vira Maruti service price list (supplied by the owner) | Maruti Suzuki, Suzuki | Used | 154 rows with INR prices. Suzuki borrows the Maruti list where years overlap. |
| toyotapartsdeal.com | Toyota | Used | Oil and air filters, years and litres stated. No prices. Camry, Corolla, RAV4, Highlander, Tacoma, Tundra, Sienna, Land Cruiser, Prius, Sequoia done. URL form `oem-toyota-<model>-oil_filter.html` and `-air_filter.html`. |
| kiapartsnow.com | Kia | Used | Oil and air filters. No prices. Soul, Seltos, Optima, Rio, Stinger, K5 added. Page does not state cylinders. |
| nissanpartsdeal.com | Nissan | Used | Oil and air filters. No prices. Pathfinder, Murano, Juke added. |
| subarupartsdeal.com | Subaru | Used | Oil and air filters. No prices. WRX, Legacy, Crosstrek added. |
| fordpartsgiant.com | Ford | Used | Oil filters (URL form `oem-ford-f_150-oil_filter.html`). F-150, Explorer, Mustang, Escape, Focus, Edge, Expedition, Ranger, Bronco, Fiesta done. |
| vwpartsgiant.com | Volkswagen | Used | Oil filters (URL form `/oem-volkswagen-golf-oil_filter`, no `.html`). Golf, Jetta, Passat, Beetle, Touareg done. The Tiguan page fails to load (client error, with or without `.html`). |
| moparpartsgiant.com | Jeep, Dodge, Ram | Used | Oil filters (URL form `oem-jeep-grand_cherokee-oil_filter.html`). |
| marutisuzuki.com single-part pages | Maruti Suzuki | Works | e.g. `/genuine-parts/oil-filter/16510m65l10`. Variant listing pages are JavaScript-rendered and come back empty. |
| mazdapartsdeal.com | Mazda | Blocked | robots.txt refuses. |
| m2all.com | Mahindra | Blocked | robots.txt refuses (official Mahindra store). |
| gmpartsgiant.com | Chevrolet, GMC, Buick, Cadillac | Used | Oil filters. URL form `oem-chevrolet-equinox-oil_filter.html`. Silverado and Sierra work as `silverado` and `sierra`, not `silverado_1500`. Chevrolet: Equinox, Malibu, Cruze, Camaro, Tahoe, Suburban, Traverse, Trax, Colorado, Spark, Blazer, Corvette, Silverado. GMC: Sierra, Yukon, Acadia, Terrain, Canyon. Buick: Encore, Enclave, LaCrosse, Regal, Envision. Cadillac: Escalade, ATS, CTS, XT5, CT5. Diesel engines are marked on the page; the rest give no fuel. |
| gmpartsdirect.com | Chevrolet, GMC, Buick, Cadillac | Fails | Client error on every try. |
| infinitipartsdeal.com | Infiniti | Works | Q50 page read, but Infiniti is not in the vehicle catalogue yet, so nothing was added. Add the brand first. |
| mitsubishipartsdeal.com, volvopartsdeal.com, audipartsdeal.com | Mitsubishi, Volvo, Audi | Unreachable | Guessed domains. robots.txt could not be read. |
| lexuspartsnow.com | Lexus | Fails | Client error. |
| bmwpartsdeal.com | BMW | No engine data | Pages do not say which engine a filter fits, so no honest fit can be written. |
| hondapartsnow.com | Honda | No displacement | Same problem. |
| hyundaipartsdeal.com | Hyundai | No displacement | Same problem. |
| cardekho | Many | Prices only | Prices without OEM numbers. Not usable alone. |
| moglix | Many | Aftermarket | Aftermarket numbers, not OEM. Not mixed in. |

## Coverage (cars that show at least one sourced part number)

Measured 2026-12-04 after the Mopar, Toyota, Kia, Nissan, Subaru, Ford, Volkswagen and GM (Chevrolet, GMC, Buick, Cadillac) batches. 2,713 cars, 63 brands, 717 sourced listings.

| Brand | Cars with parts | Cars in catalogue |
|---|---|---|
| Maruti Suzuki | 82 | 92 |
| Toyota | 50 | 125 |
| Chevrolet | 70 | 109 |
| GMC | 34 | 43 |
| Cadillac | 17 | 32 |
| Buick | 14 | 17 |
| Ford | 61 | 147 |
| Kia | 42 | 91 |
| Suzuki | 18 | 31 |
| Jeep | 17 | 33 |
| Subaru | 32 | 54 |
| Dodge | 11 | 23 |
| Nissan | 16 | 58 |
| Ram | 6 | 10 |
| Volkswagen | 26 | 107 |
| Hyundai, Tata Motors, Mahindra, Honda, Mercedes-Benz, BMW, Audi and others | 1 to 3 each | the original hand-curated cars only |

34 of 63 brands have no sourced part numbers yet. Only Maruti Suzuki and Suzuki have prices.

## Matching notes

- A source row is dropped, not forced, when no car in the catalogue matches its years, engine size and fuel. The fix is a vehicle row (older generations were added for Tacoma, Tundra, Sienna, Land Cruiser and Prius), never a looser listing.
- The source calls the 2022+ Tundra and 2023+ Sequoia V6 "3.5L". The catalogue lists the same engine as 3.4L (3,445 cc). Those rows match on 3.4 or 3.5 and the card shows the source's wording.
- Hybrid-only cars (Prius, Sienna 2021+, Sequoia 2023+) carry `Hybrid` as the fuel. Other rows say `Petrol` and do not attach to hybrids.
- The Subaru Crosstrek is filed under XV (its name outside the US). The source's WRX 2.5L turbo row (15208AA100, 2015-2020) was left out: the US WRX of those years has the 2.0L engine, so the row looks like a WRX STI part listed on the WRX page.
- Oil strainers and pick-up gaskets that dealer pages list under "oil filters" were left out. Rows that cover only one year of a car's run were left out, because a one-year overlap is too weak to call a fit.
- A source row that mixes petrol and diesel engines is split by fuel, so a diesel litre size is never matched to a petrol car. The duplicate check in `compile.mjs` keys on brand, model, number, years and fuel.
- Ford Escape BE8Z-6731-AB: the page's engine list is cut off, so only the engines read (1.5, 1.6, 2.0) are matched. Particulate-filter outlets (JT4Z-6C683-A) and VW oil filter housings (03H-115-403-x) are left out.
- GM rows: the page marks diesels and gives no fuel for the rest, so unmarked engines are filed as Petrol. Hybrid variants the page does not name and heavy-duty truck engines are left out. The 2013-2014 Malibu 2.4L row was dropped because the catalogue has no 2.4L Malibu in those years.
- GM part 12731742 (and 12707246) appear on many pages with the other name "Filler Cap, Oil Filter". They were left out everywhere, because the page does not make clear whether they are the filter or the cap. This took Chevrolet from 80 to 70 cars with part numbers.
- 4Runner, Avalon and other US-only models are not in the catalogue yet, so their filters were not added.

## Next

- More part types on the working dealer sites: air filters, cabin filters, brake pads, spark plugs.
- More models on those sites: Toyota Prius, Tacoma, Tundra, Sienna, Land Cruiser; Chrysler 300; Ford Escape and Focus; and so on.
- Try other dealer-site domains for brands with no source: Audi, Infiniti, Mitsubishi, Volvo, Land Rover, Porsche, Mercedes-Benz.
- INR prices for Tata, Mahindra, Hyundai and Honda need an Indian source that lists both the OEM number and the price. None found yet.
- Maruti rows held back: ten Maruti Suzuki and thirteen Suzuki cars still have no part numbers (see `cover` output). The owner's price list does not cover them.
