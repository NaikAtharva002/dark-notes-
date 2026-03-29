'use client';
import { useState, useRef, useEffect } from 'react';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [typedHeader, setTypedHeader] = useState('');
  const [loading, setLoading] = useState(false);
  
  const headerText = "INITIATING SECURE CONNECTION...";
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedHeader(headerText.slice(0, index));
      index++;
      if (index > headerText.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      
      const data = await res.json();
      if (res.ok) {
        onLogin();
      } else {
        setError(data.error || 'ACCESS DENIED');
        setPasskey('');
        if (inputRef.current) inputRef.current.focus();
      }
    } catch (err: any) {
      setError('CONNECTION FAILED');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card w-full max-w-md animate-slide-up bg-black/60 backdrop-blur-sm border border-neon-green/30">
      <div className="flex flex-col gap-4 p-4 font-mono">
        <div className="text-gray-400 text-sm">{typedHeader}</div>
        
        {error && (
          <div className="text-neon-red font-bold animate-pulse-glow p-2 border border-neon-red/50">
            [!] ERROR: {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 mt-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="passkey" className="text-neon-green/80 flex items-center gap-2">
              <span className="text-neon-blue">{'>'}</span> SYSTEM_PASSKEY:
            </label>
            <input
              ref={inputRef}
              id="passkey"
              type="password"
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              className="input-neon text-lg tracking-[0.3em] font-bold h-10"
              autoFocus
              autoComplete="off"
            />
          </div>
          <button 
            type="submit" 
            className="btn-neon w-full"
            disabled={loading}
          >
            {loading ? 'AUTHENTICATING...' : 'ENTER'}
          </button>
          <div className="text-xs text-gray-600 mt-2 text-center">
            HINT: USE 'admin', 'root' or 'hacktheplanet'
          </div>
        </form>
      </div>
    </div>
  );
}
