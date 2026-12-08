"""Execute transcribed examples and record exactly what each run establishes."""
import argparse
import ast
import concurrent.futures
import importlib.util
import io
import json
import keyword
import os
import re
import subprocess
import sys
import tempfile
import tokenize
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / 'src/content'
QUESTIONS = json.loads((CONTENT / 'questions.json').read_text())
BY_ID = {row['id']: row for row in QUESTIONS}
INPUTS = {
    'q1':'Asha', 'q2':'12\n4', 'q3':'4\n5', 'q4':'0', 'q5':'25', 'q6':'4\n9',
    'q7':'17', 'q8':'1000\n5\n2', 'q9':'3725', 'q10':'482', 'q11':'18', 'q12':'100\n2',
    'q13':'12', 'q14':'-4', 'q15':'2\n9\n4', 'q16':'75', 'q17':'2000', 'q18':'',
    'q19':'4', 'q20':'5', 'q21':'5', 'q22':'123', 'q23':'121', 'q24':'17', 'q25':'7',
    'q27':'4', 'q28':'4', 'q29':'2\n9\n7', 'q30':'', 'q31':'1\n2\n100\n3\n200\n4',
    'q32':'Python', 'q33':'Python', 'q34':'madam', 'q35':'Hello', 'q36':'Hi 2',
    'q37':'Learn Python today', 'q38':'rahul kumar sharma', 'q39':'asha@example.com',
    'q41':'1\n2\n3\n4\n5', 'q46':'6', 'q54':'Asha', 'q55':'banana',
    'q56':'red blue red', 'q61':'red blue\nblue green', 'q62':'The quick brown fox jumps over the lazy dog',
    'q96':'missing.txt', 'q88':'12\n0', 'q89':'cat', 'q90':'12\n3', 'q91':'wrong\n7', 'e2':'18',
}
ADVANCED_INPUTS = {'q8':'3\n5\n0', 'project 3':'4'}
EXPECTED = {
    'foundation-q1':'Enter your name: Welcome to Python, Asha!',
    'foundation-q13':'Enter a number: 12 is even',
    'foundation-q20':'Enter N: Sum = 15',
    'foundation-q24':'Enter a number: 17 is prime',
    'foundation-q76':'120',
    'advanced-q5':'0.30000000000000004\nFalse\nTrue\nTrue',
}
CONTEXT = {
    'foundation-q94':('notes.txt','First line\nSecond line\nThird line\n'),
    'foundation-q95':('notes.txt','First line\nSecond line\nThird line\n'),
    'foundation-q108':('sales.csv','Month,Product,Amount\nJan,Pen,30\nJan,Book,80\nFeb,Pen,25\n'),
}
DEPENDENCIES = { 'foundation-q105':'foundation-q104', 'foundation-q106':'foundation-q104',
                 'foundation-q107':'foundation-q104', 'advanced-q82':'advanced-q81' }
KNOWN = {
    'advanced-q25':'Parts (c) and (d) provide a comprehension but no starter loop to rewrite. The original exercises for those parts are incomplete.',
    'advanced-q7':'The fixed input is 185109 seconds. divmod extracts complete days, then hours and minutes from the remaining seconds.',
    'advanced-d6':'The use of is for numeric equality is the source bug. Literal integers can share an object within a compiled file, so the shown runtime result is implementation-dependent.',
    'advanced-q26':'The source labels a tie as dropped by 0. A real report should handle change == 0 separately.',
    'advanced-q30':'The in-place swap algorithm avoids temporary lists. The expression k % n raises ZeroDivisionError if the input list is empty.',
    'advanced-q12':'The source initializes indexes 0 and 1. Use an early return for n < 2 if zero or negative inputs are allowed.',
    'advanced-q9':'The for-else demonstration uses a fixed value of 97. A reusable check must reject values less than 2 before entering the divisor loop.',
}
TEACHING = {
    'foundation-q1': {
        'ask':'Ask for someone’s name and use the same name in a welcome message.',
        'plan':['Read a line of text and store it under the name name.','Write the fixed part of the greeting and leave a place for name.','Print the complete greeting. Try Asha and then a name with a space.'],
        'hint':'Which part changes each time someone runs your program?',
        'mistake':'If braces appear in the output, check whether your string has the f prefix in front of the opening quote.',
    },
    'foundation-q13': {
        'ask':'Read one whole number and decide whether it is even or odd.',
        'plan':['Turn the input text into an integer.','Divide by 2 and keep the remainder with %.','When the remainder equals zero, print Even. Otherwise, print Odd.'],
        'hint':'Pairs of 2 use all the items in 12. How many items would be left in 13?',
        'mistake':'Use == in the test. A single = attaches a value to a name.',
    },
    'foundation-q55': {
        'ask':'For each distinct character in the text, show how often it appears.',
        'plan':['Start with an empty dictionary.','Visit the characters one by one. Look up each character’s current count.','Start at zero for a new character, add one, and save the new count.'],
        'hint':'For banana, the second a needs to update the existing a entry.',
        'mistake':'Use a separate dictionary entry for each character. A single count variable cannot remember all the totals.',
    },
    'foundation-q76': {
        'ask':'Multiply the integers from 1 through n using a function that calls itself.',
        'plan':['Use 1 for factorial(0) and factorial(1).','For a larger number, ask for the factorial of the number one smaller.','Multiply that returned value by n and return the product.'],
        'hint':'If you already know 4! is 24, then 5! is 5 × 24.',
        'mistake':'Every recursive call needs to move toward the base case. A negative input needs an explicit plan.',
    },
}

