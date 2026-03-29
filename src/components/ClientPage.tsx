'use client';
import { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';

interface Props {
  initialAuth: boolean;
}

export default function ClientPage({ initialAuth }: Props) {
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuth);

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center">
        <Login onLogin={() => setIsAuthenticated(true)} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col w-full max-w-6xl mx-auto">
      <Dashboard onLogout={() => setIsAuthenticated(false)} />
    </div>
  );
}
