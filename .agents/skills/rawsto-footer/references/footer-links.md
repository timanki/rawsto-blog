# Footer link data and blog href mapping

## Upstream rawsto.co data (`Footer.svelte`)

| Column | Label | Href | External |
| --- | --- | --- | --- |
| Product | Features | `/features` | no |
| Product | Pricing | `/pricing` | no |
| Product | Guides | `/guides` | no |
| Product | Blog | `https://blog.rawsto.co` | **yes** (`target="_blank" rel="noreferrer"`) |
| Product | About | `/about` | no |
| Product | Releases | `/releases` | no |
| Support | Contact | `/contact` | no |
| Support | Help & Support | `/contact` | no |
| Support | Report Abuse | `/contact` | no |
| Legal | Terms of Service | `/terms` | no |
| Legal | Privacy Policy | `/privacy` | no |
| Legal | Cookie Policy | `/cookies` | no |
| Legal (conditional) | Privacy choices (button) | opens consent preferences | - |
| Tools heading | Tools | `/tools` | no |

## Tool links (28)

| # | Label | Href (upstream) | Blog href |
| --- | --- | --- | --- |
| 1 | Word Counter | `/tools/word-counter` | `https://rawsto.co/tools/word-counter` |
| 2 | Character Counter | `/tools/character-counter` | `https://rawsto.co/tools/character-counter` |
| 3 | Paragraph Counter | `/tools/paragraph-counter` | `https://rawsto.co/tools/paragraph-counter` |
| 4 | Sentence Counter | `/tools/sentence-counter` | `https://rawsto.co/tools/sentence-counter` |
| 5 | Syllable Counter | `/tools/syllable-counter` | `https://rawsto.co/tools/syllable-counter` |
| 6 | Case Converter | `/tools/case-converter` | `https://rawsto.co/tools/case-converter` |
| 7 | Remove Duplicate Lines | `/tools/remove-duplicate-lines` | `https://rawsto.co/tools/remove-duplicate-lines` |
| 8 | Sort Lines Alphabetically | `/tools/sort-lines-alphabetically` | `https://rawsto.co/tools/sort-lines-alphabetically` |
| 9 | Find and Replace Text | `/tools/find-and-replace-text` | `https://rawsto.co/tools/find-and-replace-text` |
| 10 | Remove Extra Spaces | `/tools/remove-extra-spaces` | `https://rawsto.co/tools/remove-extra-spaces` |
| 11 | Text Reverser | `/tools/text-reverser` | `https://rawsto.co/tools/text-reverser` |
| 12 | Reading Time Calculator | `/tools/reading-time-calculator` | `https://rawsto.co/tools/reading-time-calculator` |
| 13 | Slug Generator | `/tools/slug-generator` | `https://rawsto.co/tools/slug-generator` |
| 14 | Word Frequency Counter | `/tools/word-frequency-counter` | `https://rawsto.co/tools/word-frequency-counter` |
| 15 | Line Numbering | `/tools/line-numbering` | `https://rawsto.co/tools/line-numbering` |
| 16 | Line Counter | `/tools/line-counter` | `https://rawsto.co/tools/line-counter` |
| 17 | Keyword Density Checker | `/tools/keyword-density-checker` | `https://rawsto.co/tools/keyword-density-checker` |
| 18 | Text Cleaner | `/tools/text-cleaner` | `https://rawsto.co/tools/text-cleaner` |
| 19 | Remove Empty Lines | `/tools/remove-empty-lines` | `https://rawsto.co/tools/remove-empty-lines` |
| 20 | Reverse Line Order | `/tools/reverse-line-order` | `https://rawsto.co/tools/reverse-line-order` |
| 21 | Remove Line Breaks | `/tools/remove-line-breaks` | `https://rawsto.co/tools/remove-line-breaks` |
| 22 | Column to Comma List | `/tools/column-to-comma-separated-list` | `https://rawsto.co/tools/column-to-comma-separated-list` |
| 23 | Comma List to Column | `/tools/comma-separated-list-to-column` | `https://rawsto.co/tools/comma-separated-list-to-column` |
| 24 | Word Shuffler | `/tools/word-shuffler` | `https://rawsto.co/tools/word-shuffler` |
| 25 | HTML Entity Encoder/Decoder | `/tools/html-entity-encoder-decoder` | `https://rawsto.co/tools/html-entity-encoder-decoder` |
| 26 | Random Word Picker | `/tools/random-word-picker` | `https://rawsto.co/tools/random-word-picker` |
| 27 | Text Compare | `/tools/text-compare` | `https://rawsto.co/tools/text-compare` |
| 28 | Fancy Text Generator | `/tools/fancy-text-generator` | `https://rawsto.co/tools/fancy-text-generator` |

## Blog mapping summary

- Prefix every main-app path with `appOrigin` (`https://rawsto.co`, no trailing slash).
- Product `Guides` becomes the blog guide index: `/guide`.
- Product `Blog` becomes internal `/` (or `/guide` if the blog root redirects there), with
  `external: false` - never link the blog to itself with `target="_blank"`.
- Support, Legal and Tools remain untouched in label/order; only their base origin changes.
- The 28 tools are intentionally kept on the blog footer even though they live on the main
  domain.
- If your blog is served under a path prefix or preview origin, make the origin a single
  config value (`APP_ORIGIN` / `appOrigin` prop) rather than editing 40 links.