TRACE_DRIVER = r'''
import json
import os
import reprlib
import sys
from pathlib import Path

path = Path("example.py")
source = path.read_text()
code = compile(source, str(path), "exec")
frames = []
last_state = {}

def record(frame, event, arg):
    if frame.f_code.co_filename != str(path):
        return None
    if event == "line" and len(frames) < 32:
        variables = ", ".join(f"{name} = {reprlib.repr(value)}" for name, value in frame.f_locals.items()
            if not name.startswith("__") and type(value) in (int, float, bool, str, tuple, list, set, dict, type(None)))
        key = (frame.f_code.co_name, frame.f_lineno)
        if last_state.get(key) != variables:
            frames.append([len(frames) + 1, frame.f_lineno, frame.f_code.co_name, variables])
            last_state[key] = variables
    return record

try:
    if not os.environ.get("ACADEMY_PLOT_CHECK"):
        sys.settrace(record)
    exec(code, {"__name__": "__main__", "__file__": str(path)})
finally:
    sys.settrace(None)
    Path("trace.json").write_text(json.dumps(frames))

if os.environ.get("ACADEMY_PLOT_CHECK"):
    import matplotlib.pyplot as plt
    for number in plt.get_fignums():
        plt.figure(number).savefig(f"verified-{number}.png")

'''

def code_from(entry):
    if entry['kind'] == 'Output prediction':
        return '\n'.join(b['text'] for b in entry['prompt'] if b['kind'] == 'code')
    blocks = []
    for i, block in enumerate(entry['sourceAnswer']):
        if block['kind'] == 'code' and not (i and re.match(r'^(?:Output\b|(?:Result|Sample output|Example output)\s*:|Sample sales\.csv)', entry['sourceAnswer'][i-1]['text'], re.I)):
            blocks.append(block['text'])
    return '\n'.join(blocks)

