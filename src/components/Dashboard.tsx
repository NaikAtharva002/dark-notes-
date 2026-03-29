'use client';
import { useState, useEffect } from 'react';
import Uploader from './Uploader';
import { Search, Loader2, FileText, Image as ImageIcon, ExternalLink, Trash2 } from 'lucide-react';

interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  type: 'text' | 'image' | 'pdf';
  createdAt: string;
}

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeNote, setActiveNote] = useState<Note | null>(null);

  const fetchNotes = async (query = '') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/notes${query ? '?search=' + encodeURIComponent(query) : ''}`);
      const data = await res.json();
      if (data.success) {
        setNotes(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchNotes(search);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const deleteNote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('DELETE FILE. ARE YOU SURE?')) return;
    
    try {
      await fetch(`/api/notes/${id}`, { method: 'DELETE' });
      fetchNotes(search);
      if (activeNote?._id === id) setActiveNote(null);
    } catch (err) {
      console.error(err);
    }
  };

  const truncate = (str: string, length: number) => {
    if (str.length <= length) return str;
    return str.slice(0, length) + '...';
  };

  return (
    <div className="w-full flex-1 flex flex-col font-mono text-sm animate-fade-in relative">
      <div className="flex justify-between items-end mb-6 border-b border-neon-blue/30 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-neon-blue drop-shadow-[0_0_5px_rgba(0,240,255,0.8)]">DATABANK_ACCESS</h2>
          <p className="opacity-60 text-xs">AUTHORIZED USER SESSION :: ACTIVE</p>
        </div>
        <button onClick={onLogout} className="text-xs text-neon-red hover:animate-pulse font-bold underline decoration-dashed underline-offset-4">
          [DISCONNECT]
        </button>
      </div>
      
      {/* Search Input */}
      <div className="relative mb-6 group">
         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-blue group-focus-within:text-neon-green transition-colors" />
         <input 
           type="text"
           placeholder="> QUERY_DATABASE [title | tag]..."
           value={search}
           onChange={(e) => setSearch(e.target.value)}
           className="w-full bg-panel border-l-4 border-neon-blue text-foreground py-3 pl-12 pr-4 outline-none focus:border-neon-green focus:shadow-[0_0_15px_rgba(0,255,159,0.2)] transition-all uppercase placeholder:italic"
         />
      </div>

      <Uploader onUploadSuccess={() => fetchNotes(search)} />

      {/* Datagrid */}
      <h3 className="text-neon-green mb-4 border-b border-neon-green/30 w-max pb-1 pr-4 font-bold tracking-widest bg-stripes">
        FILE_SYSTEM // {notes.length} RECORDS
      </h3>
      
      {loading ? (
        <div className="flex justify-center p-12 text-neon-blue space-x-2 items-center">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="tracking-widest animate-pulse">DECRYPTING...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {notes.length === 0 && (
            <div className="text-gray-500 italic col-span-full">0 FILES FOUND IN SECTOR.</div>
          )}
          {notes.map(note => (
            <div 
              key={note._id} 
              onClick={() => setActiveNote(note)}
              className="bg-[#121212] border border-gray-800 p-4 relative group cursor-pointer 
                         transition-all hover:-translate-y-1 hover:border-neon-green/50 hover:shadow-[0_0_15px_rgba(0,255,159,0.1)]"
            >
              <div className="absolute top-0 left-0 w-max bg-gray-800 px-2 text-[10px] text-gray-400 group-hover:bg-neon-green group-hover:text-black transition-colors font-bold z-10 uppercase flex gap-1 items-center">
                 {note.type === 'image' ? <ImageIcon className="w-3 h-3"/> : note.type === 'pdf' ? <ExternalLink className="w-3 h-3"/> : <FileText className="w-3 h-3"/>}
                 [{note.type.toUpperCase()}]
              </div>
              
              <button 
                className="absolute top-1 right-2 w-6 h-6 flex justify-center items-center text-gray-600 hover:text-neon-red z-20 group-hover:opacity-100 opacity-0 transition-opacity"
                onClick={(e) => deleteNote(note._id, e)}
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <h4 className="font-bold text-lg text-neon-blue mt-4 truncate pr-4">{note.title}</h4>
              <p className="text-xs text-gray-500 mb-2 truncate group-hover:opacity-100 opacity-80 transition-opacity">
                {new Date(note.createdAt).toLocaleString()}
              </p>
              
              <div className="h-20 overflow-hidden text-gray-400 font-sans text-sm relative">
                {note.type === 'text' ? (
                  <p>{truncate(note.content, 120)}</p>
                ) : note.type === 'image' ? (
                  <div className="w-full h-full bg-cover bg-center opacity-40 mix-blend-screen grayscale mr-2 border border-gray-700 aspect-video group-hover:grayscale-0 group-hover:opacity-100 transition-all" style={{ backgroundImage: `url(${note.content})` }} />
                ) : (
                  <p className="italic underline underline-offset-2 break-all text-xs opacity-60">PDF_BLOB_STORED_IN_BASE64</p>
                )}
                <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-[#121212] to-transparent pointer-events-none" />
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4">
                 {note.tags.map(tag => (
                   <span key={tag} className="text-[10px] px-2 py-1 bg-neon-green/10 text-neon-green border border-neon-green/30 uppercase tracking-wider font-bold">
                     #{tag}
                   </span>
                 ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Note Viewer Modal */}
      {activeNote && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex justify-center items-center p-4">
          <div className="terminal-card max-w-4xl w-full max-h-[90vh] flex flex-col relative border border-neon-blue/50 ring-1 ring-neon-blue shadow-[0_0_50px_rgba(0,240,255,0.1)] rounded-lg">
             <div className="flex justify-between items-center p-4 border-b border-neon-blue/30 bg-[#0a0a0a]">
               <h3 className="font-bold text-lg text-neon-blue truncate pr-4 animate-pulse-glow" style={{ animationDuration: '4s' }}>
                 VIEWING_SECTOR::{activeNote.title}
               </h3>
               <button onClick={() => setActiveNote(null)} className="text-neon-red font-bold underline decoration-dashed hover:animate-pulse">
                [CLOSE]
               </button>
             </div>
             
             <div className="p-6 overflow-y-auto flex-1 bg-[#0a0a0a] styled-scrollbar">
                {activeNote.type === 'text' ? (
                  <pre className="whitespace-pre-wrap font-sans text-gray-300 leading-relaxed text-sm lg:text-base">
                    {activeNote.content}
                  </pre>
                ) : activeNote.type === 'image' ? (
                  <img src={activeNote.content} alt={activeNote.title} className="w-full h-auto border-2 border-neon-green/20" />
                ) : (
                  <object data={activeNote.content} type="application/pdf" width="100%" height="600px" className="border-2 border-neon-blue/20">
                    <p>SYSTEM CANNOT DISPLAY PDF INLINE. <a href={activeNote.content} download={activeNote.title} className="text-neon-green underline">CLICK HERE TO DOWNLOAD</a></p>
                  </object>
                )}
             </div>
             <div className="p-4 border-t border-neon-blue/30 bg-[#0a0a0a] text-xs text-gray-500 uppercase tracking-widest flex justify-between">
                <span>EOF</span>
                <span>{new Date(activeNote.createdAt).toISOString()}</span>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
