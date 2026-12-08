import React, { useEffect, useRef, useState } from 'react'
import { Copy, FlaskConical, Play, RotateCcw, Square, Terminal } from 'lucide-react'
import { Code } from './study.jsx'
import { lessonById } from './content/course.js'

const starter = 'name = input("Your name: ")\nprint("Hello,", name)'
const sample = { code:starter, name:'Hello, Python', stdin:'Asha', expected:'Your name: Hello, Asha' }
const tips = {
  EOFError:'Add one input line for each call to input().',
  IndentationError:'Check how many spaces start the indicated line. The body after a colon usually starts four spaces farther right.',
  SyntaxError:'Look at the last line of the traceback, then check punctuation or an unclosed bracket on and above the indicated line.',
  NameError:'Check the spelling. Assign a value to the name before reading it.',
  TypeError:'Check the types of the values involved. input() gives text, even when the person types digits.',
  ValueError:'Python recognized the type of the input, but its value could not be used for that operation.',
  ZeroDivisionError:'A division, remainder or floor division cannot use zero as its divisor.',
  ModuleNotFoundError:'Check the import spelling. The browser lab includes the standard library, NumPy and Pandas.',
}
export function Lab({launch}) {
  const [example,setExample]=useState(launch || sample)
  const [code,setCode]=useState(example.code)
  const [stdin,setStdin]=useState(example.stdin || '')
  const [stdout,setStdout]=useState('')
  const [stderr,setStderr]=useState('')
  const [state,setState]=useState('Idle')
  const [checked,setChecked]=useState(null)
  const [copied,setCopied]=useState(false)
  const running=useRef(null)
  const timer=useRef(null)
  const editor=useRef(null)

  function clear() {
    clearTimeout(timer.current)
    running.current?.terminate()
    running.current=null
  }
  useEffect(()=>clear,[])
  function load(preset) {
    clear()
    setExample(preset);setCode(preset.code);setStdin(preset.stdin || '');setStdout('');setStderr('');setState('Idle');setChecked(null)
  }
  function run(test=false) {
    clear()
    setStdout('');setStderr('');setChecked(null);setState('Starting Python…')
    if (code.length > 50000 || stdin.length > 50000) {setState('Limit reached');setStderr('Keep code and input under 50,000 characters each.');return}
    let output=''
    let worker
    try { worker = new Worker(import.meta.env.BASE_URL+'python-worker.mjs',{ type:'module' }) }
    catch (error) {setState('Runtime unavailable');setStderr(error.message);return}
    running.current=worker
    const fail=message=>{clear();setState('Stopped');setStderr(previous=>previous+message)}
    timer.current=setTimeout(()=>fail('Python took too long to start. Try running the example again.'),15000)
    worker.onerror=event=>fail(event.message || 'The browser could not load Python.')
    worker.onmessage=({data})=>{
      if(data.type==='ready'){
        clearTimeout(timer.current)
        setState('Running…')
        timer.current=setTimeout(()=>fail('Execution stopped after 8 seconds. Check that your loop can finish.'),8000)
      }
      if(data.type==='stdout'){output+=data.text;setStdout(output)}
      if(data.type==='stderr')setStderr(previous=>previous+data.text)
      if(data.type==='error')fail(data.text)
      if(data.type==='done'){
        clear();setState('Finished')
        if(test)setChecked(output.replace(/\n$/,'')===example.expected)
      }
    }
    worker.postMessage({code,stdin:test ? example.stdin || '' : stdin})
  }
  function indent(event){
    if(event.key!=='Tab'||event.shiftKey)return
    event.preventDefault()
    const {selectionStart,selectionEnd}=event.currentTarget
    setCode(code.slice(0,selectionStart)+'    '+code.slice(selectionEnd))
    requestAnimationFrame(()=>editor.current?.setSelectionRange(selectionStart+4,selectionStart+4))
  }
  const errorType=Object.keys(tips).find(key=>stderr.includes(key))
  const busy=state==='Starting Python…'||state==='Running…'
  return <>
    <header className="page-heading"><div className="eyebrow"><Terminal size={17}/> TOOLS</div><h1>Code laboratory</h1><p>Change the code and run it. Python executes on this device in a separate worker.</p></header>
    <div className="filter-panel"><label>Example<div className="select-wrap"><select value="" onChange={event=>{const lesson=lessonById[event.target.value]; if(lesson)load({code:lesson.code,name:lesson.title,stdin:lesson.stdin,expected:lesson.output});else if(event.target.value==='scratch')load({code:'',name:'Scratch editor'});else load(sample)}}><option value="" disabled>Select an example</option><option value="sample">Hello, Python</option><option value="scratch">Scratch editor</option>{Object.values(lessonById).filter(l=>l.code).map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select></div></label></div>
    <div className="lab-grid" style={{marginTop:12}}>
      <section className="lab-panel"><h2>{example.name}</h2><label htmlFor="python-editor">Python code</label><textarea id="python-editor" className="editor" ref={editor} value={code} onChange={event=>setCode(event.target.value)} onKeyDown={indent} spellCheck={false} autoCapitalize="off" autoComplete="off"/>
        <label htmlFor="python-input">Program input · one answer per line</label><textarea id="python-input" className="lab-input" value={stdin} onChange={event=>setStdin(event.target.value)} placeholder="Used when your code calls input()"/>
        <div className="actions"><button className="button primary" disabled={busy} onClick={()=>run()}><Play size={16}/> Run code</button>{busy && <button className="button quiet" onClick={()=>{clear();setState('Stopped')}}><Square size={15}/> Stop</button>}<button className="button quiet" onClick={()=>load(example)}><RotateCcw size={15}/> Reset</button><button className="button quiet" onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1200)}catch{editor.current?.select()}}}><Copy size={15}/> {copied?'Copied':'Copy'}</button>{typeof example.expected==='string' && <button className="button quiet" disabled={busy} onClick={()=>run(true)}>Check example</button>}</div>
      </section>
      <section className="lab-panel"><h2>Execution</h2><p role="status">{state}{checked!==null && (checked?' · Output matches':' · Output differs from the saved example')}</p><div><h3>Standard output</h3><pre className="lab-output" data-testid="stdout">{stdout || 'Output appears here after a run.'}</pre></div>{stderr&&<div><h3>Errors and diagnostics</h3><pre className="lab-output error-text">{stderr}</pre>{errorType&&<p>{tips[errorType]}</p>}</div>}<p>Each run starts with a fresh file system. Code that needs a file should create the file in the same run. Desktop graphical windows and packages beyond the bundled libraries may be unavailable.</p></section>
    </div>
  </>
}

