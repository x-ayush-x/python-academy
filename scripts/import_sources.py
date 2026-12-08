"""Import the local PDF text layers while preserving physical page references.

Requires pdfplumber. The import is a transcription aid. Check visual wraps,
starter blocks, figures and answer boundaries against the PDFs before review.
"""
import builtins
import json
import re
from pathlib import Path

import pdfplumber

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'src/content/questions.json'
HEADER = re.compile(r'^(?:([QEODT]\d+)\. \[(Easy|Medium|Hard|Challenge)\](?: (.*))?|(Project (\d+) – .+) \[(Challenge)\])$')
UNIT = re.compile(r'^Part A\s+–\s+Unit\s+(\d+)')
FUNCTIONS = set(dir(builtins))
PATTERN = re.compile(r'^(?:\*+(?: \*+)*|\d(?: \d+)*)$')
EXPLICIT = {
    'conditions': r'\bif-elif-else\b|\bconditional statements?\b',
    'arithmetic': r'\b(?:quotient|remainder|floor division|operators?|addition|percentage)\b',
    'input-output': r'\b(?:input\(\)|print\(\)|asks? the user|entered by the user)\b',
    'lists': r'\b(?:lists?|matrices)\b',
    'strings': r'\bstrings?\b',
    'slicing': r'\bslic(?:e|es|ing)\b',
    'loops': r'\b(?:for loop|while loop|loops?|range\(\))\b',
    'patterns': r'\b(?:pattern|nested loop|triangle|diamond)\b',
    'dictionary': r'\b(?:dictionar(?:y|ies)|key-value)\b',
    'sets': r'\bsets?\b',
    'functions': r'\bfunctions?\b',
    'arguments': r'\b(?:arguments?|parameters?)\b|\*args|\*\*kwargs',
    'scope': r'\b(?:scope|local variable|global variable|closure)\b',
    'functional': r'\blambda\b|\b(?:map|filter)\(',
    'modules': r'\b(?:module|math|random|statistics|datetime)\b',
    'recursion': r'\brecurs(?:ion|ive|ively)\b',
    'files': r'\b(?:files?|CSV|JSON)\b',
    'exceptions': r'\b(?:exception|try-except|raise|catch|error)\b',
    'oop': r'\b(?:class|classes|object|attributes?)\b',
    'inheritance': r'\b(?:inheritance|inherit|overriding|polymorphism)\b',
    'numpy': r'\b(?:NumPy|np\.|ndarray|matrix|array)\b',
    'pandas': r'\b(?:Pandas|DataFrame|Series|pivot table|groupby)\b',
    'tuples': r'\btuples?\b',
}
BASE = {1: 'arithmetic', 2: 'loops', 3: 'strings', 4: 'dictionary', 5: 'functions', 6: 'oop', 7: 'numpy'}
MODULE = {1: 1, 2: 2, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5}
NOTES = {
    'foundation-q5': 'input() returns text for all three examples. Converting the input first answers a different question.',
    'foundation-q44': 'The prompt does not define whether second largest means second distinct value. The sheet example uses distinct values. Decide how to handle ties and lists with fewer than two distinct values.',
    'foundation-q69': 'The code is part of the question. Predict the output before checking it.',
    'foundation-q75': 'This exercise needs two files. The first block belongs in mytools.py and the second in the calling script.',
    'foundation-q94': 'This exercise continues from the notes.txt created in Q93.',
    'foundation-q105': 'This exercise reuses the DataFrame from Q104.',
    'advanced-q2': 'The question has three labeled parts, (a), (b) and (c). For part (c), the source implementation assumes a nonnegative integer.',
    'advanced-q12': 'The source sets indexes 0 and 1 directly. A solution that handles N = 0 should return an empty list before indexing.',
    'advanced-q23': 'The allowed special characters and the treatment of Unicode should be stated explicitly if those details matter.',
    'advanced-q25': 'Parts (a) and (b) show starter loops. Parts (c) and (d) supply data but omit the starter loop the question refers to. The PDF interleaves starter code and answers.',
    'advanced-q82': 'Run Q81 first to provide the merged table.',
    'advanced-q87': 'The reference uses generated data. The predicted value depends on the random seed and the generated dataset.',
}
PDF_WRAPS = {
    'advanced-q23': [('an\nuppercase letter', 'an uppercase letter')],
    'advanced-q41': [('{topper}\n({best})', '{topper} ({best})')],
    'advanced-q66': [('ending\n{self.card_no', 'ending {self.card_no')],
    'advanced-q71': [('not a\nnumber', 'not a number')],
    'advanced-q74': [('Python is\ngreat.', 'Python is great.')],
    'advanced-q82': [('subject"])\n["score"]', 'subject"])["score"]')],
    'advanced-q84': [('impossible\nages', 'impossible ages')],
    'advanced-q87': [('4.52\n* hours', '4.52 * hours'), ('Best fit\nline', 'Best fit line')],
    'advanced-project-1': [('copies +\nbook.copies', 'copies + book.copies'), ('MAX_BOOKS}\nbooks', 'MAX_BOOKS} books')],
}
SUBPARTS = {
    'advanced-q2': ['(a) even check', '(b) power of 2 check', '(c) count 1 bits'],
    'advanced-q25': ['(a) squares', '(b) even numbers', '(c) pass or fail', '(d) flatten a list'],
    'advanced-q83': ['(a) Monthly total sales', '(b) Product total, average and best sale', '(c) Best day of the week'],
}

