import { useEffect, useMemo, useState } from 'react'
import { chemistryLessons, chemistryModules } from './data/chemistry'
import { flashcards } from './data/flashcards'
import { questions, questionsByModule } from './data/questions'
import { portugueseLessons, portugueseModules } from './data/portuguese'
import type { Flashcard, Lesson, Module, Question, Subject } from './data/types'
import { isQuestionCorrect } from './data/types'
import { Icon, type IconName } from './components/Icons'
import { clearStoredData, isoNow, randomId, useStoredState, type Attempt, type CardProgress, type Preferences, type SimulationResult, type StudySession } from './lib/storage'

type Screen = 'dashboard'|'courses'|'study'|'practice'|'simulations'|'flashcards'|'review'|'favorites'|'notes'
type SimSubject = 'Português'|'Química'|'Misto'
type DifficultyFilter = 'Todas'|'Fácil'|'Médio'|'Difícil'
type SimulationState = {
  id:string; title:string; subjectLabel:SimSubject; items:Question[]; answers:Record<string,string>; index:number
  startedAt:number; limitSeconds:number|null; remainingSeconds:number|null; finalized:boolean; correction:'final'|'immediate'; revealed:string[]; result?:SimulationResult
}
type PracticeAnswer = { raw:string; correct:boolean }

const allModules = [...portugueseModules, ...chemistryModules]
const allLessons = [...portugueseLessons, ...chemistryLessons]
const lessonById = Object.fromEntries(allLessons.map((item)=>[item.id,item])) as Record<string,Lesson>
const moduleById = Object.fromEntries(allModules.map((item)=>[item.id,item])) as Record<string,Module>
const questionById = Object.fromEntries(questions.map((item)=>[item.id,item])) as Record<string,Question>
const cardById = Object.fromEntries(flashcards.map((item)=>[item.id,item])) as Record<string,Flashcard>
const fold = (text:string) => text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const formatDate = (value:string) => new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(value))
const formatClock = (seconds:number) => `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.max(0,seconds%60)).padStart(2,'0')}`
const pct = (part:number,total:number) => total ? Math.round(part/total*100) : 0
const randomOrder = <T,>(items:T[]) => [...items].map((item)=>({item,sort:Math.random()})).sort((a,b)=>a.sort-b.sort).map(({item})=>item)

function ProgressBar({value,small=false}:{value:number;small?:boolean}) {
  return <div className={`progress-track ${small?'progress-small':''}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${Math.max(0,Math.min(100,value))}%`}} /></div>
}

