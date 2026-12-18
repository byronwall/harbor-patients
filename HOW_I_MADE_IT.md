# How I made Harbor

I wanted to see what this patient dashboard could look like before I had Codex build it. At one point I stopped to ask whether we were still doing mockups or already making the whole thing.

I made the product decisions and tried the app. Codex did the research, wrote the code, drove Chrome and ran the checks. These are excerpts from [my messages](https://chatgpt.com/s/cx_6b24ae26d270819192b19338ad5c5250), with spelling and punctuation cleaned up.

![Two inputs to the plan, followed by implementation, testing and publication](docs/images/process.svg)

[Editable Draftably diagram](docs/images/process.draft)

## What does the actual product look like?

> Focus on screens from the real product, not strictly the landing page.

I pointed Codex to [Ascertain’s product video](https://www.ascertain.com/solution). About eight seconds in, a panel opens on the right. You can still see the record behind it. That seemed like a good fit for adding a note.

I used my `ui-mockups` skill to try three layouts and three visual styles with the same fictional patients. You could switch between them and keep working on the same chart.

![Nine mockups. Directory, split and timeline run down the rows. Product, editorial and compact styles run across the columns.](docs/images/mockups.png)

> I generally prefer the product view with the directory style.

The top left was my pick. The split view was a close second. Starting on a full-width overview and then keeping a second list beside the chart made the navigation a little muddled. In Harbor, opening a patient gives the chart the whole page. Going back restores the search.

I also wanted better contrast. That came up again later when we switched the initials to Mantine avatars. The weakest pair measured 2.68:1. After the theme change, all five pairs cleared 5:1.

## What did we have to decide?

I used `consider-contrast` to compare frontend choices against the exercise. An [earlier public Ascertain challenge](https://github.com/aegisascertain/code-challenge/blob/746205b14fdbe52f4e2ca6282f30dc2e42ae3dc2/frontend/package.json) listed Mantine and TanStack Query. That helped narrow the choices. It tells me what they used in that project. Their production stack is still an open question.

> Does the brief call out how to handle delete in the UI?

The assignment specifies a patient DELETE endpoint. It also asks staff to delete notes on screen. I kept permanent patient deletion in the API. Staff can mark a patient inactive.

My `software-design-sleuth` skill helped separate what the assignment asked for from the decisions I made. I kept the [intent](docs/intent/patient-dashboard/intent-brief.md), [screen design](docs/intent/patient-dashboard/shape-brief.md) and [implementation plan](docs/intent/patient-dashboard/implementation-plan.md) in the repo so you can see those decisions before the code.

> Include every stretch feature in the submission, even beyond four hours.

The exercise suggested picking one or two. I chose all 14. From my first message through verification of the first public release took **1 hour, 33 minutes and 38 seconds**. That includes planning and waiting for CI. The refinements below happened afterward.

## What changed when I tried it?

> Ensure that CMD+Enter saves the note. ENTER is new line.

Adding a note starts with typing. I wanted the cursor in the note as soon as the drawer opened. The [browser test](tests/patients.spec.ts) types two lines without clicking the text field, saves with ⌘Enter and checks the summary.

> The goal is to work WITH the system, not around or against it.

I saw a lot of plain buttons in the source. We had picked Mantine, but we were still styling most of the controls ourselves. The [theme](web/src/theme.ts) now sets the defaults for the controls, the drawers and the dialogs. Mantine handles labels and errors. The [layout CSS](web/src/style.css) handles the shape of the directory and chart.

## How did we know it worked?

I used `srcly-code-quality` to find complicated code and `break-it` with `codex-review` to look for ways a user could get a wrong answer. Here’s one way that happened while editing an allergy.

1. Open a chart. Let a refresh read the old allergy, then hold the response.
2. Save a new allergy. Wait for the summary to show it.
3. Release the old response. Compare the chart with the summary.

The chart went back to the old allergy. The summary kept the new one. Reloading showed the save had worked. The fix was to cancel the outstanding profile read before updating the TanStack Query cache. Codex ran the same sequence against the original release, the broken revision and the fix.

> Make it a nice file that collects the requirements from the brief and PROVES that we implemented them.

The [README checklist](README.md#proof-of-implementation) links each requirement to a screenshot, a test or a measurement. The [HTTP transcript](PROOF.md#http-exchanges) lets you follow a patient through creation, edits and deletion. The [regression notes](PROOF.md#regression-checks-after-the-framework-update) include the two older issues the review turned up.

If you want to try it, [start Harbor](README.md#run-locally) and search for **Maya Chen**. There are two of them. See what you need to know to pick the right chart.
