# Preserving the earlier publication receipts

December 23, 2026. The earlier RPPA and Latest receipts verify the original releases, not a promise that a living entrance can never gain new reading links. This checkpoint retains the current public reader, homepage, purpose page, and Latest test's historical statement checks. It changes no HTML.

[Exact revision chain](historical-release-chain-20261223.json) records the changes from the already-pinned historical snapshots to the current files, one Git revision at a time. It preserves mixed CRLF/LF bytes. Each step carries the before and after SHA-256, line indices, and the exact old and new text. The final Latest verifier code step is the bounded change in this checkpoint.

The validator reconstructs the frozen bytes by reversing every step, checks both endpoints against independent existing receipt hashes, and replays every step to the current file. The original Latest navigation check still verifies the older entrance after removing the historically known navigation insertions, and separately checks all four current truth-statement blocks. The RPPA entrance test still checks a singular integration in the current page. No expected receipt hash was changed.

The 34 transitions were independently compared with their committed Git snapshots (or the final reviewed verifier candidate); 38 negative checks rejected altered patches or current content. A future authorized edit to a recorded path requires a new exact, reviewed revision step and the same replay checks; an unrecorded change remains a failing check. Do not replace the historical receipt hash with a later file hash.

This repairs a publication-integrity gate, not evidence for a theological or historical claim.
