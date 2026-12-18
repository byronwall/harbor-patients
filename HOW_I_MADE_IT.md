# How I made Harbor

I made this by first reading the brief with Codex and having it draw four diagrams in Draftably to explain what I needed to build.

Over the last year I’ve written a set of skills for Codex to help me build better software. I wanted to be able to try a few designs, work through the open questions and test the parts most likely to break. I used those skills here.

I started with [how someone would use the dashboard](docs/images/01-practice.svg). Then I looked at [how the pieces fit together](docs/images/02-system.svg), [how search should work across pages](docs/images/03-search.svg) and [what happens to the summary when you delete a note](docs/images/04-summary.svg).

![The first sketch follows a patient from the directory to a profile, notes and summary](docs/images/01-practice.svg)

One question I had was, “Does the brief call out how to handle delete in the UI?” It asks for a patient DELETE endpoint and a way to delete **notes** on screen. I kept patient deletion in the API. Staff can mark a patient inactive.

## What should it look like?

> Focus on screens from the real product, not strictly the landing page.

I sent Codex [Ascertain’s product video](https://www.ascertain.com/solution). About eight seconds in, a panel opens on the right. You can still see the record behind it. That seemed like a good way to add a note.

I used my `ui-mockups` skill to try three layouts and three styles. I could switch between all nine combinations with the same patient selected.

![Directory, split view and timeline down the rows. Product, editorial and compact styles across the columns.](docs/images/mockups.png)

> I generally prefer the product view with the directory style.

I picked the top left. My second choice was the split view. It got a bit muddled going from a full-width overview to a patient with a list beside it. In Harbor the chart gets the whole page. Going back restores the search.

## What should we build?

I used `consider-contrast` to compare frontend options. An [earlier Ascertain exercise](https://github.com/aegisascertain/code-challenge/blob/746205b14fdbe52f4e2ca6282f30dc2e42ae3dc2/frontend/package.json) used Mantine and TanStack Query. That gave me a starting point. I couldn’t verify what they use in production.

My `software-design-sleuth` skill helped me work through the decisions before writing code. I kept the [intent](docs/intent/patient-dashboard/intent-brief.md), [screen design](docs/intent/patient-dashboard/shape-brief.md) and [plan](docs/intent/patient-dashboard/implementation-plan.md) in the repo.

> Include every stretch feature in the submission, even beyond four hours.

The brief suggested one or two. I picked all 14. Codex wrote the app, drove Chrome and published the Docker image. We verified the first public release after 1 hour, 33 minutes and 38 seconds.

I counted **2 hours, 30 minutes and 15 seconds** from my first message through the [cutoff I used](README.md). That includes the code review, fixes, documentation and five minutes for wrap-up.

## What changed when I tried it?

> Ensure that CMD+Enter saves the note. ENTER is new line.

When I click Add note, I want to start typing. The [browser test](tests/patients.spec.ts) types two lines without clicking the field, saves with ⌘Enter and checks the summary.

## What I caught reading the code

I read all the code. That’s how I caught the Mantine issue. We’d picked a component library, but all 20 buttons in the JSX were plain `<button>` elements. We were writing the styles and handling the form errors ourselves.

> The goal is to work WITH the system, not around or against it.

I had Codex switch to Mantine’s buttons and form controls and move the defaults into the [theme](web/src/theme.ts). We checked contrast again. The weakest color pair for patient initials went from 2.68:1 to just over 5:1.

## How did I check it?

I used `srcly-code-quality` to find complicated code. Then I used `break-it` with `codex-review` to see what could go wrong. Here’s one example.

1. Open a patient and let a refresh read the old allergy. Hold the response.
2. Save a new allergy. Wait for the summary to show it.
3. Let the old response through.

The chart went back to the old allergy. The summary kept the new one. Reloading showed the save had worked. Codex fixed the order of operations and ran the same check again. Now the app cancels the outstanding read before putting the saved profile in the cache.

I wanted a reviewer to be able to check any part of the brief. The [README](README.md#proof-of-implementation) links each requirement to a screenshot, test or measurement. The [HTTP log](PROOF.md#http-exchanges) follows one patient from creation through deletion.

![How I used my skills to go from the brief and product video to a tested release](docs/images/process.svg)

[My messages and the build conversation](https://chatgpt.com/s/cx_6b24ae26d270819192b19338ad5c5250) · [Process diagram](docs/images/process.svg) · [Editable diagram](docs/images/process.draft)