CORRECTIONS = {
    'foundation-q5': ('The source assigns values directly. To match the input requirement, read text with input().',
        'value = input("Enter a value: ")\nprint(type(value))'),
    'advanced-q12': ('The original indexes both flags 0 and 1. Return early for N below 2.',
        'def sieve(n):\n    if n < 2:\n        return []\n    prime = [True] * (n + 1)\n    prime[0] = prime[1] = False\n    for factor in range(2, n + 1):\n        if factor * factor > n:\n            break\n        if prime[factor]:\n            for multiple in range(factor * factor, n + 1, factor):\n                prime[multiple] = False\n    return [n for n, flag in enumerate(prime) if flag]\n\nassert sieve(0) == []\nassert sieve(1) == []\nassert sieve(2) == [2]\nprint(sieve(10))'),
    'advanced-q30': ('Retain the original two-index reversal and return early for an empty list before calculating k % n.',
        'def reverse_part(values, left, right):\n    while left < right:\n        values[left], values[right] = values[right], values[left]\n        left += 1\n        right -= 1\n\ndef rotate_right(values, k):\n    n = len(values)\n    if n == 0:\n        return\n    k = k % n\n    reverse_part(values, 0, n - 1)\n    reverse_part(values, 0, k - 1)\n    reverse_part(values, k, n - 1)\n\nvalues = [1, 2, 3, 4, 5]\nrotate_right(values, 2)\nassert values == [4, 5, 1, 2, 3]\nrotate_right(values, 5)\nassert values == [4, 5, 1, 2, 3]\nempty = []\nrotate_right(empty, 2)\nassert empty == []\nprint(values)'),
    'advanced-q26': ('A change of zero is shown as a drop. Give it its own label.',
        'names = ["Asha", "Ravi", "Zoya"]\nfirst = [72, 65, 88]\nsecond = [80, 60, 88]\nfor number, (name, before, after) in enumerate(zip(names, first, second), 1):\n    change = after - before\n    if change > 0:\n        status = "improved"\n    elif change < 0:\n        status = "dropped"\n    else:\n        status = "unchanged"\n    print(number, name, status)'),
}
DEBUG_CONTEXT = {
    'foundation-e11':'a, b, c, d = 10, 20, 30, 40\n{fix}\nprint(average)',
    'foundation-e12':'student = {"name": "Asha", "age": 19}\n{fix}',
    'foundation-e21':'import numpy as np\n{fix}',
    'foundation-e22':'import pandas as pd\ndf = pd.DataFrame({"Name": ["A", "B"], "Marks": [80, 90]})\n{fix}',
    'advanced-d4':'import copy\n{fix}',
    'advanced-d16':'names = ["Asha", "Ravi", "Zoya"]\n{fix}\nwith open("names.txt") as f:\n    print(f.read(), end="")',
    'advanced-d17':'import numpy as np\npixels = np.array([200, 150, 250], dtype=np.uint8)\n{fix}',
    'advanced-d18':'import pandas as pd\ndf = pd.DataFrame({"name": ["A", "B", "C"], "marks": [85, 40, 72], "attendance": [90, 95, 60]})\n{fix}',
}

def display_expected(q):
    for i, block in enumerate(q['sourceAnswer']):
        match = re.match(r'^Output\s*:\s*(.*?)(?:\s+Why:.*)?$', block['text'], re.I)
        if block['kind'] == 'text' and match:
            if match[1]:
                return re.sub(r' \(the line starts with a space\)$', '', match[1]).strip()
            if i+1 < len(q['sourceAnswer']) and q['sourceAnswer'][i+1]['kind']=='code':
                return q['sourceAnswer'][i+1]['text'].strip()
    return None

def whitespace(text):
    return [' '.join(line.split()) for line in text.strip().splitlines() if line.strip()]

def expression(node):
    return ast.unparse(node) if node is not None else ''

def describe(node):
    if isinstance(node, (ast.Assign, ast.AnnAssign)):
        targets = ', '.join(expression(t) for t in node.targets) if isinstance(node, ast.Assign) else expression(node.target)
        return f'Evaluate {expression(node.value)} first, then store the resulting value in {targets}.'
    if isinstance(node, ast.AugAssign):
        return f'Read the old value of {expression(node.target)}, apply the operator with {expression(node.value)}, then update that target.'
    if isinstance(node, ast.For):
        return f'Visit values from {expression(node.iter)} one at a time. Bind the next value to {expression(node.target)} and run the indented body.'
    if isinstance(node, ast.While):
        return f'Test {expression(node.test)} before every pass. Run the indented body while the test is true.'
    if isinstance(node, ast.If):
        return f'Evaluate {expression(node.test)}. Run this indented branch if the condition is true.'
    if isinstance(node, ast.Return):
        return f'End the current function call and send {expression(node.value) or "None"} back to its caller.'
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        return f'Define {node.name}. The names inside the parentheses accept values when the function is called.'
    if isinstance(node, ast.ClassDef):
        return f'Define the class {node.name}. Its indented block supplies data or actions for the class.'
    if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
        call = node.value
        name = expression(call.func)
        if name == 'print':
            return 'Evaluate the arguments inside the parentheses and display them in order. By default, print ends with a new line.'
        return f'Call {name} using the arguments inside the parentheses.'
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        return 'Make names from a module available to this code.'
    if isinstance(node, ast.With):
        return 'Enter a managed operation. Python runs its cleanup when the indented block ends.'
    if isinstance(node, ast.Try):
        return 'Run the body. If an exception occurs, Python checks the matching handlers.'
    if isinstance(node, ast.ExceptHandler):
        return f'Handle an exception matching {expression(node.type) or "any exception"}.'
    if isinstance(node, ast.Break):
        return 'Leave the nearest enclosing loop.'
    if isinstance(node, ast.Continue):
        return 'Skip the rest of this pass through the nearest loop.'
    if isinstance(node, ast.Pass):
        return 'Leave a statement in this block without doing anything.'
    return ''

