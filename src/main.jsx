import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Bookmark, Braces, ChartNoAxesCombined, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Code2, FlaskConical, House, Layers3, ListChecks, LockKeyhole, Menu, PanelTop, Search, Settings2, Sprout, Terminal, X } from 'lucide-react'
import questions from './content/questions.json'
import { lessonById, lessons, modules, prerequisites } from './content/course.js'
import { Lab, Visuals } from './tools.jsx'
import { Code, Guide, References, QuestionDetail } from './study.jsx'
import './styles.css'
import { SiteLock } from './site-lock.jsx'

const nav = [
  ['home','Overview',House], ['learn','Learn',BookOpen], ['reference','Reference library',Braces],
  ['practice','Practice sheets',ClipboardList], ['exam','Exam guide',ListChecks],
  ['lab','Code laboratory',Terminal], ['visuals','Visualizers',FlaskConical],
  ['bookmarks','Bookmarks',Bookmark], ['progress','Study progress',ChartNoAxesCombined],
]
const key = 'python-academy-study-v1'
const empty = { complete:{}, mastered:{}, status:{}, bookmarks:{}, notes:{}, activity:[], recent:'' }
function restore(value) {
  if (!value || typeof value !== 'object' || !['complete','mastered','status','bookmarks','notes'].every(field => value[field] && typeof value[field] === 'object' && !Array.isArray(value[field])) || !Array.isArray(value.activity)) throw new Error('Choose a Python Academy backup file.')
  if (!value.activity.every(entry => entry && typeof entry.label === 'string' && typeof entry.time === 'string')) throw new Error('The backup has invalid study activity.')
  const record = (field, predicate) => Object.fromEntries(Object.entries(value[field]).filter(([id,item]) => id.length < 90 && predicate(item)))
  return { complete:record('complete',item=>typeof item==='boolean'),
    mastered:record('mastered',item=>typeof item==='boolean'),
    status:record('status',item=>['Unattempted','Attempted','Incorrect','Solved'].includes(item)),
    bookmarks:record('bookmarks',item=>typeof item==='boolean'),
    notes:record('notes',item=>typeof item==='string'),
    activity:value.activity.slice(0,40),
    recent:typeof value.recent==='string' ? value.recent : '',
  }
}
function load() {
  try { return restore(JSON.parse(localStorage.getItem(key))) } catch { return empty }
}
function readRoute() {
  const [page = 'home', item = '', param = ''] = location.hash.slice(1).split('/')
  try { return [page || 'home', decodeURIComponent(item), decodeURIComponent(param)] } catch { return ['home','',''] }
}
const href = (page, item = '', extra = '') => '#' + [page,item,extra].filter(value => value !== '').map(encodeURIComponent).join('/')
const questionById = Object.fromEntries(questions.map(question => [question.id, question]))
const titleCase = text => text.charAt(0).toUpperCase() + text.slice(1)
const sourceFiles = Object.keys(import.meta.glob('../*.pdf', { eager:true, query:'?url', import:'default' }))
const sourceUrls = import.meta.glob('../*.pdf', { eager:true, query:'?url', import:'default' })
const sourceLink = question => sourceUrls[sourceFiles.find(path => path.includes(titleCase(question.sheet) + ' Level'))] + '#page=' + question.page
const trackNames = ['Foundations','Python basics','Strings & collections','Functions & modules','Files & objects','Data analysis']

