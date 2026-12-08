# Progress

Updated 8 December 2026.

## Completed

- Preserved the two syllabus screenshots and both college PDFs. Indexed 119 PDF pages and 297 numbered entries with original sheet, question number and physical page references.
- Built a runnable React/Vite application with six study tracks, lesson navigation, searchable practice and reference, a revision guide, bookmarks, weak-topic summaries, activity, personal notes and backup/restore.
- Authored 53 lessons across Start From Zero and the five official syllabus modules. Each lesson has a beginner example, a worked exam-style example and a checkpoint.
- Included 138 worked reference entries. Standard string, list, tuple, dictionary and set methods are covered. Other keywords, functions, modules and source calls are searchable, with some indexed entries awaiting worked examples.
- Built a local Pyodide lab with input, editable examples, stdout/errors, output checks and automatic timeout. Bundled NumPy and Pandas. Added step-through models, a loop and pattern builder, and a string-slicing explorer.
- Added module revision sheets, comparisons, problem-selection guidance, flashcards, and a short timed supplemental practice set.
- Added hand-written problem breakdowns for 32 priority questions. Other questions use the retained college answer, generated syntax-based annotations where possible, sample trace data where available, and shared study guidance.

## Hosting

- Published the production app on [GitHub Pages](https://x-ayush-x.github.io/python-academy/) from the [GitHub repository](https://github.com/x-ayush-x/python-academy). Pushes to `main` trigger the Pages workflow.
- The live desktop and mobile smoke tests passed, including Python input, NumPy and Pandas. Both college PDFs returned valid PDF responses from the live site.
- Added a shared password screen for the study interface. A tab stays unlocked across refreshes and can be relocked from the toolbar. GitHub Pages serves the underlying files publicly.

## Coverage and verification

- 297 numbered questions indexed. 292 runnable answer samples executed, of which 73 matched a recorded reference output. Five source explanations are prose only.
- 244 authored example outputs matched exactly. Eleven explicit boundary checks and four corrections passed.
- Build and desktop/mobile smoke checks passed, including the browser Python runtime. Original source SHA-256 hashes matched the initial inventory.
- See [QUESTION_COVERAGE.md](QUESTION_COVERAGE.md), [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md), and [PYTHON_VERIFICATION.md](PYTHON_VERIFICATION.md) for the supporting details.

## Open work

- Side-by-side transcription review of every original prompt, answer, wrap, and multi-part boundary. The current importer and PDF spot checks cover numbering and common formatting issues.
- Bespoke plain-English walkthroughs and problem-specific dry-run commentary for the remaining college questions. Current generated line notes explain syntax or statement purpose, with limited explanation of why each choice fits that particular problem.
- Complete the pending reference entries for advanced operations, built-ins, standard library modules, NumPy, Pandas, and project-specific methods. Add manually reviewed receiver/type attribution for shared method names.
- Broaden edge-case testing, add a full-length mock examination, and verify Safari, Firefox and assistive technology.

## Exact next task

Start with Foundation Q1–Q31. Compare the prompt and source blocks against the physical PDF page, correct any wraps in \`scripts/import_sources.py\`, and add a curated plan, explanation and a small dry-run example for each still-generic question. Preserve IDs such as \`foundation-q13\`. Regenerate the report only when its inputs change, then run the content checker and build.

Key files are \`src/content/questions.json\` for the source index, \`src/content/tutoring.js\` for curated guidance, \`scripts/verify.py\` for the run report, and \`src/study.jsx\` for the collapsed answer and practice view.
