"""Check all authored examples, stable IDs, internal lesson links and corrections."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
load = subprocess.run(['node', '--input-type=module', '-e', '''
import { lessons, prerequisites } from './src/content/course.js'
import { detailed } from './src/content/reference.js'
import { quick } from './src/content/quick-reference.js'
console.log(JSON.stringify({lessons, prerequisites, detailed, quick}))
'''], cwd=ROOT, check=True, capture_output=True, text=True)
content = json.loads(load.stdout)
folder = ROOT/'src/content'
questions = json.loads((folder/'questions.json').read_text())
reports = json.loads((folder/'verification.json').read_text())
supplemental = json.loads((folder/'reference_python.json').read_text())
lessons = content['lessons']
lesson_ids = {lesson['id'] for lesson in lessons}
question_ids = {question['id'] for question in questions}
assert len(lesson_ids) == len(lessons) == 53
assert len(question_ids) == len(questions) == 297
assert set(reports) == question_ids
assert all(target in question_ids for lesson in lessons for target in lesson.get('related', []))
assert all(target in lesson_ids for question in questions for target in question['explicit']+question['suggested'])
assert all(target in lesson_ids for key, values in content['prerequisites'].items() for target in [key,*values])
examples = 0
for item in lessons + content['detailed'] + content['quick'] + supplemental:
    name = item.get('id',item.get('name'))
    samples = [('code','output','stdin'), ('examCode','examOutput','examStdin')] if 'examCode' in item else [('code','output','stdin')]
    for code, output, stdin in samples:
        fixture = item.get(stdin) or ('Asha' if name == 'input' else '')
        with tempfile.TemporaryDirectory() as directory:
            process = subprocess.run([sys.executable,'-c',item[code]], input=fixture+'\n' if fixture else '',
                text=True,capture_output=True,cwd=directory,timeout=10)
        assert process.returncode == 0, (name,process.stderr)
        assert process.stdout.rstrip('\n') == item[output], (name,repr(process.stdout),repr(item[output]))
        examples += 1

for key, report in reports.items():
    if 'correction' in report:
        with tempfile.TemporaryDirectory() as directory:
            subprocess.run([sys.executable,'-c',report['correction']], cwd=directory, check=True,
                capture_output=True,text=True,timeout=10, input='25\n' if key=='foundation-q5' else '')

edge_cases = {
    'foundation-q13': [('0','0 is even'), ('-3','-3 is odd')],
    'foundation-q16': [('101','Invalid marks'), ('90','Grade A'), ('89','Grade B'), ('74','Grade C'), ('39','Grade F')],
    'foundation-q24': [('1','1 is not prime'), ('2','2 is prime'), ('49','49 is not prime')],
    'foundation-q76': [(None,'120\n1 1')],
}
for key, cases in edge_cases.items():
    code = reports[key]['code']
    for stdin, expected in cases:
        sample = code if stdin is not None else code + '\nprint(factorial(0), factorial(1))'
        with tempfile.TemporaryDirectory() as directory:
            process = subprocess.run([sys.executable,'-c',sample], input=(stdin or '')+'\n',
                text=True,capture_output=True,cwd=directory,timeout=10,check=True)
        assert process.stdout.rstrip().endswith(expected), (key,stdin,process.stdout)
print(f'{sum(map(len,edge_cases.values()))} additional source boundary cases matched.')

print(f'{examples} authored examples matched exact output. 53 lesson IDs, 297 source IDs and their lesson links checked.')