def source_lines(path, sheet):
    rows = []
    with pdfplumber.open(path) as pdf:
        for page_number, page in enumerate(pdf.pages, 1):
            for line in page.extract_text_lines(x_tolerance=1.4):
                value = line['text'].strip()
                if not value or value.startswith('Python Practice Assignment –') or re.fullmatch(r'Page \d+ of \d+', value):
                    continue
                first = line['chars'][0]
                if 'Serif' in first['fontname'] and first['size'] >= 13 and not re.match(r'^Part [A-D]|^Project ', value):
                    continue
                mono = 'Mono' in first['fontname'] and line['x0'] >= 53 and first['size'] < 11
                indent = max(0, round((line['x0'] - 55) / 6.3)) if mono else 0
                rows.append((page_number, value, mono, indent))
    return rows

def render(rows):
    blocks = []
    for _, value, mono, indent in rows:
        kind = 'code' if mono else 'text'
        value = ' ' * indent + value
        if blocks and blocks[-1]['kind'] == kind:
            blocks[-1]['text'] += ('\n' if mono else ' ') + value
        else:
            blocks.append({'kind': kind, 'text': value})
    return blocks

def split_question(qid, number, lines):
    prefix = number[0]
    if qid == 'foundation-q69':
        return lines.copy(), []
    if qid == 'foundation-q75':
        index = next(i for i, row in enumerate(lines) if row[1].startswith('# File: main.py'))
        return lines[:index], lines[index:]
    if qid == 'advanced-q25':
        # The PDF mixes the starter loops and the college answers in one block.
        indexes = [i for i, row in enumerate(lines) if not re.search(r'(_lc =|^print\()', row[1])]
        return [lines[i] for i in indexes], lines
    if prefix in 'EODT':
        marker = r'^(?:Answer\b|Output\b|What happens\b|Cause\b|Fix\b|Error\b|Explanation\b|Why\b|Result\b)'
    else:
        marker = None
    if marker:
        for index, row in enumerate(lines):
            if not row[2] and re.match(marker, row[1], re.I):
                return lines[:index], lines[index:]
    for index, row in enumerate(lines):
        if row[2] and prefix not in 'EODT':
            if qid in {'foundation-q27', 'foundation-q28'} or PATTERN.fullmatch(row[1]):
                if PATTERN.fullmatch(row[1]):
                    continue
            return lines[:index], lines[index:]
    return lines, []

def symbols(text, code):
    calls = set(re.findall(r'(?<![\w.])(\w+)\s*\(', text + '\n' + code))
    methods = set(re.findall(r'\.([A-Za-z_]\w*)\s*\(', text + '\n' + code))
    return sorted(calls & FUNCTIONS), sorted(methods)

