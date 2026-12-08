"""Build supplemental method entries and execute their code to capture real output."""
from contextlib import redirect_stdout
import io
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

STRINGS = [
 ('capitalize', 'text.capitalize()', 'Make the first character title case and lowercase the rest.', "'pYTHON'.capitalize()", 'No arguments.'),
 ('casefold', 'text.casefold()', 'Make text suitable for comparisons that ignore case.', "'Straße'.casefold()", 'No arguments.'),
 ('center','text.center(width, fillchar=" ")','Pad both ends to a target width.',"'cat'.center(7, '.')",'Width and optional one-character filler.'),
 ('count','text.count(sub, start=0, end=len(text))','Count non-overlapping occurrences of a substring.',"'banana'.count('an')",'Substring and optional start and stop boundaries.'),
 ('encode','text.encode(encoding="utf-8", errors="strict")','Turn text into bytes using an encoding.',"'cat'.encode()",'Encoding name and how to handle characters it cannot represent.'),
 ('endswith','text.endswith(suffix, start=0, end=len(text))','Check whether the text ends with the supplied ending.',"'exam.py'.endswith('.py')",'Suffix or tuple of suffixes, with optional boundaries.'),
 ('expandtabs','text.expandtabs(tabsize=8)','Replace each tab with spaces to the next tab stop.',"'a\\tb'.expandtabs(4)",'The width of a tab stop in columns.'),
 ('format','template.format(*values, **named)','Fill braces in a template using position or name.',"'{} scored {}'.format('Asha', 80)",'Positional or named values for replacement fields.'),
 ('format_map','template.format_map(mapping)','Fill named braces from a mapping.',"'{name}'.format_map({'name': 'Asha'})",'A mapping from field names to values.'),
 ('isalnum','text.isalnum()','Check for nonempty text containing only letters or numeric characters.',"'A2'.isalnum()",'No arguments.'),
 ('isalpha','text.isalpha()','Check for nonempty text containing only letters.',"'cat'.isalpha()",'No arguments.'),
 ('isascii','text.isascii()','Check whether all characters are from the basic ASCII set.',"'cat'.isascii()",'No arguments. Empty text also returns True.'),
 ('isdecimal','text.isdecimal()','Check for nonempty text containing only decimal digits.',"'20'.isdecimal()",'No arguments.'),
 ('isdigit','text.isdigit()','Check for nonempty text containing only digit characters.',"'²'.isdigit()",'No arguments. Superscripts may count as digits.'),
 ('isidentifier','text.isidentifier()','Check whether the spelling has the form of a Python name.',"'final_mark'.isidentifier()",'No arguments. Use keyword.iskeyword to reject reserved words too.'),
 ('islower','text.islower()','Check whether all characters that have case are lowercase.',"'abc123'.islower()",'No arguments. At least one cased character is required.'),
 ('isnumeric','text.isnumeric()','Check for nonempty text containing only numeric characters.',"'½'.isnumeric()",'No arguments. This includes some fractions and numeric symbols.'),
 ('isprintable','text.isprintable()','Check for characters Python considers printable.',"'cat'.isprintable()",'No arguments. A newline is not printable by this test.'),
 ('isspace','text.isspace()','Check for nonempty text consisting of whitespace.',"'  '.isspace()",'No arguments. Whitespace includes spaces, tabs and line breaks.'),
 ('istitle','text.istitle()','Check whether cased groups begin with uppercase and continue lowercase.',"'New Delhi'.istitle()",'No arguments.'),
 ('isupper','text.isupper()','Check whether all characters that have case are uppercase.',"'ABC123'.isupper()",'No arguments. At least one cased character is required.'),
 ('ljust','text.ljust(width, fillchar=" ")','Pad the right side to reach a target width.',"'cat'.ljust(5, '.')",'Width and optional one-character filler.'),
 ('lstrip','text.lstrip(chars=None)','Remove chosen characters from the left end.',"'  cat '.lstrip()",'Characters to strip, or None to remove whitespace.'),
 ('maketrans','str.maketrans(from_chars, to_chars, delete="")','Build a translation table for translate.',"str.maketrans('ab', 'xy')",'Supply equal-length source and target strings, or a mapping. An optional third string names characters to delete.'),
 ('partition','text.partition(sep)','Split once and keep the separator in the result.',"'a:b:c'.partition(':')",'A nonempty separator.'),
 ('removeprefix','text.removeprefix(prefix)','Remove the whole prefix if it is present.',"'unhappy'.removeprefix('un')",'Text to remove at the start.'),
 ('removesuffix','text.removesuffix(suffix)','Remove the whole suffix if it is present.',"'exam.py'.removesuffix('.py')",'Text to remove at the end.'),
 ('replace','text.replace(old, new, count=-1)','Replace occurrences of an old substring with new text.',"'banana'.replace('a', 'o', 1)",'Old text, new text, and optional maximum replacement count.'),
 ('rfind','text.rfind(sub, start=0, end=len(text))','Find the last matching starting position or return -1.',"'banana'.rfind('na')",'Substring and optional boundaries.'),
 ('rindex','text.rindex(sub, start=0, end=len(text))','Find the last matching starting position or raise ValueError.',"'banana'.rindex('na')",'Substring and optional boundaries.'),
 ('rjust','text.rjust(width, fillchar=" ")','Pad the left side to reach a target width.',"'cat'.rjust(5, '.')",'Width and optional one-character filler.'),
 ('rpartition','text.rpartition(sep)','Split at the last separator and include it in the result.',"'a:b:c'.rpartition(':')",'A nonempty separator.'),
 ('rsplit','text.rsplit(sep=None, maxsplit=-1)','Split from the right when the number of splits is limited.',"'a:b:c'.rsplit(':', 1)",'Separator and maximum splits.'),
 ('rstrip','text.rstrip(chars=None)','Remove chosen characters from the right end.',"'cat...'.rstrip('.')",'Characters to strip, or None for whitespace.'),
 ('splitlines','text.splitlines(keepends=False)','Make a list of individual lines.',"'a\\nb'.splitlines()",'Set keepends to keep line break characters.'),
 ('startswith','text.startswith(prefix, start=0, end=len(text))','Check whether text begins with a given prefix.',"'exam.py'.startswith('exam')",'Prefix or tuple of prefixes, and optional boundaries.'),
 ('swapcase','text.swapcase()','Swap upper and lowercase letters.',"'PyThOn'.swapcase()",'No arguments.'),
 ('title','text.title()','Make the start of each cased group uppercase.',"'new delhi'.title()",'No arguments.'),
 ('translate','text.translate(table)','Apply a character translation table.',"'abca'.translate(str.maketrans('ab', 'xy'))",'A table produced with str.maketrans or a compatible mapping.'),
 ('zfill','text.zfill(width)','Pad a number-like string with leading zeros, after any sign.',"'-25'.zfill(5)",'The minimum total width.'),
]
STRING_TYPES = {'count':'int','encode':'bytes','rfind':'int','rindex':'int','maketrans':'dict',
                'partition':'tuple','rpartition':'tuple','rsplit':'list','splitlines':'list'}
