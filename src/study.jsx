import React, { useEffect, useState } from 'react'
import { ArrowUpRight, Bookmark, BookOpen, ChevronLeft, ClipboardList, Copy, Play, Search } from 'lucide-react'
import questions from './content/questions.json'
import verificationUrl from './content/verification.json?url'
import { lessonById, modules, lessons, prerequisites } from './content/course.js'
import { quick } from './content/quick-reference.js'
import supplemental from './content/reference_python.json'
import { detailed, groups } from './content/reference.js'
import { tutoring } from './content/tutoring.js'
import { algorithms, cards, comparisons, decisions, quiz } from './content/revision.js'

const link = (page,id) => '#'+page+'/'+encodeURIComponent(id)
const titleCase = text => text[0].toUpperCase()+text.slice(1)
const tokenPattern=/(#[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|class|for|while|if|elif|else|in|is|not|return|import|from|as|break|continue|pass|try|except|raise|with|lambda|yield|True|False|None|and|or|print)\b|\b\d+(?:\.\d+)?\b)/g
function tokens(code) {
  return code.split(tokenPattern).map((token,i)=>{
    if(i%2===0)return token
    const type=token.startsWith('#')?'comment':token.startsWith('"')||token.startsWith("'")?'string':/^\d/.test(token)?'number':'keyword'
    return <span className={'tok-'+type} key={i}>{token}</span>
  })
}
export function Code({code='',output=false,run,label}) {
  const [copied,setCopied]=useState(false)
  const [failed,setFailed]=useState(false)
  return <div className={'code '+(output?'output':'')}><div className="code-toolbar"><span>{label || (output?'OUTPUT':'PYTHON')}</span><span>{run&&<button type="button" onClick={run}><Play size={13}/> Open in lab</button>}<button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1100)}catch{setFailed(true)}}}><Copy size={13}/> {copied?'Copied':failed?'Select text to copy':'Copy'}</button></span></div><pre><code>{output?code:tokens(code)}</code></pre></div>
}
function Blocks({items,run}) {
  return items.map((block,index)=>{
    if(block.kind!=='code')return <p key={index}>{block.text}</p>
    const previous=items[index-1]?.text || ''
    const output=/^(?:Output|Example output|Result)\s*[:：]/i.test(previous)
    return <Code key={index} code={block.text} output={output} run={!output&&run?()=>run(block.text):null}/>
  })
}
const conceptLink = id => <a key={id} className="chip" href={link('lesson',id)}>{lessonById[id]?.title || id}</a>
function SymbolLinks({names,category,kind}) {
  return names?.length ? <div className="chips">{names.map(name=><a className="chip" key={name} href={kind ? '#practice/'+kind+'/'+encodeURIComponent(name) : link('reference',name)}>{name}{category&&'()'}</a>)}</div> : null
}
let reportIndex
function loadReports() {
  reportIndex ??= fetch(verificationUrl).then(response=>{
    if(!response.ok)throw new Error('Verification report unavailable')
    return response.json()
  }).catch(error=>{reportIndex=undefined;throw error})
  return reportIndex
}
export function QuestionDetail({question:q,source,data,update,openLab}) {
  const [report,setReport]=useState(null)
  const [reportError,setReportError]=useState(false)
  useEffect(()=>{
    let active=true
    loadReports().then(index=>{if(active)setReport(index[q.id])}).catch(()=>{if(active)setReportError(true)})
    return ()=>{active=false}
  },[q.id])
  const status = data.status[q.id] || 'Unattempted'
  const authored=tutoring[q.id]
  const teaching=authored ? {ask:authored[0],plan:authored.slice(1,-1),hint:authored.at(-1)} : report?.teaching
  const runnable = report?.code
  const outcome = report?.status
  const linked=[...new Set([...q.explicit,...q.suggested])]
  const isOutput=q.kind==='Output prediction'
  const isDebug=q.kind==='Debugging'
  const focus=linked.map(id=>lessonById[id]?.title).filter(Boolean)
  const what=isOutput?'Work out what the program displays in order. If it stops, identify the error and the instruction that caused it.':isDebug?'Find the instruction that causes the crash or wrong result. Explain what Python actually does before proposing a fix.':q.kind==='Mini-project'?'Build a small application that meets each rule in the prompt. Test one feature at a time, then test how the features interact.':'Read the prompt for the value, text or collection you start with and the result you must produce. Underline any instruction that requires or forbids a particular technique.'
  const hint=isOutput?'Walk through the first line, then write each variable’s value beside the next line before moving on.':isDebug?'Find the first step that disagrees with what you expected. Read the last line of the traceback if Python gives one.':'Write one tiny example you can solve by hand. For each step, ask which value you need to keep for the next step.'
  const nearest=questions.find(candidate=>candidate.id!==q.id&&candidate.sheet===q.sheet&&candidate.kind===q.kind&&candidate.explicit.some(id=>linked.includes(id)))
  return <>
    <a className="back" href={'#practice/sheet/'+q.sheet}><ChevronLeft size={17}/> {titleCase(q.sheet)} practice sheet</a>
    <header className="page-heading"><div className="eyebrow"><ClipboardList size={16}/> {q.kind.toUpperCase()}</div><h1>{titleCase(q.sheet)} {q.number}</h1><p>PDF page {q.page}{q.endPage!==q.page?'–'+q.endPage:''} · {q.difficulty} · {modules[q.module].title}</p></header>
    <div className="reading-layout">
      <article className="article">
        <section><h2>Original question</h2>{q.id==='foundation-q69' ? <><Blocks items={q.prompt.filter(b=>b.kind==='text')}/><Blocks items={q.prompt.filter(b=>b.kind==='code').map(b=>({...b,text:b.text.replace(/ # (?:Inside function|Outside|After change\(\)):[^\n]*/g,'')}))}/><details><summary>Show unabridged prompt with source comments</summary><Blocks items={q.prompt.filter(b=>b.kind==='code')}/></details></> : <Blocks items={q.prompt}/>}{q.subparts?.length>0&&<div className="chips">{q.subparts.map(part=><span className="chip" key={part}>{part}</span>)}</div>}{q.note&&<aside className="callout"><h3>Source note</h3><p>{q.note}</p></aside>}<a className="text-link" href={source} target="_blank" rel="noreferrer">Open original PDF <ArrowUpRight size={15}/></a></section>
        <section><h2>What the question is asking</h2><p>{teaching?.ask || what}</p>{focus.length>0&&<p>Ideas to review first include {focus.join(', ')}.</p>}<h3>How to start on your own</h3><ol className="steps">{(teaching?.plan || [hint,isOutput?'Record printed values in order, preserving any punctuation.':isDebug?'Edit the smallest thing that fixes the cause, then run both versions on the same input.':'Turn those hand-written steps into code. Check it with your original example and one boundary case.']).map(step=><li key={step}>{step}</li>)}</ol><details><summary>Show a hint</summary><p>{teaching?.hint || hint}</p></details></section>
        <section><details><summary>Reveal the college answer and execution notes</summary>
          <h2>College-provided answer</h2>{reportError&&<p role="status">The execution report could not be loaded. The source answer is available below.</p>}
          <Blocks items={q.sourceAnswer} run={code=>openLab(code,titleCase(q.sheet)+' '+q.number,report?.stdin)}/>
          {outcome&&<div className="callout"><h3>{outcome}</h3>{report.note&&<p>{report.note}</p>}{report.correction&&<><h3>Corrected version</h3><p>{report.correctionNote}</p><Code code={report.correction} run={()=>openLab(report.correction,'Corrected '+q.number,report.correctionStdin || report.stdin)}/></>}</div>}
          {report?.teaching?.explanation&&<p>{report.teaching.explanation}</p>}
          {report?.stdin&&<><h3>Example input</h3><Code code={report.stdin.trimEnd()} output label="INPUT"/></>}
          {report?.figures>0&&<p>The verification run saved {report.figures} figure{report.figures===1?'':'s'} using a desktop Python plotting backend.</p>}
          {report?.output!==undefined&&<><h3>Actual output from the verification run</h3><Code code={report.output || '(no text printed)'} output/>{report.stderr&&<Code code={report.stderr} output label="DIAGNOSTICS"/>}</>}
          {runnable&&<button className="button quiet" onClick={()=>openLab(runnable,titleCase(q.sheet)+' '+q.number,report.stdin)}><Play size={15}/> Open executed example in lab</button>}
          {report?.lines?.length>0&&<><h3>Read the code line by line</h3><Table headers={['Line','Code','What Python does']} rows={report.lines.map(([n,code,meaning])=>[n,<code>{code}</code>,meaning])}/></>}
          {report?.trace?.length>0&&<><h3>Dry run from the verification example</h3><p>Values shown are local to the frame and were recorded immediately before the indicated line ran.</p><Table headers={['Step','Line','Frame','Variables before the line']} rows={report.trace.map(([n,line,frame,state])=>[n,line,frame,<code>{state || '—'}</code>])}/></>}
          {report?.teaching?.mistake&&<p>{report.teaching.mistake}</p>}
        </details></section>
        {nearest&&<section><h2>Try a related question</h2><a className="chip" href={link('question',nearest.id)}>{titleCase(nearest.sheet)} {nearest.number}</a></section>}
        <section><h2>Personal notes</h2><textarea className="notes" aria-label="Notes for this question" value={data.notes[q.id]||''} onChange={e=>update('notes',q.id,e.target.value)} placeholder="What was the clue that helped you solve it?"/></section>
      </article>
      <aside className="reading-aside">
        <div className="outlined"><span className="eyebrow">YOUR ATTEMPT</span><div className="select-wrap"><select aria-label="Question status" value={status} onChange={e=>update('status',q.id,e.target.value,titleCase(q.sheet)+' '+q.number+' · '+e.target.value)}>{['Unattempted','Attempted','Incorrect','Solved'].map(name=><option key={name}>{name}</option>)}</select></div><button className="button quiet" style={{marginTop:12,display:'flex'}} aria-pressed={!!data.bookmarks[q.id]} onClick={()=>update('bookmarks',q.id,!data.bookmarks[q.id])}><Bookmark size={16} fill={data.bookmarks[q.id]?'currentColor':'none'}/>{data.bookmarks[q.id]?'Bookmarked':'Bookmark'}</button></div>
        {q.explicit.length>0&&<div className="outlined"><span className="eyebrow">IN THE PROMPT</span><div className="chips">{q.explicit.map(conceptLink)}</div></div>}
        {q.suggested.length>0&&<div className="outlined"><span className="eyebrow">SOLUTION CONTEXT</span><div className="chips">{q.suggested.map(conceptLink)}</div></div>}
        {(q.solutionFunctions.length>0||q.solutionMethods.length>0)&&<div className="outlined"><span className="eyebrow">IN THE COLLEGE ANSWER</span><SymbolLinks names={q.solutionFunctions} category/><div style={{marginTop:7}}><SymbolLinks names={q.solutionMethods} category/></div></div>}
        {report?.techniques?.length>0&&<div className="outlined"><span className="eyebrow">PROGRAMMING TECHNIQUES</span><div className="chips">{report.techniques.map(technique=><span className="chip" key={technique}>{technique}</span>)}</div></div>}
        {(report?.keywords?.length>0||report?.operators?.length>0)&&<div className="outlined"><span className="eyebrow">KEYWORDS AND OPERATORS</span><SymbolLinks names={[...new Set([...(report.keywords||[]),...(report.operators||[])])]}/></div>}
      </aside>
    </div>
  </>
}

function Table({headers,rows}) {
  return <div className="table-wrap"><table><thead><tr>{headers.map(header=><th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
}
const allReference = [...new Set([...Object.keys(groups),'Other calls in the source'])].flatMap(category=>{
  const names=category==='Other calls in the source'?[...new Set(questions.flatMap(q=>[...q.methods,...q.solutionMethods]))].filter(name=>!Object.values(groups).some(group=>group.split(' ').includes(name))).sort():groups[category].split(' ')
  return names.map(name=>[...detailed,...supplemental,...quick].find(item=>item.name===name&&item.category===category)||{name,category})
})
export function References({initial}) {
  const [term,setTerm]=useState(initial)
  const [category,setCategory]=useState('')
  const [limit,setLimit]=useState(40)
  const actual=q=>[...q.solutionFunctions,...q.solutionMethods]
  const matches=allReference.filter(entry=>(!category||entry.category===category)&&[entry.name,entry.category,entry.parameters,entry.lesson,entry.syntax].join(' ').toLowerCase().includes(term.replace(/\(\)$/,'').toLowerCase().trim())).sort((a,b)=>Number(!!b.syntax)-Number(!!a.syntax))
  return <>
    <header className="page-heading"><div className="eyebrow"><BookOpen size={16}/> REFERENCE</div><h1>Python reference library</h1><p>Look up an operation, then follow its links back to a lesson or the college questions.</p></header>
    <div className="filter-panel"><label className="search-field"><Search size={18}/><input aria-label="Search the reference" value={term} onChange={e=>{setTerm(e.target.value);setLimit(40)}} placeholder="Try enumerate(), append, or dictionary…"/></label><div className="select-wrap"><select aria-label="Reference category" value={category} onChange={e=>{setCategory(e.target.value);setLimit(40)}}><option value="">All categories</option>{[...Object.keys(groups),'Other calls in the source'].map(name=><option key={name}>{name}</option>)}</select></div></div>
    <p className="result-count">{matches.length} entries</p>
    {matches.slice(0,limit).map(entry=>{
      const links=questions.filter(q=>actual(q).includes(entry.name))
      const prompt=questions.filter(q=>[...q.functions,...q.methods].includes(entry.name))
      const method=entry.category.includes('methods')||entry.category.includes('operations')||entry.category==='Other calls in the source'
      return <details className="reference-row" key={entry.category+entry.name} open={initial===entry.name||undefined}><summary><code>{entry.name}</code> <small>{entry.category} · {links.length ? links.length+' college answers' : 'Reference'}</small></summary><div>
      {entry.syntax ? <>{entry.definition&&<p>{entry.definition}</p>}<Code code={entry.syntax}/><dl className="syntax-table">{[['Arguments',entry.parameters],['Returns',entry.returns],['Changes original',entry.modifies],['Returns None',entry.returns==='None'?'Yes':entry.returns.includes('default')||entry.returns.includes('fallback')||entry.returns==='the removed item'?'Depends on the stored or default value.':'No fixed None return.']].map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl><Code code={entry.code}/><Code code={entry.output} output/><p>{entry.mistake}</p><div className="chips">{conceptLink(entry.lesson)}{entry.related.split(',').map(name=><a className="chip" key={name} href={link('reference',name)}>{name}</a>)}</div></> : <p>Indexed entry. A worked example and parameter guide are pending.</p>}
      {(prompt.length>0||links.length>0)&&<p>Appears in {prompt.length} prompts and {links.length} college answers. <a className="text-link" href={'#practice/'+(method?'method':'function')+'/'+encodeURIComponent(entry.name)}>Open matching questions</a></p>}
      </div></details>
    })}
    {matches.length>limit&&<button className="button quiet load-more" onClick={()=>setLimit(limit+40)}>Show 40 more</button>}
    <section className="home-section"><h2>Important differences</h2><Table headers={['Compare','First case','Other cases']} rows={comparisons}/></section>
  </>
}

const countBy = (items, field) => Object.entries(items.reduce((counts,q)=>{
  for(const key of new Set(q[field]))counts[key]=(counts[key]||0)+1
  return counts
},{})).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
export function Guide({questions,data,update}) {
  const [tab,setTab]=useState('Checklist')
  return <>
    <header className="page-heading"><div className="eyebrow">EXAM REVISION</div><h1>Everything You Need for the Exam</h1><p>Use the college sheets to decide what to practice next. Appearance counts describe this material and do not predict the exam.</p></header>
    <div className="actions">{['Checklist','What to use','Revision notes','Flashcards','Timed practice','Source inventory'].map(name=><button key={name} className={'button '+(tab===name?'primary':'quiet')} onClick={()=>setTab(name)} aria-pressed={tab===name}>{name}</button>)}</div>
    <section className="home-section">
      {tab==='Checklist'&&<><h2>Prioritized learning checklist</h2><p>Begin with the foundation pathway. Then work through concepts that connect to multiple practice questions.</p><Table headers={['Concept','Explicit prompts','Module','Learn first','Mastered']} rows={countBy(questions,'explicit').map(([id,n])=>[<a href={link('lesson',id)}>{lessonById[id].title}</a>,<a href={'#practice/concept/'+id}>{n}</a>,modules[lessonById[id].module].title,(prerequisites[id]||[]).map(key=>lessonById[key].title).join(', '),<input type="checkbox" aria-label={'Mastered '+lessonById[id].title} checked={!!data.mastered[id]} onChange={event=>update('mastered',id,event.target.checked,'Concept mastery · '+lessonById[id].title)}/>])}/></>}
      {tab==='What to use'&&<><h2>How do I know what to use?</h2><Table headers={['Clue in the problem','Try','First step']} rows={decisions.map(([clue,idea,task,id])=>[clue,<a href={link('lesson',id)}>{idea}</a>,task])}/><h2>Common algorithms</h2><Table headers={['Problem','Starting point','College practice']} rows={algorithms.map(([name,description,id])=>[name,description,<a href={link('question',id)}>{id.replace('-', ' ').toUpperCase()}</a>])}/></>}
      {tab==='Revision notes'&&<><div className="section-heading"><h2>Module-wise revision</h2><button className="button quiet" onClick={()=>window.print()}>Print revision sheets</button></div>{modules.slice(1).map(module=><details className="reference-row revision-module" open key={module.id}><summary>{module.title}</summary>{lessons.filter(l=>l.module===module.id).map(l=><p key={l.id}><a className="text-link" href={link('lesson',l.id)}>{l.title}</a><br/>{l.when||l.topics}</p>)}</details>)}<h2>Compare similar tools</h2><Table headers={['Compare','First case','Other cases']} rows={comparisons}/></>}
      {tab==='Flashcards'&&<Flashcards/>}
      {tab==='Timed practice'&&<Quiz/>}
      {tab==='Source inventory'&&<><h2>Practice-sheet inventory</h2><p>Extracted names identify spellings rather than resolving every receiver type. A call can appear in multiple categories.</p>{[['Functions named in prompts','functions','function'],['Methods named in prompts','methods','method'],['Functions called in college answers','solutionFunctions','function'],['Methods called in college answers','solutionMethods','method'],['Concepts in the college answer context','suggested','concept']].map(([label,field,filter])=><details className="reference-row" key={field}><summary>{label}</summary><Table headers={['Name','Question count']} rows={countBy(questions,field).map(([name,count])=>[<a className="text-link" href={'#practice/'+filter+'/'+encodeURIComponent(name)}>{lessonById[name]?.title||name}</a>,count])}/></details>)}</>}
    </section>
  </>
}
function Flashcards(){
  const [index,setIndex]=useState(0)
  const [show,setShow]=useState(false)
  return <div className="outlined"><small>Card {index+1} of {cards.length}</small><h2>{cards[index][0]}</h2>{show&&<p>{cards[index][1]}</p>}<div className="actions"><button className="button primary" aria-expanded={show} onClick={()=>setShow(!show)}>{show?'Hide answer':'Show answer'}</button><button className="button quiet" onClick={()=>{setIndex((index+1)%cards.length);setShow(false)}}>Next card</button></div></div>
}
function Quiz(){
  const [deadline,setDeadline]=useState(0)
  const [remaining,setRemaining]=useState(0)
  const [answers,setAnswers]=useState({})
  const [finished,setFinished]=useState(false)
  const active=!!deadline&&!finished
  useEffect(()=>{
    if(!active)return
    const update=()=>{const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));setRemaining(seconds);if(!seconds)setFinished(true)}
    update()
    const timer=setInterval(update,250)
    return ()=>clearInterval(timer)
  },[deadline,active])
  const correct=(i)=>answers[i]?.trim()===quiz[i][1]
  return <div className="outlined"><h2>Two-minute mixed practice</h2><p>Supplemental practice · {quiz.length} short answers</p>{!active&&!finished&&<button className="button primary" onClick={()=>setDeadline(Date.now()+120000)}>Start timed practice</button>}{active&&<p>Time remaining {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</p>}{(active||finished)&&quiz.map(([question,expected,reason],i)=><div key={question} className="reference-row"><label>{question}<br/><input className="plain-input" value={answers[i]||''} disabled={finished} onChange={e=>setAnswers({...answers,[i]:e.target.value})}/></label>{finished&&<p>{correct(i)?'Correct.':'Expected '+expected+'.'} {reason}</p>}</div>)}{active&&<button className="button primary" onClick={()=>setFinished(true)}>Submit answers</button>}{finished&&<><p role="status">{quiz.filter((_,i)=>correct(i)).length} of {quiz.length} correct</p><button className="button quiet" onClick={()=>{setDeadline(0);setFinished(false);setAnswers({})}}>Restart</button></>}</div>
}
