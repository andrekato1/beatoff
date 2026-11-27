# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (TypeScript) on Vercel Hobby, Neon Postgres with Drizzle, and Discord OAuth written by hand. How the product behaves is specified in openspec/specs/. Design mockups are plain static HTML/CSS in design/. They illustrate the features and aren't the final design.

## Users

- **Participants:** members of JoseLuRu's (JLR) Discord server, mostly guitarists who play anisong covers, plus friends they bring in for rarer roles like vocals and drums. They form teams, make a track for the edition's theme, and post it on YouTube.
- **Voters:** server members, including participants and newcomers who joined for the event. They watch every entry and score it.
- **Organizers:** the event's founder, now joined by a small group of co-organizers for the first time. They set up editions, review entries and publish results.

## Product Purpose

Beatoff is a community music-making event that has run 2–3 times inside the JLR Discord. This platform centralizes it: submissions, voting, results and the archive of past editions. It replaces hand-built Google Forms, manual tallying and plain-text Discord announcements. Success means less organizer effort, results that feel like an event, and a history people can browse.

## Positioning

It belongs to one specific community. The entries are this server's own teams and YouTube videos, the voters are the members themselves, and the results are a moment they share. It is not a generic contest platform.

## Operating Context

- Runs once or twice a year. Most of the time the site is a quiet archive.
- Each edition follows the same phases: theme announced → submissions → review → voting → results.
- Up to about 20 team entries and 50 voters per edition.
- Entries are YouTube links only. This is deliberate, to encourage members to grow their channels.
- Voting is a rubric of criteria that changes per edition, each scored 0–5, with optional comments. In the community's history the comments have always been kind.
- Results show the overall ranking plus the best entry for each criterion.

## Capabilities and Constraints

- Discord login only. Voting is limited to members of the JLR server.
- English only.
- Infrastructure budget is comfortably under $10/month.
- Voting is not blind; team names are visible.
- The full rules are in openspec/specs/.

## Brand Commitments

- The name is **Beatoff**. So far it has been presented as the logo, with "a JLR community event" as a byline.
- "JLR" and "Beatoff" are strong, recognized names in the community.
- There are no existing logos, colors or brand assets.
- **The visual identity isn't settled.** The app's current look, "concert night" (mockup A, in design/mockups/), is a placeholder made to show the team the features. The frontend revamp is free to replace all of it: colors, type, layout, components, imagery and how the name is presented. Nothing from the mockup sessions is pinned. The product principles below still apply.

## Evidence on Hand

- There is real data from 2–3 past editions (YouTube links, teams, winners), but it isn't in the repo yet. All content in the mockups is sample content and must not be presented as real.
- There are no testimonials, metrics or press, and none should be invented.

## Product Principles

1. Every team matters, not only the podium. Results give the whole lineup real presence.
2. It's run by the community. The site should feel made by and for members, never corporate or slick.
3. Low effort for organizers. Anything that used to be manual should be automatic or one click.
4. The music is the content. Entries and their videos are what people come for.
5. The archive is a living history, browsable long after each edition ends.
