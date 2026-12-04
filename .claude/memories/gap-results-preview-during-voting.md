---
type: gap
date: 2026-12-03
author: andrekato1
summary: "Organizers can see the running results while voting is open, which the voting spec forbids"
---

- **What:** `/organize/editions/<id>/preview` has no phase check, and the edition's Results panel says "You can preview the running results at any time." Seen locally on 2026-12-03: an organizer opened it during voting and got the podium, awards and every average. `openspec/specs/voting` ("No running totals") says nobody sees scores while voting is open, and `results` ("Organizers preview before publishing") allows the preview only while tallying.
- **Risk:** Organizers also take part and vote, so they can see who's ahead and change their ballot before voting closes. With few ballots, averages also give away individual scores.
- **To close:** Allow the preview only from tallying on, hide its link before that, fix the panel's text, and test it. The code changes to match the specs, so no spec change is needed.
