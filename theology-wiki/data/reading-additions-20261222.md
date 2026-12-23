# December 22 reading additions and preservation repair

The [reading addition record](reading-additions-20261222.json) preserves four previously committed, additive reader changes separately from their historical Markdown. The reader checks the exact preserved source hash, the unique insertion marker, and the exact assembled reading hash before displaying them. The source links and public corpus continue to refer to the preserved source edition. If validation fails, the reader shows that source and reports the supplement is unavailable. The record's reading revision is [the prior committed reading text](https://github.com/v5ma/v5ma.github.io/commit/f02bbca9a00510bfe9740de99cc3ec7c897aa16c), not a new original date.

- Connected Arguments: the three illustrated evidence stops (Met 19.2.16, LOC War Scroll photograph, Cleveland 1999.46).
- Evidence Workbench: the James witness matrix link.
- Onias, Egypt and Priestly Continuity: the Sirach route comparison.
- Thomas Sayings and Transmission: the Greek and Coptic leaf G link.

The non-reader manuscript `authority/manuscripts/two-failures-of-sacred-authority.md` retains its originally indexed bytes; its added link remains visible in the [HTML reading edition](../authority/two-failures-of-sacred-authority.html#section-6). The corpus copy of Connected Arguments is restored to its already-recorded hash, with the added text retained in the reading layer. No original source, transcript or corpus index is re-dated. The exact historical and assembled hashes are in the JSON record.

## Earlier static page revisions

The historical preservation baseline and receipt chain remain unchanged except for the normal registered-page revision receipt for the seven previously changed HTML files. The prior expected bytes were located in these public commits:

| Page | Exact previous bytes | Existing subsequent changes |
| --- | --- | --- |
| Homepage | 840240913751a6c7fa0b7a709800a10ef9d98886 | bf3301b guided reading routes; corrected companion and reading-layer script cache keys |
| Latest | 49183d2a5ea06b3a91c0382c7a7c6802961ea643 | 2c9fa25 Greek James evidence link |
| Pattern validation protocol | 49183d2a5ea06b3a91c0382c7a7c6802961ea643 | 0e1e7ff market-access link |
| Prophecy partial success | 227e9fcfde7fb3ba9534ee96c9a30677083287ed | 0e1e7ff market-access link |
| RPPA index and full study | 227e9fcfde7fb3ba9534ee96c9a30677083287ed | 8901262 market-access link |
| SAN reader | 840240913751a6c7fa0b7a709800a10ef9d98886 | bb1c7e1 Jamesian appointment link, 44d5035 direct reading bookmark, reading-layer script cache key |

The archived Christology comparison retains its noindex declaration and link to the current Plain Speak edition. The archive test expects that one specific approved archive to be noindex and does not otherwise remove the noindex or private-record test.