function App({ onLock }) {
  const [route, setRoute] = useState(readRoute)
  const [data, setData] = useState(load)
  const [sidebar, setSidebar] = useState(false)
  const [search, setSearch] = useState(false)
  const [launch, setLaunch] = useState(null)
  const [storageError, setStorageError] = useState(false)
  const [page,item,param] = route
  useEffect(() => {
    const onHash = () => { setRoute(readRoute()); setSidebar(false); setSearch(false); window.scrollTo(0,0) }
    const onKey = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearch(value => !value) }
      if (event.key === 'Escape') { setSearch(false); setSidebar(false) }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey) }
  }, [])
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(data)); setStorageError(false) } catch { setStorageError(true) } }, [data])
  useEffect(() => {
    if (page === 'lesson' && lessonById[item]) setData(state => state.recent === item ? state : { ...state,recent:item })
  }, [page,item])
  const update = (field, id, value, label = '') => setData(state => ({
    ...state, [field]: { ...state[field], [id]:value },
    activity: label ? [{ label, time:new Date().toISOString() }, ...state.activity].slice(0,40) : state.activity,
  }))
  const openLab = (code, name, stdin = '', expected = null) => { setLaunch({ code, name, stdin, expected }); location.hash = 'lab' }
  const label = page === 'lesson' ? 'Learn' : page === 'question' ? 'Practice sheets' : nav.find(entry => entry[0] === page)?.[1] || 'Overview'
  const active = page === 'lesson' ? 'learn' : page === 'question' ? 'practice' : page
  const lesson = page === 'lesson' ? lessonById[item] : null
  const question = page === 'question' ? questionById[item] : null
  const complete = lessons.filter(l => l.code && data.complete[l.id]).length
  const authored = lessons.filter(l => l.code).length
  return <div className="layout">
    <a className="skip" href="#content" onClick={event => { event.preventDefault(); document.getElementById('content').focus() }}>Skip to content</a>
    {sidebar && <button className="scrim" aria-label="Close navigation" onClick={() => setSidebar(false)} />}
    <aside className={'sidebar ' + (sidebar ? 'sidebar-open' : '')} aria-label="Main navigation">
      <a href="#home" className="brand"><span className="brandmark"><Code2 size={21}/></span><span>Python Academy<small>BENNETT UNIVERSITY</small></span></a>
      <div className="nav-groups">
        {[['STUDY',nav.slice(0,5)],['TOOLS',nav.slice(5,7)],['PERSONAL',nav.slice(7)]].map(([group, links]) => <div className="nav-group" key={group}>
          <p>{group}</p>
          {links.map(([id,name,Icon]) => <a key={id} href={href(id)} className={active === id ? 'nav-active' : ''} aria-current={active === id ? 'page' : undefined}><Icon size={17}/><span>{name}</span>{active === id && <span className="active-dot"/>}</a>)}
        </div>)}
      </div>
      <a href="#progress" className="sidebar-progress"><span><span className="little-icon"><Sprout size={15}/></span> Your learning <strong>{complete}/{authored}</strong></span><div className="progress-track" role="progressbar" aria-label="Completed lessons" aria-valuenow={complete} aria-valuemax={authored || 1}><i style={{width: (complete / (authored || 1) * 100) + '%'}}/></div><small>Lessons completed</small></a>
    </aside>
    <section className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebar(true)}><Menu size={21}/></button><span>Workspace</span><ChevronRight size={13}/><strong>{label}</strong></div>
        <div className="topbar-actions">
          <button className="search-trigger" aria-label="Find anything" onClick={() => setSearch(true)}><Search size={16}/><span>Find anything</span><kbd>⌘ K</kbd></button>
          <button className="button quiet topbar-lock" type="button" onClick={onLock} aria-label="Lock site"><LockKeyhole size={15} aria-hidden="true"/> <span>Lock site</span></button>
        </div>
      </header>
      {storageError && <p className="storage-alert" role="status">Browser storage is unavailable. Download a backup from Study progress before closing this tab.</p>}
      <main className="main" id="content" tabIndex={-1}>
        {page === 'home' && <Home data={data} />}
        {page === 'learn' && <Learn item={item} data={data} />}
        {lesson && <Lesson key={item} lesson={lesson} data={data} update={update} openLab={openLab} />}
        {page === 'practice' && <Practice key={item+param} data={data} filter={item} value={param} />}
        {question && <QuestionDetail key={item} question={question} source={sourceLink(question)} data={data} update={update} openLab={openLab} />}
        {page === 'reference' && <References key={item} initial={item} />}
        {page === 'exam' && <Guide questions={questions} data={data} update={update} />}
        {page === 'lab' && <Lab key={launch?.code || 'scratch'} launch={launch} />}
        {page === 'visuals' && <Visuals initial={item} />}
        {page === 'bookmarks' && <><Heading title="Bookmarks" description="Return to the questions you’ve saved for another pass."/><QuestionList items={questions.filter(q=>data.bookmarks[q.id])} data={data} emptyMessage="Bookmark a question from either practice sheet to find it here." /></>}
        {page === 'progress' && <Progress data={data} setData={setData} />}
        {((page === 'lesson' && !lesson) || (page === 'question' && !question) || ![...nav.map(n=>n[0]),'lesson','question'].includes(page)) && <Heading title="Page not found" description="Choose a section from the study navigation." />}
        <footer><span>Python Academy</span><span>Bennett University · Semester 1</span></footer>
      </main>
    </section>
    {search && <SearchModal close={() => setSearch(false)} />}
  </div>
}

