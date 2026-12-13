---
type: gap
date: 2026-12-13
author: andrekato1
summary: "Rat Cave #5 to #7 hold those numbers, so an official Beatoff #5 can't be created"
---

- **What:** An edition's address is `beatoff-<number>`, whatever its community, and `createEdition` refuses one that's taken. The owner chose on 2026-12-13 to import the Rat Cave editions as `beatoff-5`, `beatoff-6` and `beatoff-7` anyway.
- **Risk:** The official editions so far are #1 and #2. #3 and #4 work, then #5 is refused with "Beatoff #5 already exists."
- **To close:** Before official #5, give community editions their own address, for example `rat-cave-5`. Update the rows in production and redirect the old links.
