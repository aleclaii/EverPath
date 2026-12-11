# Interactions: decisions and deferred minors

Collected from the build ledger when the branch finished (2026-12-10).

## Rulings

- Ruling: T3's low-visit test uses bond 10 instead of 0 (score 2 → bond −2 → 8) — bond 0 can't go lower — cost if wrong: none.
- Ruling: T7's failed-proposal test uses bond 10 (score 18, low) instead of 30 (score 42, middle) — the plan's own weights put 30 in the middle band — cost if wrong: none.
- Task 3: Ruling: the high-visit test uses bond 80 (score 96, +11) instead of bond 100 (+12) — a bond of 100 can't rise — cost if wrong: none.
- Task 5: Ruling: tighten the teacher gate in Task 8 — romanceOk allows a Teacher only when they are the player's current professor (occupation 'Professor', in the 'class' group) and the player is 18+ and enrolled — a school teacher who stays in the family as a friend (other groups) keeps role Teacher and could otherwise match an enrolled adult of 21+, breaking "never with a school teacher" — cost if wrong: none; professors are the only teachers it was meant for.
- Task 7: Ruling: re-graded togetherSince using the first "Started dating you" entry (anniversary offered right after a win-back) from Minor to Important — user-visible wrong offer, cheap fix — cost if wrong: none.
- Final: Ruling: Important #5 (Romance listed first on friends'/classmates' pages) — move Romance after Relationships, before Their dream and Conflict; Love life stays first for partners — everyday upkeep is the common use, and topping teen pages with Flirt keeps suggesting it — cost if wrong: one line of groupOrder to revert.
- Final: Ruling: Important #1's card after an accepted hookup shows only the two enjoyment bars (spec: "exactly two green bars" on every hookup card); the flirt bar shows at the top of the offer popup and on the card after a declined offer or an accepted date — the two spec lines conflict for hookups and the night's bars are the point of that card — cost if wrong: the flirt bar missing from one card.
- Final: Ruling: re-graded to Important (by effect, into the fix wave): Insult dominated by Argue (spec anti-goal); Take credit's fixed +8 points makes a weak hit strictly better; "Ask for pocket money" offered on a teen partner's page; compliment/prank/tease/share-secret offered toward newborns; the "no" answer to an offer from someone gone reads as a mutual parting; flirt middle text repeats the full name; extra-help missing at university (spec: school or university); a dead class teacher is never replaced (class page shows "—" for years; root of flake a) — each is player-visible and cheap — cost if wrong: small extra work.
- Final: Ruling: "Make friends" stays limited to classmates and clubmates (spec lists it for everyone) — befriending sets role Friend, which would strip a boss, colleague or teacher of their role and its sets — cost if wrong: fewer ways to turn an acquaintance into a friend.
- Final: Ruling: wedding resets togetherSince to marriedAt, so no anniversary the year after the wedding — anniversaries count from the wedding once married, which is how people mark them — cost if wrong: one skipped anniversary.
- Final: Declined-to-judge rulings — Final: Ruling: babies/toddlers offered the base simple set with a parent — the spec's "simple set they have today" covers it — cost if wrong: a few odd rows for infants. Final: Ruling: stale love status on an ex until age-up stands — predates this branch and peopleYear fixes it — cost if wrong: a one-year label lag. Final: Ruling: gift names using a generic "their" stand — grammatical, a style call — cost if wrong: none. Final: Ruling: a first-name bar picking up a labelEmoji for a name like "Art" stands — cosmetic and rare — cost if wrong: an odd emoji. Final: Ruling: no consequence for a known hookup's partner stands — the spec asks for one only on the flirt — cost if wrong: hookups with taken people feel free. Final: Ruling: a hostile action scoring near 0 giving +2 happiness and no bond loss stands — rare scaling edge — cost if wrong: a rare free insult.
- Final: Ruling: keepTeacher runs in advance() right after familyYear rather than in educationYear (implementer's change from the brief) — deaths happen in familyYear, so a later hook would leave the class teacherless for a year — cost if wrong: none.

## Deferred minors

- Task 1: minor (deferred): ActionDialog imports bars.ts before actions/index.ts (order only).
- Task 1: minor (deferred): bondChange's `delta ?` null check after an equality check is near-dead (fires only when rounding gives 0).
- Task 1: minor (deferred): bars.test.ts calls fight() directly, so only fights.test.ts covers the squabble path to the bar.
- Task 2: minor (deferred): `from(age)` helper lives in everyone.ts; family.ts/partner.ts import it from a content file.
- Task 2: minor (deferred): interact.test role list is hand-typed (no Record<Role> guard), and no lost-contact person is built, so reconnect / the lostContact gate lack direct coverage.
- Task 3: minor (deferred): work-credit's "8 points" and boss-pitch's "5 points" are hard-coded in both texts and run.
- Task 3: minor (deferred): the sweep never went red; add a check that every toned entry's three band texts are non-empty and slot-free.
- Task 3: minor (deferred): the slot-sweep in interactions.test now skips actions whose gate closed, with no skipped-count assertion.
- Task 3: minor (deferred): the apology's middle band (no forgiveness) isn't tested.
- Task 4: minor (deferred): giftAction recomputes likesOf(p) per gift; compute once in giftActions.
- Task 4: minor (deferred): the price bonus min(10, round(price/100)) is tiny for cheap gifts (+1 at $100) — spec's rule, design note.
- Task 4: minor (deferred): past the gift limit, paid gifts aren't greyed (pressing costs and changes nothing, per base rules); a note on the card could help.
- Task 5: minor (deferred): fallout() (~14 lines) sits in the romance data file rather than a sim helper.
- Task 5: minor (deferred): a hookup with a known person who is taken applies no fallout to their partner.
- Task 5: minor (deferred): no tests for the taken-partner word-got-back fallout or romanceOk with a dead/no-contact person; no browser test of the offer popup.
- Task 6: minor (deferred): CandidateDialog calls takeBars() on a "no" answer too; call it only on yes.
- Task 6: minor (deferred): weak RED (module-missing only) for intimacy tests; tests assert exact values.
- Task 7: minor (deferred): the reviewer noted the person-years vs player-years drift in togetherSince is consistent (start entry stored at p.age); no action.
- Task 8: minor (deferred): clown/butter-up are offered for a former school teacher kept as a friend (gate checks only the player is studying, not p in 'class').
- Task 8: minor (deferred): raise's high text is hand-built with p.name, bypassing texts.high/{first}.
- Task 8: minor (deferred): no test for a professor's clown/butter-up while enrolled, or the middle-band points floor.
- Task 9: minor (deferred): family test calls setup() twice in one assertion (two fixtures).
- Task 9: minor (deferred): teach/homework texts claim a gain even when the low band gives 0 or less (homework can lower smarts); no low-band tests.
- Task 9: minor (deferred): oldStory appends ", at N" to raw timeline text — check real generated timelines read well (final review).
- Task 9: minor (deferred): interaction id 'chores' shadows the activity id 'chores' (no clash: findInteraction vs findAction).
- Task 9: minor (deferred): the combined "everyday family talk" test mixes several entries.
- Task 10: minor (deferred): README's flirt/seduce bullet omits seduce being adults-only and once a year per person.
- Task 10: minor (deferred): README's role-set bullet is one dense sentence; family set not named.
- Final: minor (deferred): they/them grammar ("{They} was", "they keeps") would break for a nonbinary NPC; unreachable today (NPCs are only Female or Male).
- Final: minor (deferred): "Ask about the old days" now almost always shows its band text, because ordinary grandparents have no timeline entries from before the player's birth (0 of 27 probed); real retelling needs a backstory feature.
- Final: minor (deferred): a teacher still in 'class' keeps a stale title for the moment a dropout strips the group (occupationOf resumes next year).
- Final: minor (deferred): keepTeacher can't replace a teacher in a class whose members have all died (unrealistic).