function Heading({ eyebrow, title, description, icon: Icon }) {
  return <header className="page-heading">{eyebrow && <div className="eyebrow">{Icon && <Icon size={15}/>} {eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</header>
}

function Home({data}) {
  const next = lessonById[data.recent] || lessonById['first-program']
  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="status-mark"/> YOUR FIRST SEMESTER STUDY SPACE</div>
        <h1>Learn Python,<br/><em>one line at a time.</em></h1>
        <p>Go from your first line of code to exam-ready practice. Read an explanation, try the code, then work through your college questions.</p>
        <div className="hero-actions"><a className="button primary" href={href('lesson',next.id)}><BookOpen size={17}/>{data.recent ? 'Continue learning' : 'Start learning'}</a><a className="button quiet" href="#practice"><ClipboardList size={17}/> Browse practice</a></div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orb orb-one"/><div className="orb orb-two"/><div className="orb orb-three"/>
        <div className="art-cross cross-top">+</div><div className="art-cross cross-bottom">+</div>
        <div className="hero-code"><div className="hero-code-top"><div><i/><i/><i/></div><span>hello.py</span><Terminal size={13}/></div><div className="hero-code-body"><div><b>1</b><span className="tok-comment"># Every program starts somewhere.</span></div><div><b>2</b><span>student = </span><span className="tok-string">"you"</span></div><div><b>3</b><span className="tok-keyword">print</span><span>(</span><span className="tok-string">f"Hello, </span><span className="tok-number">{'{student}'}</span><span className="tok-string">!"</span><span>)</span></div></div><div className="hero-code-out"><span>›</span> Hello, you! <i/></div></div>
        <div className="art-caption"><span/><span>PYTHON / 01</span></div>
      </div>
    </section>
    <section className="home-section">
      <div className="section-heading"><div><h2>Your learning path</h2><p>Start with the basics or open any syllabus module.</p></div><a className="text-link" href="#learn">View curriculum <ChevronRight size={16}/></a></div>
      <div className="curriculum">
        {modules.map(module => <ModuleCard key={module.id} module={module} data={data}/>)}
      </div>
    </section>
    <section className="home-section">
      <div className="section-heading"><div><h2>Put it into practice</h2><p>Work through your source sheets, then revisit the ideas that slowed you down.</p></div></div>
      <div className="quick-grid">
        {[['practice','College practice sheets','297 numbered entries with their original reference answers.',ClipboardList],['lab','Code laboratory','Run Python in your browser and see what your code does.',Terminal],['exam','Everything You Need for the Exam','Use the question index to focus your revision.',ListChecks]].map(([id,name,description,Icon]) => <a className="quick-card" key={id} href={href(id)}><Icon size={21}/><div><h3>{name}</h3><p>{description}</p></div><ChevronRight size={16}/></a>)}
      </div>
    </section>
  </>
}

const icons = {Sprout,Terminal,Layers3,Workflow:Braces,Box:PanelTop,ChartNoAxesCombined}
function ModuleCard({module,data}) {
  const items = lessons.filter(l=>l.module===module.id)
  const finished = items.filter(l=>data.complete[l.id]).length
  const Icon = icons[module.icon]
  return <a href={href('learn',module.id)} className={'module-card tone-'+module.tone}>
    <span className="module-icon"><Icon size={21}/></span>
    <span className="module-copy"><small>{module.id === 0 ? 'BEGINNER PATH' : 'MODULE 0'+module.id}</small><strong>{module.title}</strong><span>{module.description}</span></span>
    <span className="module-meta"><small>{items.length} topics{finished > 0 ? ' · '+finished+' complete' : ''}</small><ChevronRight size={18}/></span>
  </a>
}
function Learn({item,data}) {
  const selected = item === '' ? null : modules.find(m=>String(m.id)===item)
  if (!selected) return <><Heading eyebrow="CURRICULUM" title="Learn Python" description="Follow the beginner pathway, then work through the five official modules." icon={BookOpen}/><div className="curriculum">{modules.map(module=><ModuleCard key={module.id} module={module} data={data}/>)}</div></>
  return <>
    <a href="#learn" className="back"><ChevronLeft size={17}/> Curriculum</a>
    <Heading eyebrow={selected.id ? 'MODULE 0'+selected.id : 'BEGINNER PATH'} title={selected.title} description={selected.description}/>
    <div className="lesson-list">{lessons.filter(l=>l.module===selected.id).map((l,i)=><a className="list-row" key={l.id} href={href('lesson',l.id)}><span className="list-index">{data.complete[l.id]? <Check size={17}/>:String(i+1).padStart(2,'0')}</span><span><strong>{l.title}</strong><small>{l.topics}</small></span><span className="row-state">{!l.code ? 'Outline' : data.complete[l.id] ? 'Complete' : 'Lesson'} <ChevronRight size={17}/></span></a>)}</div>
  </>
}

function Lesson({lesson,data,update,openLab}) {
  const [check, setCheck] = useState(false)
  const module = modules.find(m=>m.id===lesson.module)
  const next = lessons[lessons.indexOf(lesson)+1]
  const linked = [...new Set([...(lesson.related || []), ...questions.filter(q=>q.explicit.includes(lesson.id) || q.suggested.includes(lesson.id)).map(q=>q.id)])]
  return <>
    <a href={href('learn',module.id)} className="back"><ChevronLeft size={17}/> {module.title}</a>
    <Heading eyebrow={module.id ? 'MODULE 0'+module.id : 'START FROM ZERO'} title={lesson.title} description={lesson.topics}/>
    <div className="reading-layout">
      <article className="article">
        {lesson.code ? <>
          <section id="idea"><h2>The idea</h2><p>{lesson.opening}</p><p>{lesson.why}</p></section>
          <section id="syntax"><h2>Read the syntax</h2><Code code={lesson.syntax}/><dl className="syntax-table">{lesson.parts.map(([part,meaning])=><div key={part}><dt><code>{part}</code></dt><dd>{meaning}</dd></div>)}</dl></section>
          <section id="example"><h2>Walk through an example</h2><Code code={lesson.code} run={()=>openLab(lesson.code,lesson.title,lesson.stdin,lesson.output)}/><ol className="steps">{lesson.steps.map(step=><li key={step}>{step}</li>)}</ol><h3>Expected output</h3><Code code={lesson.output} output/></section>
          <section id="mistakes" className="callout"><h3>Watch for this</h3><p>{lesson.mistake}</p><h3>When to use it</h3><p>{lesson.when}</p></section>
          <section id="exam-example"><h2>Try an exam-style example</h2><p>{lesson.exam}</p><details><summary>Show worked example</summary><Code code={lesson.examCode} run={()=>openLab(lesson.examCode,lesson.title,lesson.examStdin,lesson.examOutput)}/><Code code={lesson.examOutput} output/></details></section>
          <section id="checkpoint"><h2>Quick checkpoint</h2><p>{lesson.check[0]}</p><button className="button quiet" onClick={()=>setCheck(!check)} aria-expanded={check}>{check ? 'Hide explanation' : 'Check your understanding'}</button>{check && <p className="answer-note">{lesson.check[1]}</p>}</section>
        </> : <section className="callout"><h2>Topic outline</h2><p>This syllabus topic is indexed. Its full tutorial is pending.</p></section>}
        <section id="linked"><h2>Related college practice</h2>{linked.length ? <div className="chips">{linked.slice(0,18).map(id=>{const q=questionById[id];return <a className="chip" key={id} href={href('question',id)}>{titleCase(q.sheet)} {q.number}</a>})}{linked.length > 18 && <a className="chip" href={href('practice','concept',lesson.id)}>See all {linked.length} results</a>}</div> : <p>No direct links in the current question index.</p>}</section>
        <section><h2>Personal notes</h2><label className="sr-only" htmlFor="lesson-notes">Notes for this lesson</label><textarea id="lesson-notes" className="notes" value={data.notes[lesson.id] || ''} onChange={e=>update('notes',lesson.id,e.target.value)} placeholder="What would you explain to your future self?"/></section>
        <div className="lesson-end">{lesson.code && <button className="button primary" onClick={()=>update('complete',lesson.id,!data.complete[lesson.id], 'Lesson '+(data.complete[lesson.id]?'reopened':'completed')+' · '+lesson.title)}><Check size={17}/>{data.complete[lesson.id]?'Completed':'Mark complete'}</button>}{next && <a className="button quiet" href={href('lesson',next.id)}>Next topic <ChevronRight size={17}/></a>}</div>
      </article>
      <aside className="reading-aside"><div className="outlined"><span className="eyebrow">ON THIS PAGE</span>{lesson.code && [['idea','The idea'],['syntax','Read the syntax'],['example','Walk through an example'],['mistakes','Watch for this'],['exam-example','Exam-style example'],['checkpoint','Quick checkpoint']].map(([id,label])=><button key={id} onClick={()=>document.getElementById(id).scrollIntoView({behavior:'smooth'})}>{label}</button>)}<button onClick={()=>document.getElementById('linked').scrollIntoView({behavior:'smooth'})}>Related practice</button></div>{prerequisites[lesson.id]?.length>0 && <div className="outlined"><span className="eyebrow">LEARN FIRST</span>{prerequisites[lesson.id].map(id=><a key={id} href={href('lesson',id)}>{lessonById[id].title}</a>)}</div>}{lesson.code && <button className="button quiet" aria-pressed={!!data.mastered[lesson.id]} onClick={()=>update('mastered',lesson.id,!data.mastered[lesson.id], 'Concept mastery · '+lesson.title)}>{data.mastered[lesson.id]?'Mastered':'Mark concept mastered'}</button>}</aside>
    </div>
  </>
}

const labelFor = id => lessonById[id]?.title || id
const searchable = q => [q.id,q.number,q.kind,q.difficulty,q.sheet,...q.prompt.map(b=>b.text), ...q.explicit.map(labelFor), ...q.suggested.map(labelFor),...q.functions,...q.methods,...q.solutionFunctions,...q.solutionMethods].join(' ').toLowerCase()
const index = questions.map(question => [question,searchable(question)])
function Practice({data,filter,value}) {
  const [query,setQuery] = useState('')
  const [filters,setFilters] = useState({sheet:'',module:'',difficulty:'',kind:'',status:'',concept:'',function:'',method:'',prerequisite:'',[filter]:value || ''})
  const [limit,setLimit] = useState(25)
  const functions = [...new Set(questions.flatMap(q=>[...q.functions,...q.solutionFunctions]))].sort()
  const methods = [...new Set(questions.flatMap(q=>[...q.methods,...q.solutionMethods]))].sort()
  const results = index.filter(([q,haystack]) => {
    const concepts=[...q.explicit,...q.suggested]
    return query.toLowerCase().trim().split(/\s+/).every(needle=>haystack.includes(needle)) &&
      ['sheet','module','difficulty','kind'].every(field=>!filters[field] || String(q[field])===filters[field]) &&
      (!filters.concept || concepts.includes(filters.concept)) &&
      (!filters.function || [...q.functions,...q.solutionFunctions].includes(filters.function)) &&
      (!filters.method || [...q.methods,...q.solutionMethods].includes(filters.method)) &&
      (!filters.prerequisite || concepts.some(id=>prerequisites[id]?.includes(filters.prerequisite))) &&
      (!filters.status || (data.status[q.id] || 'Unattempted')===filters.status)
  }).map(([q])=>q)
  const fields = [
    ['sheet','Sheet',[['foundation','Foundation'],['advanced','Advanced']]],
    ['module','Module',modules.slice(1).map(m=>[String(m.id),trackNames[m.id]])],
    ['difficulty','Difficulty',['Easy','Medium','Hard','Challenge']],
    ['kind','Question format',[...new Set(questions.map(q=>q.kind))]],
    ['status','Status',['Unattempted','Attempted','Incorrect','Solved']],
    ['concept','Concept',lessons.map(l=>[l.id,l.title])],
    ['function','Function',functions],['method','Method',methods],
    ['prerequisite','Prerequisite',lessons.map(l=>[l.id,l.title])],
  ]
  return <><Heading eyebrow="COLLEGE MATERIAL" title="Practice sheets" description="Try a question before opening its college answer. Use the original PDF page to check source wording or layout." icon={ClipboardList}/>
    <div className="filter-panel"><label className="search-field"><Search size={19}/><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(25)}} placeholder="Search by question number, wording or concept…" aria-label="Search questions"/></label><details open={!!filter}><summary><Settings2 size={16}/> Filters</summary><div className="filter-grid">{fields.map(([id,label,values])=><label key={id}>{label}<div className="select-wrap"><select value={filters[id]} onChange={event=>{setFilters({...filters,[id]:event.target.value});setLimit(25)}}><option value="">All</option>{values.map(option=>{const [key,name]=Array.isArray(option)?option:[option,option];return <option key={key} value={key}>{name}</option>})}</select><ChevronDown size={15}/></div></label>)}</div></details></div>
    <p className="result-count" role="status">{results.length} {results.length===1?'question':'questions'}</p>
    <QuestionList items={results.slice(0,limit)} data={data} emptyMessage="No questions match these filters."/>
    {results.length>limit && <button className="button quiet load-more" onClick={()=>setLimit(current=>current+25)}>Show 25 more</button>}
  </>
}
function QuestionList({items,data,emptyMessage}) {
  return items.length ? <div className="lesson-list">{items.map(q=><a className="list-row question-row" key={q.id} href={href('question',q.id)}><span className={'question-number '+q.sheet}>{q.number}</span><span className="question-summary"><strong>{q.prompt.find(b=>b.kind==='text')?.text || q.kind}</strong><small>{titleCase(q.sheet)} · Page {q.page} · {q.kind}</small></span><span className="row-state">{data.status[q.id] || q.difficulty} {data.bookmarks[q.id] && <Bookmark size={15} fill="currentColor"/>}<ChevronRight size={17}/></span></a>)}</div> : <p className="empty-state">{emptyMessage}</p>
}

