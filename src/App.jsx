import React, { useState, useEffect } from 'react'

const STORAGE_KEY = 'react_notes_v1';

function uid(){ return 'id_' + Date.now() + '_' + Math.floor(Math.random()*1000); }

export default function App(){
  const [notes, setNotes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(()=> {
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      setNotes(raw ? JSON.parse(raw) : []);
    }catch(e){
      setNotes([]);
    }
  }, []);

  useEffect(()=> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  function createNote(){
    const n = { id: uid(), title:'', content:'', tags:[], createdAt:Date.now(), updatedAt:Date.now() };
    setNotes(prev => [ ...prev, n ]);
    setActiveId(n.id);
  }

  function deleteNote(id){
    if(!confirm('Delete this note?')) return;
    setNotes(prev => prev.filter(n=>n.id!==id));
    setActiveId(null);
  }

  function updateActive(changes){
    setNotes(prev => prev.map(n => n.id === activeId ? { ...n, ...changes, updatedAt: Date.now() } : n));
  }

  const active = notes.find(n=>n.id===activeId);
  const filtered = notes.filter(n=>{
    const q = query.trim().toLowerCase();
    return !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || (n.tags||[]).join(' ').toLowerCase().includes(q);
  }).sort((a,b)=>b.updatedAt - a.updatedAt);

  return (
    <div className="container">
      <h1>Notes (React)</h1>
      <div className="controls">
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes..." />
        <button onClick={createNote}>New Note</button>
      </div>
      <div className="flex">
        <div className="sidebar">
          <ul>
            {filtered.map(n=>(
              <li key={n.id} className={n.id===activeId ? 'active' : ''} onClick={()=>setActiveId(n.id)}>
                <strong>{n.title || (n.content.slice(0,40) + (n.content.length>40?'…':'')) || 'Untitled'}</strong>
                <div className="meta small">{n.tags && n.tags.join(', ')}</div>
              </li>
            ))}
            {filtered.length===0 && <li className="empty">No notes</li>}
          </ul>
        </div>
        <div className="editor">
          {active ? (
            <>
              <input value={active.title} onChange={e=>updateActive({ title: e.target.value })} placeholder="Note title" />
              <textarea value={active.content} onChange={e=>updateActive({ content: e.target.value })} />
              <input value={(active.tags||[]).join(', ')} onChange={e=>updateActive({ tags: e.target.value.split(',').map(t=>t.trim()).filter(Boolean) })} placeholder="tags (comma separated)" />
              <div className="actions">
                <button onClick={()=>updateActive({})}>Saved</button>
                <button className="danger" onClick={()=>deleteNote(active.id)}>Delete</button>
              </div>
              <p className="small">Autosaves to localStorage.</p>
            </>
          ) : (
            <div className="empty-editor">Select or create a note</div>
          )}
        </div>
      </div>
    </div>
  )
}
