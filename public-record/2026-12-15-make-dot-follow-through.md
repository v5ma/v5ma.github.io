# Make Dot Follow Through: Public design record

**Project and proposal: Micah Blumberg. Public record edition: December 15, 2026.**

[Public prototype](https://make-dot-follow-through.contentspoonbill8.chatgpt.site/) · [Project resume exercise](https://make-dot-follow-through.contentspoonbill8.chatgpt.site/resume-project/) · [Live-update demonstration](https://make-dot-follow-through.contentspoonbill8.chatgpt.site/#live-updates)

This records what the independent *Make Dot Follow Through* proposal put in front of people: how a personal AI assistant could retain the work inside one ongoing conversation, show what it still owes the user, and update a private project site while the user is looking at it. The proposal was shared with OpenAI on X, as reported by the project author. This record does not date that post or claim OpenAI acknowledged or adopted the proposal. The hosted site was on version 14 when this record was prepared; the links above can change independently of this Git snapshot.

## The idea

Long conversations can hold decisions, corrections, and new work long after the user has switched topics. A transcript holds the words but does not, by itself, tell the user what is still actionable. The proposed system turns an ongoing conversation into two linked views: a **knowledge wiki** for what the conversation established, and a **request ledger** for what Dot owes. Reports, reminders, and the goal scorecard read from those views. Each completed task should link to proof, such as a verified change, working page, approved deliverable, or test result. Drafted, blocked, delivered, and verified are separate states. A reminder is not proof of completion.

The knowledge wiki is meant to preserve short topic pages with source links and connections between conversations and projects. Later corrections should update the active understanding without hiding what changed. The dashboard makes it possible to ask which request an update fulfilled, what remains open, and how a count was calculated. The proposal also includes an owner-only site that Dot can edit during a conversation, with supported edits appearing without a manual reload. Private sources and an owner’s genuine work stay separate from public examples.

## What the public site demonstrated

- **Switch topics. Keep the work.** The interactive exercise resumes an earlier project inside the same ongoing Dot conversation. The example shows two of seven requests verified; a side discussion is not new evidence of completion. This is a worked example, not a benchmark of live account-wide recall.
- **Wiki and progress views.** The public site shows how linked topics, a request checklist, a dashboard, and the presentation can sit side by side. The [Comparison Wiki dashboard](https://selfawarenetworks.com/comparison-wiki/encyclopedia/methodology/progress/#surfaces) is a separate source of design inspiration: a reader can inspect what a progress total is counting.
- **Live site updates.** The public demonstration uses fictional data to show the intended experience of leaving a ChatGPT-hosted project site open while Dot updates it. This does not demonstrate arbitrary live editing across every page, device, or account.

## What remains a proposal

Automatic cross-conversation and historical Codex import, reliable account-wide extraction, provenance-preserving reconciliation when instructions change, and broad live-edit coverage require separate testing. The public demonstration does not promise universal access to years of history, real-time access to every project, or that no request can ever be missed. Useful acceptance tests include retaining an unfinished request across a topic change, reversing a completion count when its proof is invalidated, and showing a new revision only to authorized viewers.

## Record boundary

This dated Git snapshot records the wording, examples, and scope above. It is not a record of every prior iteration, a patent-priority finding, an independent performance evaluation, or evidence of OpenAI receipt. The public demonstration is a prototype of a proposal, not an announcement of an OpenAI product feature.
