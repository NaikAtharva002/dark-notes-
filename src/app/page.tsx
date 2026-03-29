import { cookies } from 'next/headers';
import ClientPage from '@/components/ClientPage';

export default async function Home() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('dark_notes_auth')?.value;
  
  const isAuthenticated = authCookie === 'authenticated';

  return (
    <main className="p-4 md:p-8 min-h-screen flex flex-col relative">
      <header className="mb-8 flex items-center gap-2">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-green to-neon-blue inline-block shadow-[0_0_10px_rgba(0,255,159,0.3)] ">
          {'>'} DarkNotes_
        </h1>
        <div className="w-2 h-6 bg-neon-green/80 animate-blink relative top-[2px]" />
      </header>
      
      <ClientPage initialAuth={isAuthenticated} />
    </main>
  );
}