STRING_MISTAKES = {
    'isdigit':'A value can pass isdigit and still fail int(). Superscripts are one example.',
    'isnumeric':'A numeric symbol is not necessarily text that int() can parse.',
    'isidentifier':'Even a keyword can have a valid identifier shape. Check keyword.iskeyword before accepting it.',
    'capitalize':'It lowercases the remaining letters. It does more than changing the first letter.',
    'lstrip':'The argument is a set of removable characters, not a prefix. Use removeprefix to remove one exact prefix.',
    'rstrip':'The argument is a set of removable characters, not a suffix. Use removesuffix for an exact suffix.',
    'rfind':'Check for -1 before using it as a position.',
    'rindex':'Handle a missing substring or use rfind instead.',
    'center':'The width is the final minimum width, not the number of characters to add.',
    'splitlines':'A final newline does not necessarily create an extra empty line.',
    'format':'Use double braces for a literal brace in the formatted result.',
    'format_map':'A missing key can raise KeyError.',
    'translate':'Use a translation table, not two separate strings. maketrans builds the table.',
}

LISTS = [
 ('clear','items.clear()','Remove every item from a list.','None',True,'a = [3, 1]\na.clear()\nprint(a)','No arguments.','Any other name that refers to the same list sees it emptied.','copy,del'),
 ('copy','items.copy()','Make a new list with the same top-level items.','list',False,'a = [1]\nb = a.copy()\nb.append(2)\nprint(a, b)','No arguments.','A shallow copy still shares any nested lists.','clear'),
 ('count','items.count(value)','Count how often a value occurs.','int',False,'print([1, 2, 1].count(1))','The value to count.','A missing value gives 0.','index'),
 ('index','items.index(value, start=0, stop=len(items))','Find the first matching position.','int',False,'print([8, 9, 8].index(8))','The value and optional boundaries.','A missing value raises ValueError.','count'),
]