def annotations(code):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    info = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.stmt, ast.ExceptHandler)):
            meaning = describe(node)
            if meaning:
                info.setdefault(node.lineno, meaning)
    return [[i,line,info.get(i, 'A comment for the reader. Python skips it.' if line.lstrip().startswith('#') else 'This line is part of the surrounding instruction or block.')]
            for i,line in enumerate(code.splitlines(),1) if line.strip()]

def lexical(code):
    keywords, operators = set(), set()
    try:
        for token in tokenize.generate_tokens(io.StringIO(code).readline):
            if token.type == tokenize.NAME and keyword.iskeyword(token.string):
                keywords.add(token.string)
            if token.type == tokenize.OP and token.string not in '()[]{},.':
                operators.add(token.string)
    except (tokenize.TokenError, SyntaxError):
        pass
    return sorted(keywords), sorted(operators)

def check(q):
    qid = q['id']
    code = code_from(q)
    keys, operators = lexical(code)
    result = {'keywords':keys,'operators':operators}
    if qid in TEACHING:
        result['teaching'] = TEACHING[qid]
    if not code:
        note = 'This answer has no separate runnable solution block.'
        if qid in KNOWN:
            note += ' ' + KNOWN[qid]
        return {**result,'status':'Source explanation indexed','note':note}
    if qid in DEBUG_CONTEXT:
        code = DEBUG_CONTEXT[qid].replace('{fix}', code)
    if qid in {'advanced-d9', 'advanced-d15'}:
        damaged = '\n'.join(block['text'] for block in q['prompt'] if block['kind']=='code')
        if qid == 'advanced-d9':
            before = damaged.index('    elif arr[mid]')
            after = damaged.index('data = ', before)
            code = damaged[:before] + code + '\n' + damaged[after:]
        else:
            before = damaged.index('\npoints = ')
            code = damaged[:before] + '\n' + code + '\n' + damaged[before:] + '\nprint(len(points))'
    if qid == 'advanced-q62':
        module, code = code.split('# File: main.py', 1)
        code = code.lstrip()
    if qid in CORRECTIONS:
        result['correction'] = CORRECTIONS[qid][1]
        result['correctionNote'] = CORRECTIONS[qid][0]
    if qid in DEPENDENCIES:
        prelude = code_from(BY_ID[DEPENDENCIES[qid]])
        prelude = '\n'.join(line for line in prelude.splitlines() if not line.startswith('print('))
        code = prelude + '\n\n' + code
    stdin = (ADVANCED_INPUTS if q['sheet'] == 'advanced' else INPUTS).get(q['number'].lower(),'')
    if re.search(r'\binput\s*\(', code) and stdin:
        stdin += '\n'
        result['stdin'] = stdin
    elif stdin:
        if qid in CORRECTIONS:
            result['correctionStdin'] = stdin
        stdin = ''
    result['lines'] = annotations(code)
    result['techniques'] = techniques(code)
    plotting = bool(re.search(r'\bmatplotlib\b', code))
    if plotting and not importlib.util.find_spec('matplotlib'):
        return {**result,'status':'Not executed','note':'Matplotlib is unavailable in this verification environment.'}
    if '\u0000' in code or re.search(r'(?m)^\s*(?:import|from)\s+(?:subprocess|socket|requests|urllib|shutil)\b|\b(?:eval|exec|__import__)\s*\(',code):
        return {**result,'status':'Not executed','note':'This sample requires a manual execution review.'}
    if re.search(r'\binput\(',code) and not stdin:
        return {**result,'status':'Not executed','note':'An example input fixture is still needed.'}
    try:
        ast.parse(code)
    except SyntaxError as error:
        return {**result,'status':'Transcription review needed','note':f'Python could not parse the extracted block at line {error.lineno}: {error.msg}. Check PDF line wrapping and block boundaries.'}
    with tempfile.TemporaryDirectory(prefix='academy-verify-') as directory:
        location = Path(directory)
        if qid in CONTEXT:
            name, text = CONTEXT[qid]
            (location / name).write_text(text)
        if qid == 'advanced-q62':
            (location / 'geometry.py').write_text(module)
        if qid == 'foundation-q75':
            module = '\n'.join(b['text'] for b in q['prompt'] if b['kind']=='code')
            (location / 'mytools.py').write_text(module)
        (location / 'example.py').write_text(code)
        (location / 'driver.py').write_text(TRACE_DRIVER)
        environment = {**os.environ,'PYTHONHASHSEED':'0','MPLBACKEND':'Agg','MPLCONFIGDIR':directory,'OPENBLAS_NUM_THREADS':'1'}
        if plotting:
            environment['ACADEMY_PLOT_CHECK'] = '1'
        try:
            proc = subprocess.run([sys.executable,'driver.py'], cwd=location, input=stdin, env=environment,
                text=True, capture_output=True, timeout=35 if plotting else 10, check=False)
        except subprocess.TimeoutExpired:
            return {**result,'status':'Execution timed out','note':'The ten-second sample run did not complete.'}
        if plotting:
            result['figures'] = len(list(location.glob('verified-*.png')))
        trace_path = location / 'trace.json'
        trace = json.loads(trace_path.read_text()) if trace_path.exists() and qid not in DEPENDENCIES else []
    result.update(output=proc.stdout.rstrip('\n')[:3800], trace=trace)
    if proc.stderr.strip():
        result['stderr'] = proc.stderr.replace(directory, '<example>').strip()[-1600:]
    if proc.returncode != 0:
        return {**result,'status':'Runtime review needed','note':'The displayed sample did not finish successfully. Read the diagnostics and check the PDF or input fixture.'}
    if qid not in {'foundation-q75','advanced-q62'} and qid not in CONTEXT and not re.search(r'\bmatplotlib\b',code):
        result['code'] = code
    expected = display_expected(q) or EXPECTED.get(qid)
    if expected is not None and whitespace(expected) == whitespace(proc.stdout):
        status = 'Sample output matched'
        note = 'The recorded run agreed with the reference sample after normalizing whitespace.'
    elif expected is not None:
        status = 'Output difference to review'
        note = 'The recorded run differs from the reference output. Check the printed answer, input and Python version.'
    else:
        status = 'Sample executed'
        note = 'The example ran to completion. This records one run and does not certify the full question or its edge cases.'
    if re.search(r'\bmatplotlib\b',code):
        note += ' The checks used a non-interactive plotting backend. The browser lab does not bundle Matplotlib.'
    if qid in KNOWN:
        note += ' ' + KNOWN[qid]
    if qid in DEBUG_CONTEXT or qid in {'advanced-d9','advanced-d15','advanced-q62'}:
        note += ' The run placed the repair or caller in its source context.'
    if qid in DEPENDENCIES or qid in CONTEXT or qid == 'foundation-q75':
        note += ' The verification run supplied the prerequisite example or a sample file.'
    return {**result,'status':status,'note':note}

