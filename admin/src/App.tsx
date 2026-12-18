import {useEffect,useState,type FormEvent} from 'react';
import {api,ApiError,errorText,money,type Brand,type Category,type Watch,type Entity,type Row} from './api';

const sections:Record<Entity,{title:string;singular:string;hint:string;icon:string}>={watches:{title:'Часы',singular:'часы',hint:'Управляйте моделями, ценами и наличием.',icon:'◷'},brands:{title:'Бренды',singular:'бренд',hint:'Редактируйте информацию о производителях.',icon:'◇'},categories:{title:'Категории',singular:'категорию',hint:'Организуйте модели по коллекциям.',icon:'▤'}};
const images=[['graphite','Графит'],['ocean','Океан'],['champagne','Шампань'],['forest','Лес'],['rally','Ралли'],['blanc','Белый']];
const movements=['Кварцевый','Механический','Автоматический'];
const entityFromHash=():Entity=>{const h=window.location.hash.slice(1);return h==='brands'||h==='categories'?h:'watches';};

type Data={watches:Watch[];brands:Brand[];categories:Category[]};
type LoadState={status:'loading'}|{status:'error';message:string}|{status:'ready';data:Data};
function Login({onLogin}:{onLogin:(token:string)=>void}){
  const [token,setToken]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{await api('/editor',{token:token.trim()});onLogin(token.trim());}catch(e){setError(errorText(e));}finally{setBusy(false);}}
  return <main className="login"><div className="login-card"><div className="logo">23<span>:</span>59</div><span className="eyebrow">WATCH STUDIO / BACK OFFICE</span><h1>Вход редактора</h1><p>Введите ключ доступа, настроенный на сервере.</p><form onSubmit={submit}><label>Ключ редактора<input autoFocus type="password" required value={token} onChange={e=>setToken(e.target.value)}/></label>{error&&<p className="alert" role="alert">{error}</p>}<button disabled={busy} className="primary">{busy?'Проверяем…':'Войти →'}</button></form></div></main>;
}

