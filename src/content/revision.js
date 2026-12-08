export const comparisons = [
 ['append() vs extend()','append adds one item, even if that item is a list.','extend adds each item from an iterable.'],
 ['remove() vs pop() vs del','remove uses a value. pop uses an index and returns the removed item.','del uses an index or slice and returns no value.'],
 ['sort() vs sorted()','list.sort() changes that list and returns None.','sorted() returns a new list.'],
 ['find() vs index()','str.find() returns -1 when the substring is missing.','str.index() raises ValueError.'],
 ['split() vs join()','split divides a string into a list of smaller strings.','join puts strings together using a chosen separator.'],
 ['list vs tuple vs set vs dictionary','Lists are changeable ordered sequences. Tuples are ordered sequences whose item positions cannot be changed.','Sets keep distinct items. Dictionaries connect keys to values.'],
 ['print() vs return','print shows information to the person running the program.','return sends a value back to the calling code.'],
 ['break vs continue vs pass','break ends the nearest loop. continue skips the rest of this iteration.','pass leaves an empty block in place and does nothing.'],
 ['for vs while','Use for to walk through a known collection or range.','Use while when repetition depends on a condition that may become false.'],
 ['map() vs filter()','map applies a transformation to each item.','filter keeps the original items that pass a test.'],
 ['Instance vs class attributes','Instance attributes describe one object, such as one account balance.','Class attributes belong to the class and are useful for shared constants.'],
 ['Inheritance vs encapsulation vs polymorphism vs abstraction','Inheritance reuses or specializes behavior. Encapsulation keeps related state and behavior together behind controlled operations.','Polymorphism lets the same call work with different objects. Abstraction gives callers a small interface for a more complicated task.'],
]
export const decisions = [
 ['Choose between actions','if / elif / else','Ask one True-or-False question at a time. Put the most specific test before a broader test that also matches it.','conditions'],
 ['Visit every item or repeat a known number of times','for','Decide what changes in each pass and what stays the same. Use range for a sequence of integers.','loops'],
 ['Repeat until input is valid or the user quits','while','Write the condition and identify the line that can eventually make it false.','while'],
 ['Count occurrences of each character, word or category','dictionary','Use each distinct item as the key and its current count as the value.','dictionary'],
 ['Find unique or common items','set','Use set when order and repeated occurrences are irrelevant.','sets'],
 ['Apply a rule and keep the results in a new list','list comprehension','Start with a simple loop. Move its calculation and optional keep condition inside brackets when the rule reads clearly.','comprehension'],
 ['Reuse a calculation from several places','function','Give each input a parameter and return the result needed by the caller.','functions'],
 ['Solve the same problem on a smaller input','recursion','Write the smallest answer first. Identify exactly how each call moves toward it.','recursion'],
 ['Keep related state and actions together','class','Start with one object. List the facts it remembers and the actions it can perform.','oop'],
]
export const algorithms = [
 ['Digit extraction','For a nonnegative integer, n % 10 gets the last digit and n // 10 removes it.','foundation-q10'],
 ['Reverse a number','Start reverse at 0. For each last digit, multiply reverse by 10 and add the digit.','foundation-q23'],
 ['Palindrome','A palindrome reads the same in both directions. Save the original, reverse it and compare.','foundation-q34'],
 ['Count frequencies','Visit one item at a time. Look up its old count (use 0 if missing) and add 1.','foundation-q55'],
 ['Factorial','Start the product at 1. Multiply by each integer from 1 through n. By definition, 0! is 1.','foundation-q21'],
 ['Prime testing','Reject values less than 2. Try possible divisors while divisor × divisor ≤ n. Stop when one divides evenly.','advanced-q9'],
 ['Maximum and minimum','Start with the first value, then replace the current best when you find a better value. Check for empty inputs.','foundation-q15'],
 ['Collection processing','Choose whether to keep order, count occurrences or just check uniqueness. Then select a list, dictionary or set.','foundation-q45'],
 ['Pattern programming','Write out row numbers. For each row, decide how many spaces or symbols to print before starting the next line.','foundation-q27'],
]
export const cards = [
 ['What does % do?','It gives the remainder. With a positive divisor, the result is zero through one below the divisor.'],
 ['What does input() return?','A string. Convert it before doing numeric arithmetic.'],
 ['Does range(1, 4) contain 4?','No. It produces 1, 2 and 3.'],
 ['Why can list.append() surprise you?','It changes the list and returns None.'],
 ['What is a dictionary key?','A value used to look up an associated value.'],
 ['What is a recursive base case?','A case that returns an answer without making another recursive call.'],
 ['What is self?','The instance on which a method was called.'],
 ['What does a boolean mask do?','It supplies True or False for each location. A filter keeps the True locations.'],
]
export const quiz = [
 ['What prints from print(17 // 5, 17 % 5)?','3 2','There are three full groups of five and two left over.'],
 ['What error does int("cat") raise?','ValueError','The input is valid text, but it does not describe an integer.'],
 ['What prints from print("python"[1:4])?','yth','The slice starts at index 1 and excludes index 4.'],
 ['What prints from print(list(range(2, 6, 2)))?','[2, 4]','Start at 2, step by 2, and stop before 6.'],
 ['What prints from print({"a": 3}.get("b", 0))?','0','The key b is absent, so get uses the default.'],
 ['What prints from print(len({1, 1, 2}))?','2','A set stores each distinct value once.'],
]
