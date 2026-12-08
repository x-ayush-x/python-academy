# Content inventory

## Source files

| File in project root | Pages | Indexed material |
| --- | ---: | --- |
| Python Practice Assignment – Foundation Level (Easy and Medium).pdf | 48 | Q1–Q112, E1–E22, O1–O30 |
| Python Practice Assignment – Advanced Level (For High Achievers).pdf | 71 | Q1–Q87, D1–D18, T1–T24, Project 1–4 |
| Syllabas part 1.png | 1 screenshot | Official Modules 1 and 2 |
| Syllabus part 2.png | 1 screenshot | Official Modules 3, 4 and 5 |

The PDFs are indexed by physical page and remain available from every question. All 119 PDF pages were extracted with pdfplumber and visually skimmed as contact sheets made from PDFKit renders. Both syllabus screenshots were read directly. Text-layer extraction joined wrapped paragraphs and reconstructed code indentation from font and horizontal position. Several lines were spot-checked against the layout and repaired. A word-by-word comparison of every displayed prompt and answer against the printed page remains open.

## Official curriculum cross-check

| Image | Track | Lesson topics covered |
| --- | --- | --- |
| Part 1 | Module 1 | Computational thinking, Python applications and ecosystem, installation and IDEs, literals and types, input/output and conversion, arithmetic and conditions, tracebacks, lists and tuples, grade exercise |
| Part 1 | Module 2 | Strings, indexing and slicing, methods, while, for and range, loop control, nested loops and patterns, list comprehension, membership, enumerate, zip, dictionaries and sets, collection exercise |
| Part 2 | Module 3 | Function calls and argument types, scope and LEGB, lambda, map/filter, math/random/statistics/datetime, recursion and its applications, modular challenge |
| Part 2 | Module 4 | File modes and exceptions, classes and objects, attributes/methods, self and initialization, object interaction, encapsulation and abstraction, inheritance, polymorphism, UML, integrated OOP exercise |
| Part 2 | Module 5 | NumPy creation, indexing, masks and broadcasting, Pandas Series and DataFrames, selection, filtering, sorting and aggregation, industry uses, data challenge, course review and peer-check exercise |
| Supplemental | Start From Zero | Seven lessons on program execution, values, symbols, calls, sequences, arithmetic, and errors, with the school terminology introduced in simple language |

The practice PDFs have seven units with additional topics such as bitwise operators, decorators, generators, advanced algorithms and Matplotlib. The application keeps the source unit number and maps the question to one of the five official modules for study. Advanced extensions do not add official syllabus modules.

## Content sources and mappings

- \`src/content/questions.json\` contains question blocks, source answer blocks, sheet, question number, start/end pages, unit, inferred module, difficulty, prompt and answer call names, and source notes.
- \`src/content/course.js\`, \`core.js\` and \`extended.js\` contain 53 lesson records, prerequisite links, examples and checkpoints. All six tracks have authored examples.
- \`src/content/reference.js\`, \`reference_python.json\` and \`quick-reference.js\` supply worked method/function entries and searchable outlines. All standard public string, list, tuple, dictionary and set methods have worked entries.
- \`src/content/verification.json\` records one sample run or an explicit prose-only status for every numbered item. It also carries token and syntax-tree analysis, execution traces where available, and separately labeled corrections.
- Exam Guide → Source inventory shows observed named calls and concept frequencies. These counts use extracted spelling. A mention can prohibit a function, and the same method spelling can belong to several types. Use the original question and solution to confirm context.
- \`QUESTION_COVERAGE.md\` lists all 297 numbered entries with verification status.

## Source issues and interpretations

- **Foundation Q5** · Inputs are always strings until you convert them. The source demonstrates types of literal values instead of actually reading the three inputs.
- **Foundation Q44** · “Second largest” is ambiguous with duplicate maxima. The supplied example suggests using the second distinct value.
- **Foundation Q69** · The source includes answers in inline comments. The practice view initially masks those comments and keeps the full prompt available.
- **Foundation Q75, Q94–Q95, Q105–Q108** · Examples depend on a second file, a prior table, or a sample input file. The verification harness supplies that context separately.
- **Advanced Q2** · The 1-bit counting implementation assumes nonnegative integers. Python integers do not have a fixed signed bit width.
- **Advanced Q12** · The supplied sieve indexes 0 and 1 unconditionally. The linked correction handles bounds below 2.
- **Advanced Q25** · Parts (a) and (b) include starter loops interleaved with the answers. Parts (c) and (d) give data and the answer but omit the starter loop.
- **Advanced Q26** · The reference categorizes a tie as a drop of zero marks. The linked correction uses a separate unchanged case.
- **Advanced Q30** · The source reverses list parts in place with direct swaps. The remainder step divides by zero for an empty list. The linked correction adds an early return.
- **Advanced D6** · Integer identity depends on object sharing. Comparing compiled integer literals with \`is\` can disagree with the printed explanation. Equality should be checked with \`==\`.
- **Formatting** · The source PDFs wrap some Python statements and comments over visual lines. The importer contains targeted repairs for those wraps. The PDFs remain the authority for exact layout and wording.
