---
title: Patient management for a medical practice
slug: patient-dashboard
phase: intent
status: current
last_updated: "2026-12-17"
---

# Patient management for a medical practice

## My read

Give a practice employee a reliable way to answer three questions during a call. Which patient am I looking at? What has happened since the last visit? Did the change I just made reach the right record?

The second audience is an Ascertain engineer evaluating a public take-home. That person should be able to start a fresh copy, recognize realistic work and check a result without a guided tour. When two people share a name, a date of birth and record identifier should make the difference clear. When the reviewer adds a dated note, they should see its effect in the history and summary, even after a reload.

The exercise suggests two to four hours and one or two stretch items. This extended version covers all fourteen. The goal is to make everyday work pleasant. Staff can resume searches, correct mistakes and trust a count after an edit.

## What matters most

- **Confidence in identity.** Show who owns each record while staff read, edit and add notes. Similar names must remain distinguishable on a phone.
- **Continuity.** Keep a person’s place as they move between directory and record. Changes should appear wherever the affected information appears.
- **Clinical restraint.** Report what the record says. Preserve the distinction between missing information, an explicit negative and an unavailable service.
- **A short path to evaluation.** Supply realistic synthetic records, reproducible startup and enough evidence to assess design choices, performance, error handling and correctness.

## The experience

Start with a practice overview. A status count leads to the matching patients. Search across the whole practice, combine filters and inspect the correct result. Open a dedicated record. The identifying details stay visible while reading the medical information and dated history. Edit the profile or add a note in a side panel. Save, review the updated narrative and return to the same list.

An empty directory offers a way to add the first patient. A search with no matches offers a way to clear filters. A failed request gives staff a way to retry. These situations call for different actions even when they all produce an empty table.

## Boundaries

Staff can mark a patient inactive and delete individual notes. Only the API can permanently delete a patient. The release pipeline must publish a runnable image to GitHub Container Registry. Reviewers should need one Docker Compose command and no package credentials.

A new React and TypeScript frontend, FastAPI backend and PostgreSQL database must work together. The reviewer gets a public GitHub repository, concise local instructions, Docker Compose, example configuration and a reproducible database. Use invented people and a fictional practice. Keep recruiting messages, submission links, private planning files and real patient information outside the public project.

Multiple staff roles, live synchronization and complex workflows describe possible growth. The exercise does not define those workflows. Keep the application focused on one practice. Avoid adding insurance cases, billing or patient advice because they appear in a reference product.

## What seems settled

The [directory](../../images/directory.png) sets the visual baseline. Keep the warm background, compact rows, clear status labels and high contrast. Use full-width pages for both the overview and directory. A split roster made that transition harder to follow. Reserve side panels for bounded edits.

The prototype’s layout and style controls exist for comparison. Remove them from the submitted app. The required light and dark themes should represent the same product. Neither theme should rely on color alone to show patient status.

## Current reality

A fresh installation must show useful sample data immediately. A reviewer can also replenish missing demo records from the released image. Running that command twice must preserve edits and avoid duplicate people or notes.

A standalone prototype explored nine layout and style combinations with fictional data. The implementation replaces browser storage with PostgreSQL. The earlier design work informed the interface and did not supply application code.

## Next step after confirmation

Use the [shape](shape-brief.md) to judge coverage and the [plan](implementation-plan.md) to trace the verification strategy.
