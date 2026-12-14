# Two scorekeepers, one finish line

*Cloud9 × JetBrains · Category 3 · Gustline*

Imagine that the last gold ring decides the duel. One pilot hits the key just as the ring passes. The browser misses a frame. Someone in the queue asks, “Was that in?” A screenshot cannot settle that question.

## The decision that shaped the game

Make a ranked flight small enough to replay from a single line of text. The line holds the date, course number, a random flight code, a pilot letter, integer millisecond taps and the resulting totals. It contains no player profile.

[The Kotlin project](src/Gustline.kt) in IntelliJ IDEA Community owns the race calendar and builds the course file that actually ships. Each pair of gates borrows a few milliseconds from one beat and pays them back on the next. Every course takes the same time. The [browser scorer](dist/rules.mjs) uses input event timestamps and can redraw the race at any animation frame. A second scoring implementation in Kotlin consumes only the original taps.

## Where the tools helped

An AI coding agent helped develop the rules, Kotlin and JavaScript implementations, original drawing code, edge-case tests and documentation. Using an agent on both implementations leaves a risk that the same reasoning mistake appears twice. The [test file](tools/verify.mjs) therefore fixes several expected results in advance. A perfect run must score 6,570. A press 170 ms late still hits. One millisecond later misses. An early tap followed by a perfect one on the same gate must fail.

I used IntelliJ IDEA Community 2025.2.6.5 through its command-line formatter and inspection runner, and Kotlin/JVM 2.1.21 from its Kotlin plugin. The generated course book matched the prototype byte for byte. The repo includes a [project inspection profile](.idea/inspectionProfiles/Booth.xml) and [shared run configurations](.run). The command-line steps in the [README](README.md) let the booth crew reproduce the build. No Air, Junie, GRID feed, paid model API or plugin license is required to operate it.

The command-line inspection needed a local JDK class path on this machine. I checked a copy of the same Kotlin source against the extracted JDK 17 base module and the bundled standard library. A spelling warning led to a useful change. The status line now says “30 gold rings”, exactly what a booth host should count on screen. The brand name and the TSV field for bullseyes stay as written. Compilation and replay tests below are the scoring check.

## How to challenge a score

The Node checks exercised 12,800 flights across 64 tracks. They exported 960 records, including precisely timed flights, deliberate errors, empty runs and the two teaching pilots. The Kotlin checker agreed on all 960. To see what failure looks like, change the score column on a copy of one line and run the audit on that copy. The checker reports the offending row.

The browser trial uncovered a different problem. A player scored 408 and the audience board agreed, but the test setup gave no clear confirmation of the downloaded TSV. **Flight log** now exposes the very same lines on the board, so the desk operator has a copy-and-paste fallback. During video production the browser also throttled the first capture to one frame per second. The demo re-renders the same scripted teaching run using the game's Canvas renderer at 30 frames per second. The two practice totals stayed at 5,302 and 4,930. Only the separate scored run appears on the board.

## A deliberate limit

Replay proves consistency with recorded taps. It does not prove who pressed a key or protect a station from a visitor with full access to the browser. Keep one host at the input station and put the live board on the outward-facing screen.