SETS = [
 ('clear','items.clear()','Remove every member.','None',True,'a = {1, 2}\na.clear()\nprint(a)','No arguments.','An empty set prints as set(), because {} denotes an empty dictionary.','copy'),
 ('copy','items.copy()','Make a shallow copy.','set',False,'a = {1}\nb = a.copy()\nb.add(2)\nprint(sorted(a), sorted(b))','No arguments.','Changing the new set does not change the original set’s membership.','clear'),
 ('difference','items.difference(*others)','Keep members absent from all other inputs.','set',False,'print(sorted({1, 2}.difference({2, 3})))','The inputs to subtract.','Order matters. A − B can differ from B − A.','intersection,difference_update'),
 ('difference_update','items.difference_update(*others)','Remove all members found in the supplied inputs.','None',True,'a = {1, 2}\na.difference_update({2})\nprint(sorted(a))','The inputs whose members should be removed.','Save no return value. Inspect the original set afterwards.','difference'),
 ('intersection_update','items.intersection_update(*others)','Keep only the members present in every input.','None',True,'a = {1, 2}\na.intersection_update({2, 3})\nprint(sorted(a))','The inputs to intersect.','Use intersection when you need to preserve the original.','intersection'),
 ('isdisjoint','items.isdisjoint(other)','Check whether the groups have no item in common.','bool',False,'print({1, 2}.isdisjoint({3}))','An iterable to compare.','An empty set is disjoint from every set.','intersection'),
 ('issubset','items.issubset(other)','Check whether every member is in the other input.','bool',False,'print({1}.issubset({1, 2}))','An iterable to compare.','Equal sets are subsets of each other.','issuperset'),
 ('issuperset','items.issuperset(other)','Check whether every member of the other input is here.','bool',False,'print({1, 2}.issuperset({2}))','An iterable to compare.','Read from left to right. The current set is tested as the larger group.','issubset'),
 ('pop','items.pop()','Remove and return an arbitrary member.','removed item',True,'print({7}.pop())','No arguments.','Set pop does not accept an index. An empty set raises KeyError.','discard,remove'),
 ('remove','items.remove(value)','Remove one known member.','None',True,'a = {1, 2}\na.remove(2)\nprint(sorted(a))','The value to remove.','An absent value raises KeyError. Use discard to ignore absence.','discard,pop'),
 ('symmetric_difference','items.symmetric_difference(other)','Keep values present in exactly one input.','set',False,'print(sorted({1, 2}.symmetric_difference({2, 3})))','An iterable to compare.','Shared items are excluded.','difference,union'),
 ('symmetric_difference_update','items.symmetric_difference_update(other)','Change the current set to contain items present in exactly one input.','None',True,'a = {1, 2}\na.symmetric_difference_update({2, 3})\nprint(sorted(a))','An iterable to compare.','It changes a. Use symmetric_difference for a new set.','symmetric_difference'),
 ('union','items.union(*others)','Collect any value found in any of the inputs.','set',False,'print(sorted({1, 2}.union({2, 3})))','Other iterables to include.','Repeated values still appear once.','update,intersection'),
 ('update','items.update(*others)','Add every value supplied by the other inputs.','None',True,'a = {1}\na.update([2, 2, 3])\nprint(sorted(a))','Iterables that supply values.','Use add to supply one item. update reads each item from its input.','add,union'),
]

def build_entry(category, lesson, name, syntax, definition, returns, modifies, code, parameters, mistake, related):
    output = io.StringIO()
    with redirect_stdout(output):
        exec(code, {})
    return dict(category=category, lesson=lesson, name=name, syntax=syntax, definition=definition, returns=returns,
                modifies='Yes' if modifies else 'No', code=code, output=output.getvalue().rstrip('\n'),
                parameters=parameters, mistake=mistake, related=related)

def main():
    result = []
    for name,syntax,definition,expression,parameters in STRINGS:
        returns = 'bool' if name.startswith('is') or name in {'endswith','startswith'} else STRING_TYPES.get(name,'str')
        mistake = STRING_MISTAKES.get(name, 'Call the method on text and use its returned value. It does not change the original string.')
        result.append(build_entry('String methods','strings',name,syntax,definition,returns,False,
                                  f'print({expression})',parameters,mistake,'upper,strip,find'))
    for category,lesson,rows in [('List methods','lists',LISTS),('Set methods','sets',SETS)]:
        for row in rows:
            result.append(build_entry(category,lesson,*row))
    output = ROOT/'src/content/reference_python.json'
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
    print(f'{len(result)} supplemental method examples executed')

if __name__=='__main__':
    main()