function App() {
  const [preferences,setPreferences] = useStoredState<Preferences>('preferences',{theme:'light',subject:'portugues',focus:false})
  const [completed,setCompleted] = useStoredState<Record<string,string>>('completed',{})
  const [started,setStarted] = useStoredState<Record<string,string>>('started',{})
  const [attempts,setAttempts] = useStoredState<Attempt[]>('attempts',[])
  const [simulations,setSimulations] = useStoredState<SimulationResult[]>('simulations',[])
  const [cardProgress,setCardProgress] = useStoredState<Record<string,CardProgress>>('cards',{})
  const [notes,setNotes] = useStoredState<Record<string,string>>('notes',{})
  const [favorites,setFavorites] = useStoredState<string[]>('favorites',[])
  const [studySessions,setStudySessions] = useStoredState<StudySession[]>('sessions',[])

  const [screen,setScreen] = useState<Screen>('dashboard')
  const [selectedModuleId,setSelectedModuleId] = useState('port-prosa')
  const [activeLessonId,setActiveLessonId] = useState('prosa-01')
  const [courseFilter,setCourseFilter] = useState<'all'|Subject>('all')
  const [reviewModuleId,setReviewModuleId] = useState('port-prosa')
  const [search,setSearch] = useState('')
  const [searchSubject,setSearchSubject] = useState<'all'|Subject>('all')
  const [mobileMenu,setMobileMenu] = useState(false)
  const [toast,setToast] = useState('')

  const [practiceIndex,setPracticeIndex] = useState(0)
  const [practiceAnswered,setPracticeAnswered] = useState<PracticeAnswer|null>(null)
  const [practiceInput,setPracticeInput] = useState('')
  const [practiceSessionId,setPracticeSessionId] = useState(randomId())

  const [simSubject,setSimSubject] = useState<SimSubject>('Misto')
  const [simModuleFilter,setSimModuleFilter] = useState('')
  const [simDifficulty,setSimDifficulty] = useState<DifficultyFilter>('Todas')
  const [simCount,setSimCount] = useState(10)
  const [simTimed,setSimTimed] = useState(false)
  const [simCorrection,setSimCorrection] = useState<'final'|'immediate'>('final')
  const [simulationState,setSimulationState] = useState<SimulationState|null>(null)

  const [flashSubject,setFlashSubject] = useState<Subject>('portugues')
  const [flashModuleFilter,setFlashModuleFilter] = useState('all')
  const [flashIndex,setFlashIndex] = useState(0)
  const [flashBack,setFlashBack] = useState(false)
  const [flashShuffleSeed,setFlashShuffleSeed] = useState(0)
  const [timerDuration,setTimerDuration] = useState(25)
  const [timer,setTimer] = useState({remaining:25*60,running:false,subject:'portugues' as Subject})

  const activeModule = moduleById[selectedModuleId] ?? portugueseModules[0]
  const activeLesson = lessonById[activeLessonId] ?? lessonById[activeModule.lessonIds[0]]
  const lessonList = activeModule.lessonIds.map((id)=>lessonById[id]).filter(Boolean)
  const moduleQuestions = questionsByModule[selectedModuleId] ?? []
  const practiceQuestion = moduleQuestions[practiceIndex]
  const currentFlashcards = useMemo(()=>{
    const moduleIds = allModules.filter((module)=>module.subject===flashSubject).map((module)=>module.id)
    let filtered = flashcards.filter((card)=>moduleIds.includes(card.moduleId))
    if (flashModuleFilter!=='all') filtered = filtered.filter((card)=>card.moduleId===flashModuleFilter)
    filtered.sort((a,b)=>{
      const ap=cardProgress[a.id], bp=cardProgress[b.id]
      const ad=ap?.dueAt ? new Date(ap.dueAt).getTime() : 0
      const bd=bp?.dueAt ? new Date(bp.dueAt).getTime() : 0
      const now=Date.now()
      const aDue=!ap || ad<=now, bDue=!bp || bd<=now
      if (aDue!==bDue) return aDue?-1:1
      if (ad!==bd) return ad-bd
      return (ap?.level??0)-(bp?.level??0)
    })
    if (flashShuffleSeed) {
      const now=Date.now()
      const dueCards=filtered.filter((card)=>!cardProgress[card.id]||new Date(cardProgress[card.id].dueAt).getTime()<=now)
      const laterCards=filtered.filter((card)=>cardProgress[card.id]&&new Date(cardProgress[card.id].dueAt).getTime()>now)
      return [...randomOrder(dueCards),...randomOrder(laterCards)]
    }
    return filtered
  },[flashSubject,flashModuleFilter,cardProgress,flashShuffleSeed])
  const currentCard=currentFlashcards.length?currentFlashcards[flashIndex%currentFlashcards.length]:undefined

  useEffect(()=>{document.documentElement.dataset.theme=preferences.theme},[preferences.theme])
  useEffect(()=>{
    if(screen==='study'&&!started[activeLessonId])setStarted((items)=>({...items,[activeLessonId]:isoNow()}))
  },[screen,activeLessonId,started,setStarted])
  useEffect(()=>{
    if (!timer.running) return
    const interval=window.setInterval(()=>setTimer((value)=>({...value,remaining:Math.max(0,value.remaining-1)})),1000)
    return ()=>window.clearInterval(interval)
  },[timer.running])
  useEffect(()=>{
    if (!timer.running || timer.remaining!==0) return
    setStudySessions((rows)=>[{id:randomId(),subject:timer.subject,minutes:timerDuration,at:isoNow()},...rows])
    setTimer({remaining:timerDuration*60,running:false,subject:timer.subject})
    setToast('Sessão de foco concluída. Bom trabalho!')
  },[timer.remaining,timer.running,timer.subject,timerDuration,setStudySessions])
  useEffect(()=>{
    if (!toast) return
    const timeout=window.setTimeout(()=>setToast(''),3200)
    return ()=>window.clearTimeout(timeout)
  },[toast])
  useEffect(()=>{
    if (simulationState?.remainingSeconds===0 && !simulationState.finalized) finishSimulation()
    // The countdown is an effect over persisted quiz state; the finish handler reads the latest render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[simulationState?.remainingSeconds,simulationState?.finalized])
  useEffect(()=>{
    if (!simulationState || simulationState.finalized || simulationState.limitSeconds===null) return
    const interval=window.setInterval(()=>setSimulationState((state)=>state && !state.finalized ? {...state,remainingSeconds:Math.max(0,(state.remainingSeconds??0)-1)} : state),1000)
    return ()=>window.clearInterval(interval)
  },[simulationState?.id,simulationState?.finalized,simulationState?.limitSeconds])

  const completedCount=Object.keys(completed).length
  const subjectProgress=(subject:Subject)=>{
    const total=allModules.filter((item)=>item.subject===subject).reduce((sum,item)=>sum+item.lessonIds.length,0)
    const done=allModules.filter((item)=>item.subject===subject).reduce((sum,item)=>sum+item.lessonIds.filter((id)=>completed[id]).length,0)
    return {total,done,percent:pct(done,total)}
  }
  const overallAccuracy=pct(attempts.filter((item)=>item.correct).length,attempts.length)
  const modulePerformance=useMemo(()=>allModules.map((module)=>{
    const group=attempts.filter((item)=>item.moduleId===module.id)
    const correct=group.filter((item)=>item.correct).length
    return {module,attempts:group.length,correct,accuracy:pct(correct,group.length)}
  }),[attempts])
  const recentPractice=useMemo(()=>{
    const groups=new Map<string,Attempt[]>()
    attempts.forEach((attempt)=>groups.set(attempt.sessionId,[...(groups.get(attempt.sessionId)??[]),attempt]))
    return [...groups.entries()].map(([id,items])=>({id,items,at:items.map((item)=>item.at).sort().at(-1)??''})).sort((a,b)=>a.at.localeCompare(b.at)).slice(-7)
  },[attempts])
  const activity=useMemo(()=>[
    ...attempts.map((item)=>({date:item.at,text:`Exercício · ${moduleById[item.moduleId]?.title??'Módulo'}`,moduleId:item.moduleId})),
    ...simulations.map((item)=>({date:item.at,text:`Simulado · ${item.subjectLabel}`,moduleId:''})),
    ...studySessions.map((item)=>({date:item.at,text:`Foco · ${item.minutes} min`,moduleId:''})),
    ...Object.entries(completed).map(([id,date])=>({date,text:`Aula concluída · ${lessonById[id]?.title??'Aula'}`,moduleId:''})),
  ].sort((a,b)=>b.date.localeCompare(a.date)),[attempts,simulations,studySessions,completed])
  const bestModule=[...modulePerformance].filter((item)=>item.attempts>=2).sort((a,b)=>b.accuracy-a.accuracy)[0]
  const reviewModule=[...modulePerformance].filter((item)=>item.attempts>=2).sort((a,b)=>a.accuracy-b.accuracy)[0]
  const suggestion=reviewModule && reviewModule.accuracy<70 ? reviewModule.module : allModules.find((module)=>module.lessonIds.some((id)=>!completed[id])) ?? allModules[0]
  const nextLessonId=suggestion.lessonIds.find((id)=>!completed[id]) ?? suggestion.lessonIds[0]

  const navigate=(target:Screen)=>{setScreen(target);setMobileMenu(false);setSearch('')}
  const selectModule=(module:Module,lessonId?:string)=>{
    setSelectedModuleId(module.id);setActiveLessonId(lessonId??module.lessonIds.find((id)=>!completed[id])??module.lessonIds[0]);
    setPreferences((old)=>({...old,subject:module.subject}));setScreen('study');setMobileMenu(false)
  }
  const openPractice=(moduleId=selectedModuleId,questionId?:string)=>{
    const module=moduleById[moduleId]??activeModule;setSelectedModuleId(module.id);setPreferences((old)=>({...old,subject:module.subject}));
    setPracticeIndex(questionId ? Math.max(0,(questionsByModule[module.id]??[]).findIndex((q)=>q.id===questionId)) : 0)
    setPracticeAnswered(null);setPracticeInput('');setPracticeSessionId(randomId());setScreen('practice');setMobileMenu(false)
  }
  const toggleFavorite=(kind:'lesson'|'question'|'card',id:string)=>{
    const key=`${kind}:${id}`
    setFavorites((items)=>items.includes(key)?items.filter((item)=>item!==key):[key,...items])
  }
  const isFavorite=(kind:'lesson'|'question'|'card',id:string)=>favorites.includes(`${kind}:${id}`)
  const recordPracticeAnswer=(raw:string)=>{
    if (!practiceQuestion || practiceAnswered) return
    const correct=raw!=='Não sei / Não quero chutar' && isQuestionCorrect(practiceQuestion,raw)
    setPracticeAnswered({raw,correct})
    setAttempts((items)=>[{id:randomId(),sessionId:practiceSessionId,questionId:practiceQuestion.id,moduleId:practiceQuestion.moduleId,subject:activeModule.subject,correct,answer:raw,at:isoNow()},...items])
  }
  const advancePractice=()=>{
    if (practiceIndex+1>=moduleQuestions.length) {setPracticeIndex(moduleQuestions.length);return}
    setPracticeIndex((index)=>index+1);setPracticeAnswered(null);setPracticeInput('')
  }
  const beginTimer=()=>{
    const studySubject=screen==='study'||screen==='practice'?activeModule.subject:preferences.subject
    setPreferences((old)=>({...old,subject:studySubject}))
    setTimer((old)=>old.running?old:{remaining:old.remaining>0&&old.remaining<timerDuration*60?old.remaining:timerDuration*60,running:true,subject:studySubject})
    setPreferences((old)=>({...old,focus:true}))
    setToast('Modo foco iniciado por '+timerDuration+' minutos.')
  }
  const pauseTimer=()=>setTimer((value)=>({...value,running:false}))
  const stopTimer=()=>{
    if (timer.remaining<timerDuration*60-59) {
      const elapsed=Math.max(1,Math.round((timerDuration*60-timer.remaining)/60))
      setStudySessions((items)=>[{id:randomId(),subject:timer.subject,minutes:elapsed,at:isoNow()},...items])
      setToast(`Sessão salva: ${elapsed} min de estudo.`)
    }
    setTimer({remaining:timerDuration*60,running:false,subject:preferences.subject})
    setPreferences((old)=>({...old,focus:false}))
  }
  const resetProgress=()=>{
    if (!window.confirm('Apagar aulas concluídas, tentativas, simulados, flashcards, anotações e favoritos deste navegador?')) return
    clearStoredData();setCompleted({});setStarted({});setAttempts([]);setSimulations([]);setCardProgress({});setNotes({});setFavorites([]);setStudySessions([])
    setPreferences({theme:'light',subject:'portugues',focus:false});setSimulationState(null);setScreen('dashboard');setToast('Progresso reiniciado.')
  }
  const startSimulation=(title?:string,forced?:SimSubject,count=simCount)=>{
    const chosen=forced??simSubject
    let pool=questions
    if (chosen==='Português') pool=pool.filter((item)=>moduleById[item.moduleId]?.subject==='portugues')
    if (chosen==='Química') pool=pool.filter((item)=>moduleById[item.moduleId]?.subject==='quimica')
    if (!title&&simModuleFilter) pool=pool.filter((item)=>item.moduleId===simModuleFilter)
    if (!title&&simDifficulty!=='Todas') pool=pool.filter((item)=>item.difficulty===simDifficulty)
    const selected=randomOrder(pool).slice(0,Math.min(count,pool.length))
    if (!selected.length) {setToast('Não há questões disponíveis para essa combinação de filtros.');return}
    const label=!title&&simModuleFilter ? moduleById[simModuleFilter]?.title??chosen : chosen
    setSimulationState({id:randomId(),title:title??`Simulado ${label}`,subjectLabel:chosen,items:selected,answers:{},index:0,startedAt:Date.now(),limitSeconds:simTimed?selected.length*90:null,remainingSeconds:simTimed?selected.length*90:null,finalized:false,correction:simCorrection,revealed:[]})
    setScreen('simulations');setToast(selected.length<simCount?`Este filtro tem ${selected.length} questões únicas; o simulado usará todas.`:'Simulado iniciado. Boa prova!')
  }
  function finishSimulation(){
    const state=simulationState
    if (!state || state.finalized) return
    const elapsed=Math.max(0,Math.floor((Date.now()-state.startedAt)/1000))
    let correct=0
    const scores:Record<string,{correct:number;total:number}>={}
    const newAttempts=state.items.map((item)=>{
      const answer=state.answers[item.id]??''
      const isCorrect=Boolean(answer)&&isQuestionCorrect(item,answer)
      if (isCorrect) correct++
      scores[item.moduleId]??={correct:0,total:0};scores[item.moduleId].total++
      if (isCorrect) scores[item.moduleId].correct++
      return {id:randomId(),sessionId:state.id,questionId:item.id,moduleId:item.moduleId,subject:moduleById[item.moduleId].subject,correct:isCorrect,answer,at:isoNow()}
    })
    const result:SimulationResult={id:state.id,title:state.title,subjectLabel:state.subjectLabel,correct,total:state.items.length,elapsedSeconds:elapsed,moduleScores:scores,questionIds:state.items.map((item)=>item.id),at:isoNow()}
    setAttempts((items)=>[...newAttempts,...items]);setSimulations((items)=>[result,...items])
    setSimulationState({...state,finalized:true,result});setToast('Simulado finalizado. Veja os comentários e a revisão recomendada.')
  }
  const updateSimAnswer=(raw:string)=>{
    if (!simulationState || simulationState.finalized) return
    const question=simulationState.items[simulationState.index]
    if (!question) return
    setSimulationState((state)=>state?{...state,answers:{...state.answers,[question.id]:raw}}:state)
  }
  const revealSimAnswer=()=>{
    if(!simulationState)return
    const question=simulationState.items[simulationState.index]
    setSimulationState((state)=>state?{...state,revealed:state.revealed.includes(question.id)?state.revealed:[...state.revealed,question.id]}:state)
  }
  const skipSimAnswer=()=>{
    updateSimAnswer('')
    window.setTimeout(revealSimAnswer,0)
  }
  const markCard=(card:Flashcard,mastered:boolean)=>{
    const old=cardProgress[card.id]
    const level=mastered?Math.min(4,(old?.level??0)+1):0
    const delay=[1,3,7,14][Math.max(0,level-1)]??30
    const due=new Date(Date.now()+(mastered?delay*86400000:0)).toISOString()
    setCardProgress((progress)=>({...progress,[card.id]:{level,dueAt:due,seen:(old?.seen??0)+1}}))
    setFlashBack(false);setFlashIndex((index)=>currentFlashcards.length?(index+1)%currentFlashcards.length:0)
  }
  const startReviewCard=(cardId:string)=>{
    const card=cardById[cardId];if(!card)return
    const module=moduleById[card.moduleId];setFlashSubject(module.subject);setFlashModuleFilter(module.id);setFlashIndex(0);setFlashBack(false);setScreen('flashcards')
  }
  const searchResults=useMemo(()=>{
    const query=fold(search.trim())
    if (query.length<2) return []
    const results:{kind:'lesson'|'question'|'card'|'reference';title:string;detail:string;moduleId:string;id:string;haystack:string}[]=[]
    allLessons.forEach((lesson)=>{
      const module=allModules.find((item)=>item.lessonIds.includes(lesson.id))!
      results.push({kind:'lesson',title:lesson.title,detail:module.title,moduleId:module.id,id:lesson.id,haystack:fold([lesson.title,lesson.intro,...lesson.sections.flatMap((s)=>[s.heading,...s.paragraphs,...(s.bullets??[])])].join(' '))})
    })
    questions.forEach((question)=>results.push({kind:'question',title:question.stem,detail:'Exercício · '+moduleById[question.moduleId].title,moduleId:question.moduleId,id:question.id,haystack:fold([question.stem,question.answer,question.explanation,...(question.choices??[])].join(' '))}))
    flashcards.forEach((card)=>results.push({kind:'card',title:card.front,detail:'Flashcard · '+moduleById[card.moduleId].title,moduleId:card.moduleId,id:card.id,haystack:fold(`${card.front} ${card.back}`)}))
    allModules.forEach((module)=>module.reference.rows.forEach((row,index)=>results.push({kind:'reference',title:row.join(' · '),detail:'Tabela · '+module.title,moduleId:module.id,id:`${module.id}-ref-${index}`,haystack:fold(row.join(' '))})))
    return results.filter((item)=>item.haystack.includes(query)&&(searchSubject==='all'||moduleById[item.moduleId].subject===searchSubject)).slice(0,8)
  },[search,searchSubject])
  const openSearchResult=(result:(typeof searchResults)[number])=>{
    const module=moduleById[result.moduleId]
    if (result.kind==='lesson') selectModule(module,result.id)
    else if (result.kind==='question') openPractice(module.id,result.id)
    else if (result.kind==='card') startReviewCard(result.id)
    else {setReviewModuleId(module.id);setScreen('review')}
    setSearch('')
  }
  const openFavorite=(value:string)=>{
    const [kind,id]=value.split(':')
    if (kind==='lesson'&&lessonById[id]) {
      const module=allModules.find((item)=>item.lessonIds.includes(id))!;selectModule(module,id)
    } else if (kind==='question'&&questionById[id]) openPractice(questionById[id].moduleId,id)
    else if (kind==='card'&&cardById[id]) startReviewCard(id)
  }

  const renderSearch=()=> <div className="search-wrap">
    <Icon name="search" size={17}/>
    <input aria-label="Buscar em aulas, questões e cartões" value={search} onChange={(event)=>setSearch(event.target.value)} onKeyDown={(event)=>{if(event.key==='Escape')setSearch('')}} placeholder="Buscar aulas, fórmulas, autores…" />
    {search&&<button className="icon-button search-close" aria-label="Limpar busca" onClick={()=>setSearch('')}><Icon name="close" size={15}/></button>}
    {search.trim().length>=2&&<div className="search-popover">
      <div className="search-filter"><span>Resultados</span><select value={searchSubject} onChange={(e)=>setSearchSubject(e.target.value as 'all'|Subject)} aria-label="Filtrar busca por disciplina"><option value="all">Todas as disciplinas</option><option value="portugues">Português</option><option value="quimica">Química</option></select></div>
      {searchResults.length?searchResults.map((result)=><button className="search-result" key={`${result.kind}-${result.id}`} onClick={()=>openSearchResult(result)}><span className={`search-result-icon ${moduleById[result.moduleId].subject}`}><Icon name={result.kind==='question'?'target':result.kind==='card'?'cards':result.kind==='reference'?'layers':'book'} size={16}/></span><span><strong>{result.title}</strong><small>{result.detail}</small></span><Icon name="arrow" size={15}/></button>):<div className="search-empty">Nenhum resultado para esta busca.</div>}
    </div>}
  </div>

  const navItems:{id:Screen;label:string;icon:IconName;section:string}[]=[
    {id:'dashboard',label:'Visão geral',icon:'grid',section:'Estudar'},
    {id:'courses',label:'Disciplinas',icon:'book',section:'Estudar'},
    {id:'simulations',label:'Simulados',icon:'trophy',section:'Praticar'},
    {id:'flashcards',label:'Flashcards',icon:'cards',section:'Praticar'},
    {id:'review',label:'Mapas e consulta',icon:'layers',section:'Revisar'},
    {id:'favorites',label:'Favoritos',icon:'star',section:'Revisar'},
    {id:'notes',label:'Anotações',icon:'note',section:'Revisar'},
  ]

  const renderSidebar=()=> <>
    <div className="brand"><div className="brand-mark"><span>t</span></div><div><strong>trilha</strong><small>seu espaço de estudos</small></div><button className="icon-button mobile-only" aria-label="Fechar menu" onClick={()=>setMobileMenu(false)}><Icon name="close"/></button></div>
    <div className="sidebar-subjects">
      <button className={`subject-switch ${preferences.subject==='portugues'?'selected':''}`} onClick={()=>setPreferences((old)=>({...old,subject:'portugues'}))}><span className="subject-dot portuguese-dot"/>Português</button>
      <button className={`subject-switch ${preferences.subject==='quimica'?'selected':''}`} onClick={()=>setPreferences((old)=>({...old,subject:'quimica'}))}><span className="subject-dot chemistry-dot"/>Química</button>
    </div>
    {['Estudar','Praticar','Revisar'].map((section)=><div className="nav-section" key={section}><p>{section}</p>{navItems.filter((item)=>item.section===section).map((item)=><button key={item.id} onClick={()=>navigate(item.id)} className={`nav-item ${screen===item.id?'active':''}`}><Icon name={item.icon} size={17}/><span>{item.label}</span>{item.id==='simulations'&&simulations.length>0&&<small className="nav-count">{simulations.length}</small>}</button>)}</div>)}
    <div className="sidebar-bottom">
      <div className="mini-progress"><div><span>Seu progresso</span><b>{pct(completedCount,allLessons.length)}%</b></div><ProgressBar value={pct(completedCount,allLessons.length)} small/><small>{completedCount} de {allLessons.length} aulas concluídas</small></div>
      <button className="nav-item" onClick={()=>setPreferences((old)=>({...old,focus:!old.focus}))}><Icon name="target" size={17}/><span>{preferences.focus?'Sair do modo foco':'Modo foco'}</span></button>
      <button className="nav-item reset-link" onClick={resetProgress}><Icon name="reset" size={17}/><span>Reiniciar progresso</span></button>
      <div className="profile"><div className="avatar">E</div><div><b>Estudante</b><small>Perfil local</small></div><button className="icon-button" onClick={()=>setPreferences((old)=>({...old,theme:old.theme==='light'?'dark':'light'}))} aria-label="Alternar tema"><Icon name={preferences.theme==='light'?'moon':'sun'} size={17}/></button></div>
    </div>
  </>

  const renderHeader=()=> <header className="topbar">
    <button className="icon-button mobile-menu-button" aria-label="Abrir menu" onClick={()=>setMobileMenu(true)}><Icon name="menu"/></button>
    <div className="breadcrumbs"><span>Trilha</span><Icon name="chevron" size={13}/><b>{navItems.find((item)=>item.id===screen)?.label??(screen==='study'||screen==='practice'?activeModule.title:'Estudos')}</b>{screen==='study'&&<><Icon name="chevron" size={13}/><b className="crumb-current">{activeLesson.title}</b></>}</div>
    {renderSearch()}
    <div className="header-actions">
      <button className={`timer-chip ${timer.running?'timer-running':''}`} onClick={()=>timer.running?stopTimer():beginTimer()} title={timer.running?'Encerrar sessão de foco':timer.remaining<timerDuration*60?'Retomar sessão de foco':'Iniciar um Pomodoro'}><Icon name={timer.running?'clock':'play'} size={15}/>{timer.running||timer.remaining<timerDuration*60?formatClock(timer.remaining):`${timerDuration}:00`}</button>
      {timer.running&&<button className="icon-button" title="Pausar foco" aria-label="Pausar foco" onClick={pauseTimer}><Icon name="minus" size={16}/></button>}
      <button className="icon-button focus-toggle" title={preferences.focus?'Sair do modo foco':'Ativar modo foco'} aria-label={preferences.focus?'Sair do modo foco':'Ativar modo foco'} onClick={()=>setPreferences((old)=>({...old,focus:!old.focus}))}><Icon name="target" size={17}/></button>
      <button className="icon-button theme-toggle" onClick={()=>setPreferences((old)=>({...old,theme:old.theme==='light'?'dark':'light'}))} aria-label="Alternar tema"><Icon name={preferences.theme==='light'?'moon':'sun'} size={17}/></button>
      <div className="avatar avatar-small">E</div>
    </div>
  </header>

  const renderDashboard=()=>{
    const portuguese=subjectProgress('portugues'), chemistry=subjectProgress('quimica')
    const recommendedModule=suggestion
    const recommendedLesson=lessonById[nextLessonId]
    const recent=activity[0]
    return <div className="page dashboard-page">
      <div className="welcome-row"><div><div className="eyebrow">SÁBADO, 28 DE NOVEMBRO DE 2026</div><h1>Seu próximo passo começa aqui<span className="title-dot">.</span></h1><p>Estude com intenção, pratique com calma e acompanhe cada avanço.</p></div><button className="button-primary" onClick={()=>selectModule(recommendedModule,recommendedLesson.id)}><Icon name="play" size={16}/>Continuar estudando</button></div>
      <section className="stat-grid">
        <article className="stat-card stat-overall"><div className="stat-head"><span>Progresso geral</span><span className="stat-icon purple"><Icon name="chart" size={17}/></span></div><strong>{pct(completedCount,allLessons.length)}<small>%</small></strong><ProgressBar value={pct(completedCount,allLessons.length)}/><div className="stat-foot">{completedCount} de {allLessons.length} aulas concluídas</div></article>
        <article className="stat-card"><div className="stat-head"><span>Exercícios resolvidos</span><span className="stat-icon blue"><Icon name="target" size={17}/></span></div><strong>{attempts.length}</strong><div className="stat-foot">Inclui práticas e simulados</div></article>
        <article className="stat-card"><div className="stat-head"><span>Taxa de acertos</span><span className="stat-icon green"><Icon name="check" size={17}/></span></div><strong>{attempts.length?`${overallAccuracy}%`:'—'}</strong><div className="stat-foot">{attempts.length?`${attempts.filter((item)=>item.correct).length} respostas corretas`: 'Aparece depois da primeira questão'}</div></article>
        <article className="stat-card"><div className="stat-head"><span>Tempo de foco</span><span className="stat-icon amber"><Icon name="clock" size={17}/></span></div><strong>{studySessions.reduce((sum,item)=>sum+item.minutes,0)}<small> min</small></strong><div className="stat-foot">{studySessions.length} sessões registradas</div></article>
      </section>
      <section className="subject-progress-grid">
        {[{subject:'portugues' as Subject,title:'Português',desc:'Literatura e gramática',progress:portuguese,icon:'book' as IconName},{subject:'quimica' as Subject,title:'Química',desc:'Fundamentos e funções inorgânicas',progress:chemistry,icon:'flask' as IconName}].map((item)=><button className={`subject-progress-card ${item.subject}`} key={item.subject} onClick={()=>{setPreferences((old)=>({...old,subject:item.subject}));setCourseFilter(item.subject);navigate('courses')}}><span className="course-icon"><Icon name={item.icon} size={19}/></span><span className="course-heading"><b>{item.title}</b><small>{item.desc}</small></span><span className="course-percent">{item.progress.percent}%</span><ProgressBar value={item.progress.percent}/><small className="course-foot">{item.progress.done} de {item.progress.total} aulas</small><Icon name="arrow" size={17} className="course-arrow"/></button>)}
      </section>
      <div className="dashboard-columns">
        <section className="panel chart-panel"><div className="panel-header"><div><h2>Evolução nas práticas</h2><p>Acertos em cada sessão de exercícios</p></div><span className="panel-period">Últimas sessões</span></div>{recentPractice.length?<div className="chart-wrap"><div className="chart-y"><span>100%</span><span>50%</span><span>0%</span></div><div className="chart-bars">{recentPractice.map((session,index)=><div className="chart-column" key={session.id}><div className="chart-bar-track"><span className={pct(session.items.filter((item)=>item.correct).length,session.items.length)>=70?'bar-good':'bar-neutral'} style={{height:`${Math.max(5,pct(session.items.filter((item)=>item.correct).length,session.items.length))}%`}} title={`${pct(session.items.filter((item)=>item.correct).length,session.items.length)}% de acertos`}/></div><small>{index+1}</small><em>{pct(session.items.filter((item)=>item.correct).length,session.items.length)}%</em></div>)}</div></div>:<div className="empty-chart"><div className="empty-chart-icon"><Icon name="chart" size={20}/></div><b>Sua evolução vai aparecer aqui</b><span>Resolva algumas questões para comparar seus resultados entre sessões.</span><button className="button-text" onClick={()=>openPractice(recommendedModule.id)}>Fazer uma prática <Icon name="arrow" size={14}/></button></div>}</section>
        <section className="panel recommendation-panel"><div className="panel-header"><div><h2>Próximo passo</h2><p>Uma sugestão com base no seu estudo</p></div><span className="spark-icon"><Icon name="spark" size={18}/></span></div><div className="recommendation-card"><div className={`recommendation-subject ${recommendedModule.subject}`}>{recommendedModule.subject==='portugues'?'PORTUGUÊS':'QUÍMICA'}</div><h3>{recommendedLesson.title}</h3><p>{recommendedModule.title} · cerca de 10 min</p>{reviewModule&&reviewModule.accuracy<70&&reviewModule.module.id===recommendedModule.id&&<span className="review-reason">Revisão recomendada · {reviewModule.accuracy}% de acertos</span>}<button className="button-primary button-wide" onClick={()=>selectModule(recommendedModule,recommendedLesson.id)}>Abrir aula <Icon name="arrow" size={15}/></button></div></section>
      </div>
      <div className="dashboard-columns lower-columns">
        <section className="panel performance-panel"><div className="panel-header"><div><h2>Como você está indo</h2><p>Desempenho calculado a partir das suas respostas</p></div><button className="button-quiet" onClick={()=>navigate('courses')}>Ver disciplinas <Icon name="arrow" size={14}/></button></div>{attempts.length? <div className="performance-list"><div><span className="performance-badge good"><Icon name="chart" size={15}/></span><span><b>Melhor desempenho</b><small>{bestModule?.module.title??'Continue praticando para identificar'}</small></span><strong>{bestModule?`${bestModule.accuracy}%`:'—'}</strong></div><div><span className="performance-badge needs"><Icon name="target" size={15}/></span><span><b>Precisa de revisão</b><small>{reviewModule?.module.title??'Responda mais questões para comparar'}</small></span><strong>{reviewModule?`${reviewModule.accuracy}%`:'—'}</strong></div></div>:<div className="empty-inline"><Icon name="target" size={18}/><span>Seu desempenho por assunto será calculado depois das primeiras respostas.</span></div>}</section>
        <section className="panel recent-panel"><div className="panel-header"><div><h2>Atividade recente</h2><p>O que você já estudou por aqui</p></div><span className="activity-count">{activity.length}</span></div>{recent?<div className="activity-item"><span className="activity-mark"><Icon name="clock" size={15}/></span><span><b>{recent.text}</b><small>{formatDate(recent.date)}</small></span></div>:<div className="empty-inline"><Icon name="book" size={18}/><span>Sua primeira aula, resposta ou sessão de foco aparecerá aqui.</span></div>}</section>
      </div>
      <section className="focus-strip"><div className="focus-symbol"><Icon name="clock" size={20}/></div><div><b>Uma sessão de foco?</b><span>Escolha 25 ou 50 minutos e acompanhe o tempo dedicado.</span></div><select value={timerDuration} onChange={(e)=>setTimerDuration(Number(e.target.value))} aria-label="Duração da sessão de foco"><option value={25}>25 minutos</option><option value={50}>50 minutos</option></select><button className="button-secondary" onClick={beginTimer}><Icon name="play" size={14}/>Iniciar sessão</button></section>
    </div>
  }

  const renderCourses=()=>{
    const shown=allModules.filter((module)=>courseFilter==='all'||module.subject===courseFilter)
    return <div className="page"><div className="page-title-row"><div><div className="eyebrow">SUA BIBLIOTECA</div><h1>Disciplinas</h1><p>Escolha um percurso e avance aula por aula.</p></div><div className="segmented"><button className={courseFilter==='all'?'selected':''} onClick={()=>setCourseFilter('all')}>Todas</button><button className={courseFilter==='portugues'?'selected':''} onClick={()=>setCourseFilter('portugues')}>Português</button><button className={courseFilter==='quimica'?'selected':''} onClick={()=>setCourseFilter('quimica')}>Química</button></div></div>
      {(['portugues','quimica'] as Subject[]).filter((subject)=>courseFilter==='all'||courseFilter===subject).map((subject)=><section className="subject-section" key={subject}><div className="section-heading"><div className={`subject-large-icon ${subject}`}><Icon name={subject==='portugues'?'book':'flask'} size={20}/></div><div><h2>{subject==='portugues'?'Português':'Química'}</h2><p>{subject==='portugues'?'Literatura e gramática':'Fundamentos e funções inorgânicas'}</p></div><span>{allModules.filter((module)=>module.subject===subject).length} módulos</span></div><div className="module-grid">{shown.filter((module)=>module.subject===subject).map((module)=>{
        const done=module.lessonIds.filter((id)=>completed[id]).length;const moduleQs=questionsByModule[module.id]?.length??0;const accuracy=modulePerformance.find((item)=>item.module.id===module.id)
        return <article className={`module-card ${subject}`} key={module.id}><div className="module-card-top"><span className={`module-icon ${subject}`}><Icon name={subject==='portugues'?'book':'flask'} size={19}/></span><span className="difficulty-pill">{module.level}</span></div><h3>{module.title}</h3><p>{module.subtitle}</p><div className="module-meta"><span><Icon name="book" size={14}/>{module.lessonIds.length} aulas</span><span><Icon name="target" size={14}/>{moduleQs} exercícios</span></div><ProgressBar value={pct(done,module.lessonIds.length)}/><div className="module-progress-copy"><span>{done===module.lessonIds.length?'Concluído':`${done} de ${module.lessonIds.length} aulas`}</span><span>{accuracy?.attempts?`${accuracy.accuracy}% acertos`:'Sem tentativas'}</span></div><button className="button-secondary button-wide" onClick={()=>selectModule(module)}>{done===module.lessonIds.length?'Revisar módulo':'Estudar módulo'}<Icon name="arrow" size={15}/></button></article>
      })}</div></section>)}
    </div>
  }

  const renderStudy=()=>{
    const lessonIndex=lessonList.findIndex((item)=>item.id===activeLesson.id)
    const isDone=Boolean(completed[activeLesson.id])
    const hasComplement=Boolean(activeLesson.complement)||activeLesson.source.includes('Complemento didático')
    const complementNote=activeLesson.complement??'Conteúdo desenvolvido como complemento didático; não é atribuído aos slides anexados.'
    return <div className="page study-page"><div className="study-breadcrumb"><button onClick={()=>navigate('courses')}>Disciplinas</button><Icon name="chevron" size={13}/><span>{activeModule.title}</span></div><div className="study-layout"><aside className="lesson-rail"><div className="lesson-rail-title"><small>CURSO</small><b>{activeModule.title}</b><ProgressBar value={pct(activeModule.lessonIds.filter((id)=>completed[id]).length,activeModule.lessonIds.length)} small/><span>{activeModule.lessonIds.filter((id)=>completed[id]).length}/{activeModule.lessonIds.length} aulas concluídas</span></div><div className="lesson-nav-list">{lessonList.map((lesson,index)=><button key={lesson.id} className={`lesson-nav-item ${activeLesson.id===lesson.id?'selected':''}`} onClick={()=>{setActiveLessonId(lesson.id);setPracticeAnswered(null)}}><span className={`lesson-step ${completed[lesson.id]?'done':''}`}>{completed[lesson.id]?<Icon name="check" size={13}/>:String(index+1).padStart(2,'0')}</span><span>{lesson.title}</span></button>)}</div><button className="button-secondary button-wide rail-practice" onClick={()=>openPractice(activeModule.id)}>Praticar o módulo <Icon name="arrow" size={14}/></button></aside>
    <article className="lesson-content"><div className="lesson-topline"><span className={`subject-label ${activeModule.subject}`}>{activeModule.subject==='portugues'?'PORTUGUÊS':'QUÍMICA'}</span><span>·</span><span>Aula {lessonIndex+1} de {lessonList.length}</span><div className="lesson-actions"><button className={`icon-button favorite-button ${isFavorite('lesson',activeLesson.id)?'saved':''}`} title={isFavorite('lesson',activeLesson.id)?'Remover dos favoritos':'Salvar nos favoritos'} onClick={()=>toggleFavorite('lesson',activeLesson.id)}><Icon name="star" size={17}/></button><button className="icon-button" title="Imprimir aula" onClick={()=>window.print()}><Icon name="print" size={17}/></button><button className="icon-button" title={preferences.focus?'Sair do modo foco':'Ativar modo foco'} onClick={()=>setPreferences((old)=>({...old,focus:!old.focus}))}><Icon name="target" size={17}/></button></div></div><h1>{activeLesson.title}</h1><p className="lesson-intro">{activeLesson.intro}</p>
      <div className="source-row"><span className="source-label">Referência</span>{activeLesson.source.filter((item)=>item!=='Complemento didático').map((item)=><span className="source-pill" key={item}>{item}</span>)}{hasComplement&&<span className="complement-pill">Complemento didático</span>}</div>
      {hasComplement&&<div className="source-note"><Icon name="spark" size={15}/><span>{complementNote}</span></div>}
      {activeLesson.sections.map((section,index)=><section className="lesson-section" key={section.heading}><div className="lesson-section-title"><span>{String(index+1).padStart(2,'0')}</span><h2>{section.heading}</h2></div>{section.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}{section.bullets&&<ul>{section.bullets.map((bullet,i)=><li key={i}>{bullet}</li>)}</ul>}</section>)}
      <section className="worked-example"><div className="callout-label"><Icon name="spark" size={15}/>EXEMPLO RESOLVIDO</div><h2>{activeLesson.example.prompt}</h2><ol>{activeLesson.example.steps.map((step,index)=><li key={index}>{step}</li>)}</ol><div className="example-answer"><Icon name="check" size={15}/><span>{activeLesson.example.answer}</span></div></section>
      <div className="lesson-cautions"><div className="attention-box"><b><span>!</span> Atenção</b><p>{activeLesson.attention}</p></div><div className="error-box"><b>Erro comum</b><p>{activeLesson.commonError}</p></div></div>
      <section className="lesson-recap"><div className="recap-icon"><Icon name="check" size={17}/></div><div><b>Em poucas palavras</b><p>{activeLesson.recap}</p></div></section>
      <section className="notes-panel"><div className="notes-heading"><Icon name="note" size={17}/><b>Suas anotações</b><span>Salvas neste navegador</span></div><textarea aria-label="Anotações desta aula" placeholder="Registre uma dúvida, exemplo ou ideia para lembrar depois…" value={notes[activeLesson.id]??''} onChange={(event)=>setNotes((old)=>({...old,[activeLesson.id]:event.target.value}))}/></section>
      <div className="lesson-footer"><button className={`button-secondary ${isDone?'completed-button':''}`} onClick={()=>setCompleted((old)=>{const next={...old};if(next[activeLesson.id])delete next[activeLesson.id];else next[activeLesson.id]=isoNow();return next})}><Icon name={isDone?'check':'book'} size={15}/>{isDone?'Aula concluída':'Marcar aula como concluída'}</button><button className="button-primary" onClick={()=>openPractice(activeModule.id)}>Praticar agora <Icon name="arrow" size={15}/></button></div>
      <div className="lesson-pager"><button disabled={lessonIndex<=0} onClick={()=>setActiveLessonId(lessonList[Math.max(0,lessonIndex-1)].id)}>← Aula anterior</button><span>{lessonIndex+1} / {lessonList.length}</span><button disabled={lessonIndex>=lessonList.length-1} onClick={()=>setActiveLessonId(lessonList[Math.min(lessonList.length-1,lessonIndex+1)].id)}>Próxima aula →</button></div>
    </article></div></div>
  }

  const renderPractice=()=>{
    if (!practiceQuestion || practiceIndex>=moduleQuestions.length) return <div className="page"><div className="completion-state"><span className="completion-mark"><Icon name="check" size={27}/></span><div className="eyebrow">PRÁTICA CONCLUÍDA</div><h1>Você chegou ao fim do módulo.</h1><p>Foram registradas {moduleQuestions.length} respostas. Revise os comentários ou tente novamente para acompanhar sua evolução.</p><button className="button-primary" onClick={()=>openPractice(selectedModuleId)}>Refazer os exercícios <Icon name="arrow" size={15}/></button><button className="button-quiet" onClick={()=>navigate('review')}>Ver mapa e consulta</button></div></div>
    const answered=Boolean(practiceAnswered)
    const answerText=practiceQuestion.answer
    return <div className="page practice-page"><div className="practice-heading"><div><button className="back-link" onClick={()=>selectModule(activeModule,activeLesson.id)}>← Voltar à aula</button><div className="eyebrow">PRÁTICA DO MÓDULO</div><h1>{activeModule.title}</h1></div><button className={`icon-button favorite-button ${isFavorite('question',practiceQuestion.id)?'saved':''}`} title="Salvar questão" onClick={()=>toggleFavorite('question',practiceQuestion.id)}><Icon name="star"/></button></div><div className="question-progress"><div><span>Questão {practiceIndex+1} de {moduleQuestions.length}</span><span>{practiceQuestion.difficulty}</span></div><ProgressBar value={pct(practiceIndex,moduleQuestions.length)} small/></div>
      <div className="exercise-layout"><article className="question-card"><div className="question-meta"><span className="question-number">{String(practiceIndex+1).padStart(2,'0')}</span><span>{practiceQuestion.kind==='fill'?'Complete':practiceQuestion.kind==='text'?'Resposta curta':practiceQuestion.kind==='truefalse'?'Verdadeiro ou falso':'Múltipla escolha'}</span></div><h2>{practiceQuestion.stem}</h2>
        {practiceQuestion.choices?<div className="answer-options">{practiceQuestion.choices.map((choice,index)=>{const selected=practiceAnswered?.raw===choice;const correct=choice===practiceQuestion.answer;return <button key={choice} disabled={answered} className={`answer-option ${answered&&correct?'is-correct':''} ${answered&&selected&&!correct?'is-wrong':''}`} onClick={()=>recordPracticeAnswer(choice)}><span className="answer-letter">{practiceQuestion.kind==='truefalse'?(index===0?'V':'F'):String.fromCharCode(65+index)}</span><span>{choice}</span>{answered&&correct&&<Icon name="check" size={16}/>}</button>})}</div>:<div className="free-answer"><label htmlFor="practice-answer">Sua resposta</label><div><input id="practice-answer" value={practiceInput} onChange={(e)=>setPracticeInput(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter')recordPracticeAnswer(practiceInput)}} disabled={answered} placeholder={practiceQuestion.kind==='text'?'Digite sua resposta…':'Ex.: Ca(OH)2 ou +6'}/><button className="button-primary" disabled={!practiceInput.trim()||answered} onClick={()=>recordPracticeAnswer(practiceInput)}>Responder</button></div></div>}
        {!answered&&<button className="dont-know" onClick={()=>recordPracticeAnswer('Não sei / Não quero chutar')}>Não sei / Não quero chutar</button>}
        {answered&&<div className={`answer-feedback ${practiceAnswered?.correct?'feedback-correct':'feedback-wrong'}`}><div className="feedback-title"><span>{practiceAnswered?.correct?<Icon name="check" size={16}/>:<Icon name="close" size={16}/>}</span><b>{practiceAnswered?.correct?'Muito bem! Resposta correta.':practiceAnswered?.raw==='Não sei / Não quero chutar'?'Tudo bem — aprender também é reconhecer o que revisar.':'Vamos entender o raciocínio.'}</b></div>{!practiceAnswered?.correct&&<p className="correct-answer-line">Resposta correta: <b>{answerText}</b></p>}<p>{practiceQuestion.explanation}</p>{practiceQuestion.steps&&<ol>{practiceQuestion.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>}{practiceQuestion.distractors?.[practiceAnswered?.raw??'']&&<p>{practiceQuestion.distractors[practiceAnswered?.raw??'']}</p>}</div>}
        <div className="question-footer"><span><Icon name="spark" size={14}/>Responda para ver a explicação</span>{answered&&<button className="button-primary" onClick={advancePractice}>{practiceIndex+1===moduleQuestions.length?'Concluir prática':'Próxima questão'}<Icon name="arrow" size={15}/></button>}</div>
      </article><aside className="practice-aside"><div className="practice-aside-card"><div className="aside-icon"><Icon name="target"/></div><b>Raciocine antes de responder</b><p>Leia o enunciado, localize as pistas e só então escolha uma alternativa. Você pode pular sem chutar.</p></div><div className="practice-aside-card"><b>Seu histórico neste módulo</b><div className="mini-stat"><span>Questões respondidas</span><strong>{modulePerformance.find((item)=>item.module.id===activeModule.id)?.attempts??0}</strong></div><div className="mini-stat"><span>Acertos</span><strong>{modulePerformance.find((item)=>item.module.id===activeModule.id)?.accuracy??0}%</strong></div><button className="button-text" onClick={()=>navigate('review')}>Abrir material de revisão <Icon name="arrow" size={14}/></button></div></aside></div>
    </div>
  }

  const renderSimulations=()=>{
    const state=simulationState
    if (state?.finalized&&state.result) {
      const result=state.result
      const wrong=state.items.filter((item)=>!isQuestionCorrect(item,state.answers[item.id]??''))
      const weakest=Object.entries(result.moduleScores).map(([id,value])=>({module:moduleById[id],accuracy:pct(value.correct,value.total)})).sort((a,b)=>a.accuracy-b.accuracy)[0]
      return <div className="page result-page"><div className="result-heading"><div><div className="eyebrow">RESULTADO DO SIMULADO</div><h1>{result.title}</h1><p>Feito em {formatDate(result.at)}</p></div><button className="button-secondary" onClick={()=>setSimulationState(null)}>Novo simulado</button></div><div className="result-summary"><div className="result-score"><span>Acertos</span><strong>{result.correct}<small>/{result.total}</small></strong><b>{pct(result.correct,result.total)}%</b></div><div><span>Questões erradas ou sem resposta</span><strong>{result.total-result.correct}</strong></div><div><span>Tempo utilizado</span><strong>{Math.floor(result.elapsedSeconds/60)} min {result.elapsedSeconds%60} s</strong></div><div><span>Assuntos avaliados</span><strong>{Object.keys(result.moduleScores).length}</strong></div></div>
        <section className="panel result-breakdown"><div className="panel-header"><div><h2>Desempenho por assunto</h2><p>Use os resultados para escolher a próxima revisão.</p></div></div>{Object.entries(result.moduleScores).map(([id,value])=><div className="result-module" key={id}><div><b>{moduleById[id].title}</b><span>{value.correct}/{value.total} corretas</span></div><strong>{pct(value.correct,value.total)}%</strong><ProgressBar value={pct(value.correct,value.total)} small/></div>)}{weakest&&<button className="button-text" onClick={()=>selectModule(weakest.module)}><Icon name="spark" size={15}/>Revisar {weakest.module.title} ({weakest.accuracy}%) <Icon name="arrow" size={14}/></button>}</section>
        <section className="panel answer-key"><div className="panel-header"><div><h2>Gabarito comentado</h2><p>{wrong.length?`${wrong.length} questão(ões) para rever.`:'Você acertou todas as questões deste simulado.'}</p></div></div>{state.items.map((item,index)=>{const answer=state.answers[item.id]??'';const correct=isQuestionCorrect(item,answer);return <details className={`answer-key-item ${correct?'key-correct':'key-wrong'}`} key={item.id}><summary><span className="key-index">{String(index+1).padStart(2,'0')}</span><span>{item.stem}</span><b>{correct?'Acerto':answer?'Rever':'Sem resposta'}</b></summary><div className="key-body"><p>Sua resposta: <b>{answer||'Não respondida'}</b></p>{!correct&&<p>Resposta correta: <b>{item.answer}</b></p>}<p>{item.explanation}</p>{item.steps&&<ol>{item.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>}</div></details>})}</section>
      </div>
    }
    if (state&&!state.finalized) {
      const question=state.items[state.index]
      const response=state.answers[question.id]??''
      const revealed=state.revealed.includes(question.id)
      const currentCorrect=isQuestionCorrect(question,response)
      return <div className="page simulation-live">
        <div className="simulation-live-head"><div><div className="eyebrow">{state.title.toLocaleUpperCase('pt-BR')}</div><h1>Questão {state.index+1}<span> de {state.items.length}</span></h1></div><div className="live-tools">{state.remainingSeconds!==null&&<div className={`exam-clock ${state.remainingSeconds<60?'urgent':''}`}><Icon name="clock" size={16}/>{formatClock(state.remainingSeconds)}</div>}<button className="button-quiet" onClick={()=>{if(window.confirm('Finalizar o simulado agora? Questões em branco contarão como incorretas.'))finishSimulation()}}>Finalizar simulado</button></div></div>
        <div className="simulation-layout"><article className="question-card simulation-question"><div className="question-meta"><span className="question-number">{String(state.index+1).padStart(2,'0')}</span><span>{moduleById[question.moduleId].title}</span><span className="difficulty-pill">{question.difficulty}</span></div><h2>{question.stem}</h2>
          {question.choices?<div className="answer-options">{question.choices.map((choice,index)=><button key={choice} disabled={revealed} className={`answer-option ${response===choice?'exam-selected':''} ${revealed&&choice===question.answer?'is-correct':''} ${revealed&&response===choice&&!currentCorrect?'is-wrong':''}`} onClick={()=>updateSimAnswer(choice)}><span className="answer-letter">{question.kind==='truefalse'?(index===0?'V':'F'):String.fromCharCode(65+index)}</span><span>{choice}</span>{revealed&&choice===question.answer&&<Icon name="check" size={16}/>}</button>)}</div>:<div className="free-answer"><label htmlFor="sim-answer">Sua resposta</label><div><input id="sim-answer" value={response} disabled={revealed} onChange={(e)=>updateSimAnswer(e.target.value)} placeholder="Digite sua resposta…"/></div></div>}
          {state.correction==='final'&&!revealed&&<button className="dont-know" onClick={()=>updateSimAnswer('')}>Não sei / Não quero chutar</button>}
          {state.correction==='immediate'&&!revealed&&<div className="immediate-controls"><button className="button-secondary" onClick={skipSimAnswer}>Não sei / Não quero chutar</button><button className="button-primary" disabled={!response.trim()} onClick={revealSimAnswer}>Conferir resposta <Icon name="check" size={15}/></button></div>}
          {revealed&&<div className={`answer-feedback ${currentCorrect?'feedback-correct':'feedback-wrong'}`}><div className="feedback-title"><span>{currentCorrect?<Icon name="check" size={16}/>:<Icon name="close" size={16}/>}</span><b>{currentCorrect?'Resposta correta.':'Resposta para revisar.'}</b></div>{!currentCorrect&&<p className="correct-answer-line">Resposta correta: <b>{question.answer}</b></p>}<p>{question.explanation}</p>{question.steps&&<ol>{question.steps.map((step,index)=><li key={index}>{step}</li>)}</ol>}</div>}
          <div className="simulation-controls"><button className="button-secondary" disabled={state.index===0} onClick={()=>setSimulationState((old)=>old?{...old,index:Math.max(0,old.index-1)}:old)}>← Anterior</button><span>{response?'Resposta registrada':'Ainda não respondida'}</span><button className="button-primary" onClick={()=>state.index===state.items.length-1?finishSimulation():setSimulationState((old)=>old?{...old,index:Math.min(old.items.length-1,old.index+1)}:old)}>{state.index===state.items.length-1?'Entregar simulado':'Próxima'}<Icon name="arrow" size={15}/></button></div>
        </article><aside className="question-map panel"><div><b>Questões</b><small>{Object.keys(state.answers).filter((id)=>state.answers[id]).length} de {state.items.length} respondidas</small></div><div className="question-number-grid">{state.items.map((item,index)=><button key={item.id} className={`${index===state.index?'current':''} ${state.answers[item.id]?'answered':''} ${state.revealed.includes(item.id)?'revealed':''}`} onClick={()=>setSimulationState((old)=>old?{...old,index}:old)} aria-label={`Ir para questão ${index+1}`}>{index+1}</button>)}</div><div className="map-legend"><span><i className="legend-current"/>Atual</span><span><i className="legend-answered"/>Respondida</span><span><i/>Em branco</span></div><div className="map-note">{state.correction==='final'?'As respostas ficam ocultas até você entregar o simulado.':'Confira cada resposta antes de avançar.'}</div></aside></div>
      </div>
    }
    const pool=questions.filter((question)=>{
      if (simModuleFilter&&question.moduleId!==simModuleFilter) return false
      if (simSubject==='Português'&&moduleById[question.moduleId].subject!=='portugues')return false
      if (simSubject==='Química'&&moduleById[question.moduleId].subject!=='quimica')return false
      if (simDifficulty!=='Todas'&&question.difficulty!==simDifficulty)return false
      return true
    })
    return <div className="page simulations-page"><div className="page-title-row"><div><div className="eyebrow">PRATIQUE E AVALIE</div><h1>Simulados</h1><p>Monte uma prova curta ou faça uma revisão geral, com correção comentada no final.</p></div></div><div className="sim-presets"><button className="sim-preset portuguese" onClick={()=>startSimulation('Português · Simulado 1','Português',15)}><span><Icon name="book"/></span><b>Português · Simulado 1</b><small>15 questões variadas</small><Icon name="arrow" size={15}/></button><button className="sim-preset portuguese" onClick={()=>startSimulation('Português · Simulado 2','Português',15)}><span><Icon name="book"/></span><b>Português · Simulado 2</b><small>Questões sorteadas do banco</small><Icon name="arrow" size={15}/></button><button className="sim-preset chemistry" onClick={()=>startSimulation('Química · Simulado 1','Química',15)}><span><Icon name="flask"/></span><b>Química · Simulado 1</b><small>15 questões variadas</small><Icon name="arrow" size={15}/></button><button className="sim-preset chemistry" onClick={()=>startSimulation('Química · Simulado 2','Química',15)}><span><Icon name="flask"/></span><b>Química · Simulado 2</b><small>Questões sorteadas do banco</small><Icon name="arrow" size={15}/></button><button className="sim-preset mixed" onClick={()=>startSimulation('Revisão geral · Português + Química','Misto',15)}><span><Icon name="layers"/></span><b>Revisão geral</b><small>Português e Química</small><Icon name="arrow" size={15}/></button></div>
      <section className="panel sim-config"><div className="sim-config-heading"><div><h2>Personalize seu simulado</h2><p>Questões não se repetem dentro da mesma prova.</p></div><span className="available-count">{pool.length} questões disponíveis</span></div><div className="sim-config-grid"><label>Disciplina<select value={simSubject} onChange={(e)=>{setSimSubject(e.target.value as SimSubject);setSimModuleFilter('')}}><option>Português</option><option>Química</option><option>Misto</option></select></label><label>Módulo<select value={simModuleFilter} onChange={(e)=>setSimModuleFilter(e.target.value)}><option value="">Todos os módulos</option>{allModules.filter((module)=>simSubject==='Misto'||(simSubject==='Português'?module.subject==='portugues':module.subject==='quimica')).map((module)=><option value={module.id} key={module.id}>{module.title}</option>)}</select></label><label>Dificuldade<select value={simDifficulty} onChange={(e)=>setSimDifficulty(e.target.value as DifficultyFilter)}><option>Todas</option><option>Fácil</option><option>Médio</option><option>Difícil</option></select></label><label>Quantidade<select value={simCount} onChange={(e)=>setSimCount(Number(e.target.value))}>{[10,15,20,30,40].map((value)=><option key={value}>{value}</option>)}</select></label><label>Modo de correção<select value={simCorrection} onChange={(e)=>setSimCorrection(e.target.value as 'final'|'immediate')}><option value="final">No final do simulado</option><option value="immediate">Após cada questão</option></select></label></div><div className="sim-config-bottom"><label className="toggle-label"><input type="checkbox" checked={simTimed} onChange={(e)=>setSimTimed(e.target.checked)}/><span className="toggle-ui"/><span><b>Ativar tempo</b><small>90 segundos por questão</small></span></label><button className="button-primary" onClick={()=>startSimulation()}>Começar simulado <Icon name="arrow" size={15}/></button></div></section>
      {simulations.length>0&&<section className="panel simulation-history"><div className="panel-header"><div><h2>Seu histórico</h2><p>Resultados salvos neste navegador</p></div><span className="activity-count">{simulations.length}</span></div>{simulations.slice(0,6).map((item)=><div className="history-row" key={item.id}><span className="history-icon"><Icon name="trophy" size={16}/></span><div><b>{item.title}</b><small>{formatDate(item.at)} · {Math.floor(item.elapsedSeconds/60)} min</small></div><strong>{item.correct}/{item.total}<small> · {pct(item.correct,item.total)}%</small></strong></div>)}</section>}
    </div>
  }

  const renderFlashcards=()=>{
    const mastered=currentFlashcards.filter((card)=>((cardProgress[card.id]?.level??0)>=3)).length
    const due=currentFlashcards.filter((card)=>!cardProgress[card.id]||new Date(cardProgress[card.id].dueAt).getTime()<=Date.now()).length
    return <div className="page flashcards-page"><div className="page-title-row"><div><div className="eyebrow">MEMORIZAÇÃO ATIVA</div><h1>Flashcards</h1><p>Recupere a resposta de memória e revise primeiro o que ainda não está firme.</p></div><button className="button-secondary" onClick={setFlashcardsShuffle}><Icon name="shuffle" size={15}/>Embaralhar</button></div><div className="flash-filters"><div className="segmented"><button className={flashSubject==='portugues'?'selected':''} onClick={()=>{setFlashSubject('portugues');setFlashModuleFilter('all');setFlashIndex(0);setFlashBack(false)}}>Português <span>{flashcards.filter((card)=>moduleById[card.moduleId].subject==='portugues').length}</span></button><button className={flashSubject==='quimica'?'selected':''} onClick={()=>{setFlashSubject('quimica');setFlashModuleFilter('all');setFlashIndex(0);setFlashBack(false)}}>Química <span>{flashcards.filter((card)=>moduleById[card.moduleId].subject==='quimica').length}</span></button></div><select value={flashModuleFilter} onChange={(e)=>{setFlashModuleFilter(e.target.value);setFlashIndex(0);setFlashBack(false)}} aria-label="Filtrar flashcards por módulo"><option value="all">Todos os assuntos</option>{allModules.filter((module)=>module.subject===flashSubject).map((module)=><option value={module.id} key={module.id}>{module.title}</option>)}</select></div>
      <div className="flash-layout"><div className="flash-main">{currentCard?<><div className="flash-count"><span>Cartão {flashIndex+1} de {currentFlashcards.length}</span><button className={`icon-button favorite-button ${isFavorite('card',currentCard.id)?'saved':''}`} onClick={()=>toggleFavorite('card',currentCard.id)} title="Salvar flashcard"><Icon name="star"/></button></div><button className={`flash-card ${flashBack?'turned':''}`} onClick={()=>setFlashBack((value)=>!value)} aria-label={flashBack?'Voltar à pergunta':'Virar cartão'}><span className="flash-subject-label">{moduleById[currentCard.moduleId].title}</span><span className="flash-card-label">{flashBack?'RESPOSTA':'PERGUNTA'}</span><strong>{flashBack?currentCard.back:currentCard.front}</strong><small>{flashBack?'Toque para voltar à pergunta':'Toque para revelar a resposta'}</small></button><div className="flash-controls"><button className="button-secondary" onClick={()=>{setFlashIndex((index)=>(index-1+currentFlashcards.length)%currentFlashcards.length);setFlashBack(false)}}><span>←</span>Anterior</button><button className="button-quiet" onClick={()=>setFlashBack((value)=>!value)}><Icon name="reset" size={15}/>{flashBack?'Ver pergunta':'Virar cartão'}</button><button className="button-secondary" onClick={()=>{setFlashIndex((index)=>(index+1)%currentFlashcards.length);setFlashBack(false)}}>Próximo<Icon name="arrow" size={14}/></button></div>{flashBack&&<div className="mastery-actions"><button onClick={()=>markCard(currentCard,false)} className="needs-review"><Icon name="reset" size={15}/>Preciso revisar</button><button onClick={()=>markCard(currentCard,true)} className="mastered"><Icon name="check" size={15}/>Já sei</button></div>}</>:<div className="empty-inline">Nenhum cartão neste filtro.</div>}</div><aside className="flash-aside panel"><span className="aside-icon"><Icon name="spark"/></span><h3>Repetição espaçada</h3><p>Ao marcar que já sabe, o cartão volta mais tarde. Os cartões que ainda confundem aparecem antes.</p><div className="flash-stat"><span>Para revisar agora</span><b>{due}</b></div><div className="flash-stat"><span>Dominados</span><b>{mastered}</b></div><ProgressBar value={pct(mastered,currentFlashcards.length)}/><small>Domínio é atualizado pelas suas escolhas.</small></aside></div>
    </div>
  }

  function setFlashcardsShuffle(){
    setFlashIndex(0);setFlashBack(false);setFlashShuffleSeed((seed)=>seed+1)
    setToast('Cartões embaralhados; revisões pendentes continuam primeiro.')
  }

  const renderReview=()=>{
    const module=moduleById[reviewModuleId]??allModules[0]
    return <div className="page review-page"><div className="page-title-row"><div><div className="eyebrow">CONSULTA E REVISÃO</div><h1>Mapas e tabelas</h1><p>Diagramas nítidos e quadros rápidos para consultar durante o estudo.</p></div><button className="button-secondary" onClick={()=>window.print()}><Icon name="print" size={15}/>Imprimir resumo</button></div><div className="review-filter"><label>Assunto<select value={reviewModuleId} onChange={(e)=>setReviewModuleId(e.target.value)}>{allModules.map((item)=><option key={item.id} value={item.id}>{item.subject==='portugues'?'Português':'Química'} · {item.title}</option>)}</select></label><button className="button-quiet" onClick={()=>selectModule(module)}>Abrir aulas <Icon name="arrow" size={14}/></button></div><section className={`mindmap panel ${module.subject}`}><div className="mindmap-heading"><span className={`subject-large-icon ${module.subject}`}><Icon name={module.subject==='portugues'?'book':'flask'}/></span><div><small>MAPA DO MÓDULO</small><h2>{module.map.root}</h2></div></div><div className="map-root"><span>{module.map.root}</span></div><div className="map-branches">{module.map.branches.map((branch,index)=><article key={branch.title} className="map-branch"><div className="branch-line"><span>{String(index+1).padStart(2,'0')}</span><b>{branch.title}</b></div><ul>{branch.items.map((item)=> <li key={item}>{item}</li>)}</ul></article>)}</div></section>{module.quickReview&&<section className="panel quick-review-panel"><div className="panel-header"><div><h2>Revisão expressa</h2><p>Pontos-chave e pegadinhas de {module.title}</p></div><span className="spark-icon"><Icon name="spark" size={17}/></span></div><div className="quick-review-grid">{module.quickReview.map((item,index)=><div className="quick-review-item" key={item}><span>{String(index+1).padStart(2,'0')}</span><p>{item}</p></div>)}</div></section>}<section className="panel reference-table-panel"><div className="panel-header"><div><h2>{module.reference.title}</h2><p>Quadro de consulta · {module.title}</p></div><span className="reference-tag">{module.reference.rows.length} referências</span></div>{module.note&&<div className="source-note"><Icon name="spark" size={15}/><span>{module.note}</span></div>}<div className="table-wrap"><table><thead><tr>{module.reference.headers.map((header)=><th key={header}>{header}</th>)}</tr></thead><tbody>{module.reference.rows.map((row,index)=><tr key={index}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div></section></div>
  }

  const renderFavorites=()=>{
    return <div className="page"><div className="page-title-row"><div><div className="eyebrow">SUA COLEÇÃO</div><h1>Favoritos</h1><p>Aulas, questões e cartões guardados durante o estudo.</p></div><span className="reference-tag">{favorites.length} itens</span></div>{favorites.length?<div className="saved-list">{favorites.map((value)=>{const [kind,id]=value.split(':');const lesson=kind==='lesson'?lessonById[id]:undefined;const question=kind==='question'?questionById[id]:undefined;const card=kind==='card'?cardById[id]:undefined;const title=lesson?.title??question?.stem??card?.front??'Conteúdo';const moduleId=lesson?allModules.find((item)=>item.lessonIds.includes(lesson.id))?.id:question?.moduleId??card?.moduleId;return <button className="saved-item" key={value} onClick={()=>openFavorite(value)}><span className={`saved-icon ${moduleId&&moduleById[moduleId].subject}`}><Icon name={kind==='lesson'?'book':kind==='question'?'target':'cards'} size={17}/></span><span><b>{title}</b><small>{kind==='lesson'?'Aula':kind==='question'?'Questão':'Flashcard'} · {moduleId?moduleById[moduleId].title:''}</small></span><Icon name="arrow" size={15}/></button>})}</div>:<div className="empty-state-card"><span><Icon name="star" size={22}/></span><h2>Seu espaço de favoritos está vazio</h2><p>Salve aulas, questões ou flashcards para encontrar tudo rapidamente depois.</p><button className="button-secondary" onClick={()=>navigate('courses')}>Explorar aulas <Icon name="arrow" size={14}/></button></div>}</div>
  }

  const renderNotes=()=>{
    const saved=Object.entries(notes).filter(([,text])=>text.trim()).sort(([a],[b])=>a.localeCompare(b))
    return <div className="page"><div className="page-title-row"><div><div className="eyebrow">SEU CADERNO LOCAL</div><h1>Anotações</h1><p>Notas vinculadas às aulas, salvas neste navegador.</p></div><span className="reference-tag">{saved.length} aulas com notas</span></div>{saved.length?<div className="notes-list">{saved.map(([id,text])=>{const lesson=lessonById[id];const module=allModules.find((item)=>item.lessonIds.includes(id));return <button key={id} className="note-list-item" onClick={()=>selectModule(module!,id)}><span className="note-list-icon"><Icon name="note" size={17}/></span><span><b>{lesson?.title}</b><small>{module?.title}</small><p>{text.length>180?text.slice(0,180)+'…':text}</p></span><Icon name="arrow" size={15}/></button>})}</div>:<div className="empty-state-card"><span><Icon name="note" size={22}/></span><h2>Seu caderno ainda está em branco</h2><p>Abra uma aula e registre exemplos, dúvidas ou lembretes na área “Suas anotações”.</p><button className="button-secondary" onClick={()=>navigate('courses')}>Escolher uma aula <Icon name="arrow" size={14}/></button></div>}</div>
  }

  return <div className={`app-shell ${preferences.focus?'focus-mode':''}`}>
    <aside className={`sidebar ${mobileMenu?'sidebar-open':''}`}>{renderSidebar()}</aside>
    {mobileMenu&&<button className="mobile-scrim" aria-label="Fechar menu" onClick={()=>setMobileMenu(false)}/>}
    <main className="app-main">{renderHeader()}{screen==='dashboard'&&renderDashboard()}{screen==='courses'&&renderCourses()}{screen==='study'&&renderStudy()}{screen==='practice'&&renderPractice()}{screen==='simulations'&&renderSimulations()}{screen==='flashcards'&&renderFlashcards()}{screen==='review'&&renderReview()}{screen==='favorites'&&renderFavorites()}{screen==='notes'&&renderNotes()}</main>
    {toast&&<div className="toast"><Icon name="check" size={16}/>{toast}</div>}
  </div>
}

export default App