// Одна форма используется для создания и редактирования каждой сущности.
type Values={name:string;description:string;country:string;price:string;stock:string;movement:string;diameter:string;image:string;brandId:string;categoryId:string};
function initial(row:Row|null):Values{
  const w=row&&'price' in row?row:null;
  return {name:row?.name||'',description:row?.description||'',country:row&&'country' in row?row.country:'',price:w?String(w.price):'',stock:w?String(w.stock):'0',movement:w?.movement||movements[0],diameter:w?String(w.diameter):'40',image:w?.image||'graphite',brandId:w?String(w.brandId):'',categoryId:w?String(w.categoryId):''};
}
function Editor({entity,row,data,token,onClose,onSaved}:{entity:Entity;row:Row|null;data:Data;token:string;onClose:()=>void;onSaved:(message:string)=>void}){
  const [values,setValues]=useState(()=>initial(row));const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [issues,setIssues]=useState<Record<string,string>>({});
  const set=(field:keyof Values,value:string)=>{setValues(v=>({...v,[field]:value}));setIssues(i=>({...i,[field]:''}));};
  const field=(key:keyof Values,label:string,type='text',extra:{min?:number;max?:number;maxLength?:number}={})=><label>{label}<input required type={type} value={values[key]} onChange={e=>set(key,e.target.value)} {...extra} aria-invalid={Boolean(issues[key])}/>{issues[key]&&<small className="field-error">{issues[key]}</small>}</label>;
  const select=(key:keyof Values,label:string,options:(string|[string,string])[],placeholder?:string)=><label>{label}<select required value={values[key]} onChange={e=>set(key,e.target.value)} aria-invalid={Boolean(issues[key])}>{placeholder&&<option value="">{placeholder}</option>}{options.map(o=>typeof o==='string'?<option key={o}>{o}</option>:<option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>{issues[key]&&<small className="field-error">{issues[key]}</small>}</label>;
  async function submit(e:FormEvent){
    e.preventDefault();setBusy(true);setError('');setIssues({});
    const base={name:values.name,description:values.description};
    const body=entity==='watches'?{...base,price:Number(values.price),stock:Number(values.stock),movement:values.movement,diameter:Number(values.diameter),image:values.image,brandId:Number(values.brandId),categoryId:Number(values.categoryId)}:entity==='brands'?{...base,country:values.country}:base;
    try{await api(`/${entity}${row?`/${row.id}`:''}`,{method:row?'PATCH':'POST',body,token});onSaved(row?'Изменения сохранены':'Запись создана');}catch(e){setError(errorText(e));if(e instanceof ApiError)setIssues(Object.fromEntries(e.issues.map(i=>[i.field,i.message])));}finally{setBusy(false);}
  }
  const blocked=entity==='watches'&&(!data.brands.length||!data.categories.length);
  return <section className="editor" aria-labelledby="editor-title"><div className="editor-head"><div><span className="eyebrow">{row?`ЗАПИСЬ #${row.id}`:'НОВАЯ ЗАПИСЬ'}</span><h2 id="editor-title">{row?'Редактирование':`Добавить ${sections[entity].singular}`}</h2></div><button className="ghost" onClick={onClose} disabled={busy}>Закрыть ×</button></div><form onSubmit={submit}><fieldset disabled={busy}>
    {blocked&&<div className="alert">Сначала создайте хотя бы один бренд и одну категорию.</div>}
    {field('name','Название','text',{maxLength:entity==='watches'?100:80})}
    {entity==='brands'&&field('country','Страна','text',{maxLength:80})}
    <label>Описание<textarea required rows={4} maxLength={2000} value={values.description} onChange={e=>set('description',e.target.value)} aria-invalid={Boolean(issues.description)}/>{issues.description&&<small className="field-error">{issues.description}</small>}</label>
    {entity==='watches'&&<div className="form-grid">{field('price','Цена, ₽','number',{min:1,max:100000000})}{field('stock','Количество, шт.','number',{min:0,max:100000})}{select('movement','Механизм',movements)}{field('diameter','Диаметр, мм','number',{min:20,max:60})}{select('brandId','Бренд',data.brands.map(b=>[String(b.id),b.name]),'Выберите бренд')}{select('categoryId','Категория',data.categories.map(c=>[String(c.id),c.name]),'Выберите категорию')}{select('image','Иллюстрация',images.map(i=>[i[0],i[1]]))}</div>}
    {error&&<div className="alert" role="alert">{error}{issues['']&&` — ${issues['']}`}</div>}
    <div className="form-actions"><button className="primary" disabled={busy||blocked} type="submit">{busy?'Сохраняем…':'Сохранить'}</button><button type="button" className="ghost" disabled={busy} onClick={onClose}>Отмена</button></div>
  </fieldset></form></section>;
}

function Dashboard({token,onLogout}:{token:string;onLogout:()=>void}){
  const [entity,setEntity]=useState<Entity>(entityFromHash);const [query,setQuery]=useState('');const [load,setLoad]=useState<LoadState>({status:'loading'});const [revision,setRevision]=useState(0);const [editor,setEditor]=useState<{row:Row|null}|null>(null);const [notice,setNotice]=useState('');
  // Чтение API — эффект. Сохранение формы — обработчик submit, не эффект.
  useEffect(()=>{const controller=new AbortController();setLoad({status:'loading'});const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]);Promise.all([api<Watch[]>('/watches',{signal}),api<Brand[]>('/brands',{signal}),api<Category[]>('/categories',{signal})]).then(([watches,brands,categories])=>{if(!controller.signal.aborted)setLoad({status:'ready',data:{watches,brands,categories}});}).catch(e=>{if(!controller.signal.aborted)setLoad({status:'error',message:errorText(e)});});return()=>controller.abort();},[revision]);
  useEffect(()=>{const change=()=>{setEntity(entityFromHash());setEditor(null);setQuery('');setNotice('');};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
  function go(next:Entity){setEntity(next);setEditor(null);setQuery('');setNotice('');window.location.hash=next;}
  const data = load.status === 'ready' ? load.data : null;

const allRows: Row[] = data ? data[entity] : [];

const rows: Row[] = allRows.filter((r) =>
  `${r.name} ${'price' in r ? r.brand.name : ''}`
    .toLowerCase()
    .includes(query.toLowerCase())
);
  return <div className="shell"><aside className="sidebar"><div className="logo">23<span>:</span>59<small>BACK OFFICE</small></div><div className="menu-label">УПРАВЛЕНИЕ КАТАЛОГОМ</div><nav aria-label="Разделы">{(Object.keys(sections) as Entity[]).map(k=><button key={k} className={entity===k?'active':''} aria-current={entity===k?'page':undefined} onClick={()=>go(k)}><span>{sections[k].icon}</span>{sections[k].title}{data&&<small>{data[k].length}</small>}</button>)}</nav><div className="side-bottom"><a href="http://localhost:3000" target="_blank" rel="noreferrer">Публичный сайт ↗</a><button onClick={onLogout}>Выйти</button></div></aside><main className="workspace"><header className="top"><span>Каталог / {sections[entity].title}</span><div className="editor-status"><span className="dot"/> Редактор</div></header><div className="content"><div className="heading"><div><span className="eyebrow">УПРАВЛЕНИЕ / 0{Object.keys(sections).indexOf(entity)+1}</span><h1>{sections[entity].title}</h1><p>{sections[entity].hint}</p></div><button className="primary" disabled={!data} onClick={()=>{setEditor({row:null});setNotice('');}}>+ Добавить {sections[entity].singular}</button></div>
  {data&&<div className="stats">{(Object.keys(sections) as Entity[]).map(k=><button key={k} onClick={()=>go(k)}><span>{sections[k].title}</span><strong>{data[k].length}</strong></button>)}</div>}
  {notice&&<p className="notice" role="status">✓ {notice}. Публичный сайт покажет изменения при новом запросе.</p>}
  {editor&&data&&<Editor key={`${entity}-${editor.row?.id??'new'}`} entity={entity} row={editor.row} data={data} token={token} onClose={()=>setEditor(null)} onSaved={message=>{setEditor(null);setNotice(message);setRevision(n=>n+1);}}/>}
  <section className="panel"><div className="toolbar"><label className="search">Поиск по названию<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Введите название…"/></label><button className="ghost" onClick={()=>{setEditor(null);setRevision(n=>n+1);}}>↻ Обновить</button></div>
  {load.status==='loading'&&<p className="state" role="status">Загрузка записей…</p>}
  {load.status==='error'&&<div className="state" role="alert"><h3>Ошибка загрузки</h3><p>{load.message}</p><button className="primary" onClick={()=>setRevision(n=>n+1)}>Повторить</button></div>}
  {data&&(rows.length?<div className="table-wrap"><table><thead><tr><th>ID</th><th>Название</th>{entity==='watches'?<><th>Бренд / категория</th><th>Цена</th><th>Наличие</th></>:entity==='brands'?<th>Страна</th>:null}<th>Действие</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td className="muted">#{r.id}</td><td><strong>{r.name}</strong></td>{'price' in r?<><td>{r.brand.name}<small className="muted block">{r.category.name}</small></td><td>{money(r.price)}</td><td><span className={r.stock?'badge':'badge out'}>{r.stock?`${r.stock} шт.`:'Нет'}</span></td></>:'country' in r?<td>{r.country}</td>:null}<td><button className="edit" onClick={()=>{setEditor({row:r});setNotice('');window.scrollTo({top:0,behavior:'smooth'});}}>Изменить →</button></td></tr>)}</tbody></table></div>:<div className="state"><h3>Записей нет</h3><p>{query?'Измените поисковый запрос.':'Создайте первую запись.'}</p>{!query&&<button className="primary" onClick={()=>setEditor({row:null})}>Добавить</button>}</div>)}
  <div className="table-footer">{data?`Показано: ${rows.length} из ${data[entity].length}`:'—'} <span>REST API / PostgreSQL</span></div></section></div></main></div>;
}
export default function App(){const [token,setToken]=useState(()=>sessionStorage.getItem('editor-token')||'');return token?<Dashboard token={token} onLogout={()=>{sessionStorage.removeItem('editor-token');setToken('');}}/>:<Login onLogin={value=>{sessionStorage.setItem('editor-token',value);setToken(value);}}/>;}