const fixed = {
  'Variables and execution': { code:'total = 2\ntotal = total + 3\nprint(total)', frames:[['Before line 1','No names yet',''],['After line 1','total = 2',''],['After line 2','total = 5',''],['After line 3','total = 5','5']] },
  'Lists and tuples': { code:'numbers = [4, 8]\npair = (4, 8)\nnumbers[0] = 9\nprint(numbers, pair)', frames:[['Create the list','numbers → [4, 8]',''],['Create the tuple','numbers → [4, 8] · pair → (4, 8)',''],['Replace the first list item','numbers → [9, 8] · pair → (4, 8)',''],['Display both values','numbers → [9, 8] · pair → (4, 8)','[9, 8] (4, 8)']] },
  'Dictionary lookup': { code:'marks = {"Asha": 72}\nmarks["Asha"] = 80\nprint(marks.get("Ravi", 0))', frames:[['Create a mapping','Asha → 72',''],['Replace the value for Asha','Asha → 80',''],['Look up Ravi. The key is missing, so use the default value.','Asha → 80','0']] },
  'Set operations': {code:'a = {1, 2}\nb = {2, 3}\nprint(sorted(a & b))\nprint(sorted(a | b))',frames:[['Make two sets','A → {1, 2} · B → {2, 3}',''],['Intersection keeps values in both sets','A & B → {2}','[2]'],['Union keeps any value found in either set','A | B → {1, 2, 3}','[2]\n[1, 2, 3]']]},
  'Function calls': {code:'def double(x):\n    return x * 2\nanswer = double(4)\nprint(answer)',frames:[['Define double','Global names → double',''],['Call double(4)','Local frame → x = 4',''],['Return 8 to the caller','Function frame removed · answer = 8',''],['Print the result','answer = 8','8']]},
  'Recursion stack': {code:'def count(n):\n    if n == 0:\n        return 0\n    return 1 + count(n - 1)\nprint(count(2))',frames:[['Call count(2)','count(2) is waiting for count(1)',''],['Enter count(1)','count(2) → count(1) is waiting for count(0)',''],['Reach the base case','count(2) → count(1) → count(0) returns 0',''],['Resume count(1)','count(2) → count(1) returns 1',''],['Resume count(2)','count(2) returns 2','2']]},
  'Exceptions': {code:'try:\n    n = int("cat")\nexcept ValueError:\n    print("Enter digits")\nfinally:\n    print("Done")',frames:[['Enter try','n has no value',''],['Conversion raises ValueError','Assignment never finishes',''],['Python selects the matching except block','Handler → ValueError','Enter digits'],['Run finally','Cleanup runs after the handler','Enter digits\nDone']]},
  'Objects and inheritance': {code:'class Animal:\n    def sound(self):\n        return "?"\n\nclass Dog(Animal):\n    def sound(self):\n        return "Woof"\n\ndog = Dog()\nprint(dog.sound())',frames:[['Define the parent class','Animal → sound()',''],['Define the child class','Dog inherits Animal and provides sound()',''],['Create a Dog object','dog → instance of Dog',''],['Call the method','Python finds Dog.sound first, with self = dog','Woof']]},
  'UML class design': {code:'class Student:\n    def __init__(self, name):\n        self.name = name\n\n    def label(self):\n        return self.name\n\nprint(Student("Asha").label())',frames:[['Class name','Student',''],['Attribute compartment','Student │ name: str',''],['Method compartment','Student │ name: str │ label() → str',''],['Create and use an object','Student instance │ name = Asha','Asha']]},
  'NumPy broadcasting': {code:'import numpy as np\nmarks = np.array([[70, 80], [60, 90]])\nbonus = np.array([2, 5])\nprint(marks + bonus)',frames:[['Read the array shape','marks shape → (2, 2)',''],['Read the bonus shape','bonus shape → (2,)',''],['Match the last axis and reuse the bonus on both rows','[70, 80] + [2, 5] and [60, 90] + [2, 5]','[[72 85]\n [62 95]]']]},
  'Pandas filtering': {code:'import pandas as pd\ndf = pd.DataFrame({"marks": [45, 75, 85]})\npassed = df[df["marks"] >= 50]\nprint(passed["marks"].mean())',frames:[['Build the table','marks → [45, 75, 85]',''],['Compare every mark with 50','mask → [False, True, True]',''],['Keep rows where the mask is True','passed marks → [75, 85]',''],['Calculate the average','(75 + 85) / 2','80.0']]},
}
export function Visuals({initial}) {
  const [mode,setMode]=useState(initial==='slice'?'String slicing':'Loop iterations')
  const [step,setStep]=useState(0)
  const [count,setCount]=useState(4)
  const [text,setText]=useState('PYTHON')
  const [start,setStart]=useState(1)
  const [stop,setStop]=useState(4)
  const [stride,setStride]=useState(1)
  const characters=Array.from(text)
  const bound=n=>n<0?Math.max(0,characters.length+n):Math.min(n,characters.length)
  const selected=characters.map((_,i)=>i).filter(i=>i>=bound(start)&&i<bound(stop)&&(i-bound(start))%stride===0)
  const indices=Array.from({length:count},(_,i)=>i+1)
  const special=mode==='String slicing'
  const nested=mode==='Nested patterns'
  const loop=mode==='Loop iterations'||nested
  const scenario=loop ? {
    code:nested?'for row in range(1, '+(count+1)+'):\n    for column in range(row):\n        print("*", end="")\n    print()':'total = 0\nfor number in range(1, '+(count+1)+'):\n    total = total + number\n    print(total)',
    frames:[['Before the loop',nested?'No rows yet':'total = 0',''],...indices.map(i=>[nested?'Outer loop row '+i+' · inner loop prints '+i+' stars':'Iteration '+i+' · update total, then print',nested?'row = '+i+' · inner column goes from 0 to '+(i-1):'number = '+i+' · total = '+i*(i+1)/2,indices.slice(0,i).map(j=>nested?'*'.repeat(j):j*(j+1)/2).join('\n')]),['The range is exhausted. Python exits the loop.',nested?'rows = '+count:'total = '+count*(count+1)/2,indices.map(i=>nested?'*'.repeat(i):i*(i+1)/2).join('\n')]],
  } : fixed[mode]
  return <>
    <header className="page-heading"><div className="eyebrow"><FlaskConical size={17}/> TOOLS</div><h1>Visualizers</h1><p>Pause after each step and look at what Python has stored or printed.</p></header>
    <section className="filter-panel"><label>Choose a topic<div className="select-wrap"><select value={mode} onChange={e=>{setMode(e.target.value);setStep(0)}}>{['Loop iterations','Nested patterns','String slicing',...Object.keys(fixed)].map(name=><option key={name}>{name}</option>)}</select></div></label></section>
    {special ? <section className="outlined" style={{marginTop:12}}><h2>String slicing</h2><label>Text <input className="plain-input" value={text} maxLength={24} onChange={e=>setText(e.target.value)}/></label><div className="filter-grid">{[['Start',start,setStart],['Stop',stop,setStop],['Step',stride,setStride]].map(([label,value,set])=><label key={label}>{label} <input className="plain-input" type="number" min={label==='Step'?1:-25} max={25} value={value} onChange={e=>set(label==='Step'?Math.max(1,Number(e.target.value)):Number(e.target.value))}/></label>)}</div><div className="visual-cells">{characters.map((c,i)=><span className={'visual-cell '+(selected.includes(i)?'selected':'')} key={i}><small>{i}</small>{c===' '?'␠':c}<small>{i-characters.length}</small></span>)}</div><p>Read from the start position, stop before the stop position, and take every {stride===1?'character':stride+'th character'}. This explorer uses positive steps.</p><Code code={'text = '+JSON.stringify(text)+'\nprint(text['+[start,stop,stride].join(':')+'])'}/><Code code={selected.map(i=>characters[i]).join('') || '(empty string)'} output/></section> :
    <div className="split"><section className="outlined"><h2>Program</h2>{loop&&<label>Numbers or rows <input aria-label="Numbers or rows" type="range" min="1" max="8" value={count} onChange={e=>{setCount(Number(e.target.value));setStep(0)}}/> {count}</label>}<Code code={scenario.code}/></section><section className="outlined"><h2>Execution trace</h2><p>Step {step+1} of {scenario.frames.length}</p><h3>{scenario.frames[step][0]}</h3><div className="visual-cells"><span className="visual-cell selected">{scenario.frames[step][1]}</span></div><Code code={scenario.frames[step][2]||'(no output yet)'} output/><div className="actions"><button className="button quiet" disabled={step===0} onClick={()=>setStep(step-1)}>Previous step</button><button className="button primary" disabled={step===scenario.frames.length-1} onClick={()=>setStep(step+1)}>Next step</button><button className="button quiet" onClick={()=>setStep(0)}>Reset</button></div></section></div>}
  </>
}
