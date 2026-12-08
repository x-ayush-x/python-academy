"""Refresh the question coverage ledger after changing the import or verifier."""
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT/'src/content'
questions = json.loads((CONTENT/'questions.json').read_text())
verified = json.loads((CONTENT/'verification.json').read_text())
ledger = ['# Question coverage', '',
          'PDF page numbers are physical, 1-based. Page ranges include associated answer material. '
          'Every original numbered entry has a stable route. Concept tags are an extraction aid.',
          '', '## Totals', '',
          '| Sheet | Programming and demonstrations | Debugging | Output prediction | Projects | Total |',
          '| --- | ---: | ---: | ---: | ---: | ---: |']
for sheet in ('foundation','advanced'):
    items=[q for q in questions if q['sheet']==sheet]
    n=Counter(q['number'][0] for q in items)
    ledger.append(f'| {sheet.title()} | {n["Q"]} | {n["D"]+n["E"]} | {n["O"]+n["T"]} | {n["P"]} | {len(items)} |')

ledger += ['', '## Question-by-question ledger', '',
    '| Stable ID | PDF page | Format | Module | Prompt tags | Source verification |',
    '| --- | --- | --- | ---: | --- | --- |']
for q in questions:
    pages=str(q['page'])
    if q['endPage']!=q['page']:
        pages+=f'–{q["endPage"]}'
    status=verified.get(q['id'],{}).get('status','Pending')
    ledger.append(f'| {q["id"]} | {pages} | {q["kind"]} | {q["module"]} | {", ".join(q["explicit"]) or "—"} | {status} |')
ledger += ['', '## Labeled multi-part items', '']
for q in questions:
    if q.get('subparts'):
        ledger.append(f'- **{q["id"]}** · {"; ".join(q["subparts"])}.')
ledger += ['', 'Additional multi-action prompts are preserved together under their original question numbers. A manual granular sub-question audit is still open.']
(ROOT/'QUESTION_COVERAGE.md').write_text('\n'.join(ledger)+'\n')