def make_question(sheet, match, unit, first, continuation):
    number = match.group(1) or 'Project ' + match.group(5)
    difficulty = match.group(2) or match.group(6)
    heading = match.group(3) if match.group(1) else match.group(4)
    qid = sheet + '-' + number.lower().replace(' ', '-')
    prompt, answers = split_question(qid, number, continuation)
    if heading and match.group(1):
        prompt.insert(0, (first, heading, False, 0))
    if match.group(4):
        prompt.insert(0, (first, heading.split(' – ', 1)[-1], False, 0))
    question_blocks = render(prompt)
    answer_blocks = render(answers)
    for block in answer_blocks:
        if block['kind'] == 'code':
            for before, after in PDF_WRAPS.get(qid, []):
                block['text'] = block['text'].replace(before, after)
    prompt_text = ' '.join(b['text'] for b in question_blocks)
    solution_text = ' '.join(b['text'] for b in answer_blocks)
    explicit, suggested = [], []
    for topic, rule in EXPLICIT.items():
        if re.search(rule, prompt_text, re.I):
            explicit.append(topic)
        elif re.search(rule, solution_text, re.I):
            suggested.append(topic)
    if unit and not explicit and BASE[unit] not in suggested:
        suggested.append(BASE[unit])
    fn_required, methods_required = symbols(prompt_text, '')
    fn_used, methods_used = symbols('', solution_text)
    kind = {'Q':'Programming', 'E':'Debugging', 'D':'Debugging', 'O':'Output prediction', 'T':'Output prediction', 'P':'Mini-project'}[number[0]]
    if qid == 'foundation-q69':
        kind = 'Output prediction'
    if qid == 'advanced-q5':
        kind = 'Explanation and demonstration'
    if kind not in {'Programming', 'Mini-project'} or not unit:
        module = next((candidate for key, candidate in [('pandas', 5), ('numpy', 5), ('files', 4), ('oop', 4), ('exceptions', 4), ('functions', 3), ('recursion', 3), ('loops', 2), ('dictionary', 2), ('strings', 2)] if key in explicit + suggested), MODULE.get(unit, 1))
    else:
        module = MODULE[unit]
    return dict(id=qid, sheet=sheet, number=number, difficulty=difficulty, unit=unit,
                module=module, kind=kind, page=first,
                endPage=continuation[-1][0] if continuation else first,
                prompt=question_blocks, sourceAnswer=answer_blocks,
                explicit=explicit, suggested=suggested,
                functions=fn_required, methods=methods_required,
                solutionFunctions=fn_used, solutionMethods=methods_used,
                subparts=SUBPARTS.get(qid, []), note=NOTES.get(qid, ''))

def collect(path, sheet):
    result = []
    unit = None
    match = None
    lines = []
    for row in source_lines(path, sheet):
        _, value, mono, _ = row
        next_header = HEADER.fullmatch(value) if not mono else None
        boundary = UNIT.match(value) if not mono else None
        section = re.match(r'^Part [BCD]\s+–', value) if not mono else None
        if boundary or section or next_header:
            if match:
                result.append(make_question(sheet, match, unit, first, lines))
                match = None
            if boundary:
                unit = int(boundary.group(1))
            if section:
                unit = None
            if next_header:
                match = next_header
                first = row[0]
                lines = []
        elif match:
            lines.append(row)
    if match:
        result.append(make_question(sheet, match, unit, first, lines))
    return result

def main():
    index = []
    for sheet in ('foundation', 'advanced'):
        path, = ROOT.glob(f'*{sheet.title()} Level*.pdf')
        index.extend(collect(path, sheet))
    counts = {sheet: sum(q['sheet'] == sheet for q in index) for sheet in ('foundation', 'advanced')}
    assert counts == {'foundation': 164, 'advanced': 133}, counts
    assert len({q['id'] for q in index}) == len(index)
    OUTPUT.write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n')
    print(counts)

if __name__ == '__main__':
    main()