def techniques(code):
    mapping = {
        ast.For:'for loop', ast.While:'while loop', ast.If:'conditional', ast.IfExp:'conditional expression',
        ast.ListComp:'list comprehension', ast.DictComp:'dictionary comprehension', ast.SetComp:'set comprehension',
        ast.GeneratorExp:'generator expression', ast.FunctionDef:'function definition', ast.Lambda:'lambda',
        ast.ClassDef:'class definition', ast.With:'context manager', ast.Try:'exception handler', ast.Raise:'raise an exception',
        ast.Slice:'slicing', ast.Subscript:'index or key lookup', ast.Dict:'dictionary literal', ast.Set:'set literal',
        ast.Tuple:'tuple or unpacking', ast.JoinedStr:'f-string', ast.Yield:'generator function',
        ast.Match:'pattern matching', ast.Global:'global binding', ast.Nonlocal:'enclosing-scope binding',
    }
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    seen = {mapping[type(node)] for node in ast.walk(tree) if type(node) in mapping}
    for function in (node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)):
        if any(isinstance(call, ast.Call) and isinstance(call.func, ast.Name) and call.func.id == function.name for call in ast.walk(function)):
            seen.add('recursion')
    return sorted(seen)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    args=parser.parse_args()
    assert len(QUESTIONS)==297
    assert len(BY_ID)==297
    assert all(row['prompt'] for row in QUESTIONS)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results=dict(zip(BY_ID,pool.map(check,QUESTIONS),strict=True))
    if args.write:
        (CONTENT/'verification.json').write_text(json.dumps(results, ensure_ascii=False, separators=(',',':'))+'\n')
    print(sys.version.split()[0], dict(Counter(row['status'] for row in results.values())))
    for key,row in results.items():
        if 'review' in row['status'].lower() or row['status'] in {'Not executed','Execution timed out'}:
            print(key,row['status'],row.get('note',''))

if __name__=='__main__':
    main()
