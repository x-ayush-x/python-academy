# Python verification

Updated 8 December 2026.

## College practice sheets

| Status | Number | Meaning |
| --- | ---: | --- |
| Sample output matched | 73 | A runnable reference sample completed and agreed with the recorded expected output after whitespace normalization. |
| Sample executed | 219 | A runnable reference sample completed and actual output was captured. No independent output comparison is recorded for the example. |
| Source explanation indexed | 5 | The college answer is prose without a separate runnable solution block. |
| Total numbered entries | 297 | 164 Foundation and 133 Advanced. |

The verifier runs transcribed Python in temporary folders with example input and required fixture files. Several debugging answers are patch fragments. The runner inserts those fragments into the source context, and the app preserves the original fragments separately. The runner records exact stdout and separate diagnostics. Successful sample execution does not establish correctness for all inputs.

The five prose-only answers are Advanced D6, D7, D10, D12 and D14. They are available in the application with their original prompts and explanations.

## Authored material

- CPython 3.12.16 checked 244 authored example outputs exactly. This includes two examples for each of the 53 lessons plus 138 worked reference examples.
- Eleven additional runs tested negative and zero parity, grade boundaries, small and composite primes, and factorial base cases.
- Four separately labeled corrections executed successfully. They cover input conversion in Foundation Q5, small sieve bounds, a tied score, and rotation of an empty list. The sieve and rotation corrections include edge assertions in their code.
- The content checker confirmed coverage of 297 stable question IDs, 53 stable lesson IDs, and the recorded question, lesson and prerequisite links. It checks indexed link targets rather than manually judging every mapping.

## Data and plotting

- NumPy and Pandas examples ran in the desktop verification process, and both bundled packages also ran in the browser.
- Six source examples that import Matplotlib ran with the non-interactive Agg backend. The checks saved seven figures in temporary folders. Browser-hosted Matplotlib is outside the bundled runtime.
- Source examples with randomness or timing are demonstrations. Their displayed measurements may depend on the environment.

## Browser and build

- \`npm run build\` generated the production app.
- Desktop Chrome at 1440 × 950 and mobile emulation at 390 × 844 passed the smoke test against the served production bundle.
- The browser test exercised navigation, persistence, question search, the collapsed college answer, line annotations, bookmarks, reference lookup, backup download and restore, mastery checklist, timed practice submission, real Python input/output, NumPy, Pandas, infinite-loop termination and string slicing.
- The same Chrome smoke suite passed against the live GitHub Pages deployment. Both hosted source PDFs were downloaded and checked for a valid PDF header.
- The password screen passed the local Chrome checks for blank and incorrect passwords, visibility toggle, successful unlock, deep links, tab refresh, relocking and mobile layout.
- Desktop and mobile screenshots were reviewed. A comprehensive assistive-technology audit and testing in Safari and Firefox are pending.

## Reproduction

- \`python3 scripts/import_sources.py\` needs pdfplumber.
- \`python3 scripts/verify.py --write\` needs a Python 3.12 environment with NumPy, Pandas and Matplotlib to reproduce the complete sample run. The script reports unavailable plotting dependencies explicitly.
- \`python3 scripts/check_content.py\` checks authored examples, corrections, selected boundary cases and link IDs.
- \`python3 scripts/report_coverage.py\` refreshes the question ledger after importing or verifying.
- \`node scripts/smoke.cjs\` uses Playwright and a running local app. Set \`ACADEMY_TEST_URL\` to test another local port, \`ACADEMY_PLAYWRIGHT\` for a bundled Playwright install, and \`ACADEMY_CHROME\` for a system Chrome executable.
