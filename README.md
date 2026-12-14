# Gustline

[Fly solo or challenge a friend](https://gustline.ardent-auk-4840.chatgpt.site) · [Open a live board](https://gustline.ardent-auk-4840.chatgpt.site/#board) · [Build story](AI_SHOWCASE.md)

Gustline is a paper-kite timing duel for two people at a Cloud9 booth. A round takes **31.2 seconds** plus a three-second countdown. Try to outscore the person standing next to you. Anyone on the other side of the booth can follow the same race on a second screen.

## First flight

1. In a current desktop Chrome or Edge browser, click **Duel** or press **D**. Coral plays **A**, mint plays **L**. Solo uses **Space**. On a landscape touch screen, use the colored pads.
2. Watch your kite's nose. Press once when a gold ring reaches it. Let every red cross pass. The first press in each gate's interval counts, even if early. You can play without sound or color cues.
3. Read the timing strip at the finish. Press **Enter** for a rematch or **New player** to pass it on. The result screen resets after 18 seconds. **Escape** abandons a flight.
4. For a hands-off walkthrough, press **Watch a round**. It plays the day's course with two scripted pilots and never enters the rankings.

## Set up an offline booth

Download and unzip the [repository](https://github.com/dmulizhihui/gustline/archive/refs/heads/main.zip). Install Node.js 22 or newer before leaving for the venue. There are no packages, keys or build steps for play.

```sh
node tools/kiosk.mjs
```

Open [the local player station](http://127.0.0.1:52154/) and [the local audience board](http://127.0.0.1:52154/#board) in **two windows of the same browser profile on the same machine**. Drag the board onto the second monitor, select **Full screen**, and leave both windows visible. Keep the player window focused. Use one input station per board. The local server listens only on loopback and serves eight game files. Do not open index.html via file URLs. Use Ctrl+C to stop.

- The board receives live scores at about 10 updates per second over BroadcastChannel. A storage event can still deliver final scores when that API is unavailable. If storage is disabled the in-window results are temporary.
- The current day's ten best nonzero pilots, including their tap times and random flight codes, stay in this browser. There are no names, sign-ins, cookies, score uploads or analytics in the game. A fresh browser profile gives each booth a clean board. Export scores before midnight local time.
- Players share one track each local day. A race crossing midnight finishes on the starting date without overwriting the new board. Hiding the race or interrupting the display for more than 1.2 seconds during play invalidates a ranked attempt.
- The option to reduce scene motion starts from the browser preference. It keeps the essential gate movement. Press **How to play** to change it. Sound is optional. The game requires vision and timed taps.
- This is a supervised local competition. A visitor who can rewrite a browser's local data can fabricate a tap sequence. Replay checks catch inconsistent results. They cannot authenticate a person's identity or prove human play.

## How to score

Each of the 64 courses has three legs. The mean beat shortens from 1,050 to 850 to 650 ms. Each pair speeds up and slows down by the same offset, so every course ends at the same time. A leg has ten rings and two crosses. The gap between objects is at least 555 ms.

A hit within ±170 ms scores `185 − floor(abs(errorMs) / 2) + 5 × min(previousChain, 8)`. A hit within ±45 ms counts as a center. A missed ring ends the chain. An extra tap after a gate's window can spend the next gate early. Pressing on a cross loses up to 120 points and ends the chain. Skipping it preserves the chain. The ceiling is **6,570**. Equal scores share a rank.

## The booth crew's second scorekeeper

For a disputed finish, click **Flight log** to inspect the lines or **Export results** for a TSV. The board shows the last four hex digits of the flight and the pilot. The log keeps all 16 digits. Its track numbers are zero-based. The screen numbers start at one.

**IntelliJ IDEA Community** is the project home for [the Kotlin course compiler and verifier](src/Gustline.kt). Open this folder as a project. Set the project SDK to JDK 17 or 21, keep the bundled Kotlin plugin enabled and check the Kotlin standard library in the Gustline module. The two shared run configurations compile tracks and check them from the repository root. The standard library path in the module targets the bundled Kotlin compiler in IDEA Community 2025.2.6.5. If another distribution lays out its plugins differently, assign its Kotlin runtime via Project Structure or use the commands below.

With Kotlin/JVM 2.1.21 and JDK 17+ on PATH, run from this folder. On Windows, `kotlinc.bat` is in the IDE's `plugins/Kotlin/kotlinc/bin` folder.

```sh
kotlinc src/Gustline.kt -include-runtime -d Gustline.jar
java -jar Gustline.jar build
node tools/verify.mjs parity.tsv
java -jar Gustline.jar test parity.tsv
java -jar Gustline.jar audit /path/to/exported-flights.tsv
```

The first command builds a standalone jar. The second regenerates the checked-in [course book](dist/course.mjs). The tests cover the scoring windows, false starts, ties, duplicate records, interruption at an exact deadline and daily rotation. The final command independently checks the date, course, order of presses, score, hits, centers, best chain and crosswind penalties. Bad records fail the command.

## Source map

| File | Role |
| --- | --- |
| [src/Gustline.kt](src/Gustline.kt) | Builds gate times and replays exported runs with integer arithmetic |
| [dist/rules.mjs](dist/rules.mjs) | Replays input at any animation timestamp, validates scores, debriefs each pilot |
| [dist/arena.mjs](dist/arena.mjs) | Runs the station, countdown, recovery, optional synthesized audio and second window |
| [dist/sky.mjs](dist/sky.mjs) and [dist/draw.mjs](dist/draw.mjs) | Draw original cliffs, harbor, folded kites, gates, timing chart and leaderboard in Canvas 2D |
| [tools/verify.mjs](tools/verify.mjs) | Deterministic boundary and randomized checks with cross-language fixtures |

Built for **Cloud9 × JetBrains · Category 3**. Original game art and mechanics. No sponsor assets or game datasets are required. Developed with AI assistance, described in [the case study](AI_SHOWCASE.md). [MIT license](LICENSE).