function Progress({data,setData}) {
  const [notice,setNotice]=useState('')
  const weak = {}
  for (const q of questions.filter(q=>data.status[q.id]==='Incorrect')) {
    for (const id of new Set([...q.explicit,...q.suggested])) weak[id]=(weak[id] || 0)+1
  }
  async function importBackup(event) {
    const file=event.target.files[0]
    if (!file) return
    try {
      const value=restore(JSON.parse(await file.text()))
      setData(value)
      setNotice('Study backup restored.')
    } catch (error) { setNotice(error.message) }
    event.target.value=''
  }
  function exportBackup() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url; a.download='python-academy-backup.json'; a.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
    setNotice('Study backup downloaded.')
  }
  const statuses=Object.values(data.status)
  return <><Heading eyebrow="PERSONAL" title="Study progress" description="Your progress and notes are saved in this browser." icon={ChartNoAxesCombined}/>
    <div className="stat-grid">{[['Completed lessons',Object.values(data.complete).filter(Boolean).length],['Mastered concepts',Object.values(data.mastered).filter(Boolean).length],['Attempted questions',statuses.filter(s=>s!=='Unattempted').length],['Solved questions',statuses.filter(s=>s==='Solved').length],['Incorrect questions',statuses.filter(s=>s==='Incorrect').length]].map(([label,n])=><div className="stat" key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
    <div className="split"><section className="outlined"><h2>Topics to revisit</h2>{Object.keys(weak).length ? Object.entries(weak).sort((a,b)=>b[1]-a[1]).map(([id,n])=><a key={id} href={href('lesson',id)}>{labelFor(id)} · {n} incorrect</a>) : <p>Mark a question incorrect to see related topics here.</p>}</section><section className="outlined"><h2>Recent study activity</h2>{data.activity.length ? <ul className="activity">{data.activity.slice(0,10).map((entry,i)=><li key={i}>{entry.label}<small>{new Date(entry.time).toLocaleString()}</small></li>)}</ul> : <p>Activity appears when you complete a lesson or update a question.</p>}</section></div>
    <section className="outlined"><h2>Backup and restore</h2><p>Restoring a backup replaces the current browser progress and notes.</p><div className="actions"><button className="button primary" onClick={exportBackup}>Download backup</button><label className="button quiet file-control">Restore backup<input type="file" accept=".json,application/json" onChange={importBackup}/></label></div><p role="status">{notice}</p></section>
  </>
}
function SearchModal({close}) {
  const [term,setTerm]=useState('')
  const query=term.trim().toLowerCase()
  const matches=query ? [
    ...lessons.filter(l=>(l.title+' '+l.topics).toLowerCase().includes(query)).slice(0,7).map(l=>[href('lesson',l.id),l.title,'Lesson']),
    ...index.filter(([,text])=>text.includes(query)).slice(0,7).map(([q])=>[href('question',q.id),titleCase(q.sheet)+' '+q.number,q.kind]),
  ] : [['#learn','Curriculum','Learn'],['#practice','College practice','Practice sheets'],['#reference','Search functions and methods','Reference library']]
  return <div className="modal-layer" onClick={close}><section className="search-modal" role="dialog" aria-modal="true" aria-label="Find anything" onClick={e=>e.stopPropagation()}><div className="search-field"><Search size={19}/><input autoFocus value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search lessons and practice questions" aria-label="Search lessons and questions"/><button className="icon-button" onClick={close} aria-label="Close search"><X size={19}/></button></div><div className="search-results">{matches.map(([link,title,type])=><a key={link} href={link} onClick={close}><strong>{title}</strong><small>{type}</small></a>)}{!matches.length && <p>No matching lessons or questions. Try the <a href="#reference" onClick={close}>reference library</a>.</p>}</div></section></div>
}

createRoot(document.getElementById('root')).render(<SiteLock renderAcademy={onLock => <App onLock={onLock} />}/>)
