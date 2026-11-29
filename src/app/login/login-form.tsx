'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, ArrowRight } from 'lucide-react';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  // Fallback to '/' so it routes to the correct dashboard after login
  const next = params.get('next') ?? '/';
  
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null);
    
    const res = await signIn('credentials', { identifier, password, redirect: false });
    
    setLoading(false);
    if (res?.error) { 
      setErr('Invalid Admission Number/Email or Password'); 
      return; 
    }
    
    router.push(next);
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <GraduationCap className="h-12 w-12 mx-auto text-[#0A1F44] mb-2" />
          <h1 className="text-2xl font-bold text-[#0A1F44]">School Portal</h1>
          <p className="text-sm text-slate-500">Unified Login: Admins and Students</p>
        </div>
        
        {err && <p className="text-sm text-red-600 bg-red-50 p-2 rounded text-center mb-4">{err}</p>}
        
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Admission No. / Admin Email</label>
            <input
              type="text" required value={identifier} onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. JSS1-001 or admin@school.com" 
              className="w-full border rounded px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#0A1F44]"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full border rounded px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#0A1F44]"
            />
          </div>
          
          <button
            type="submit" disabled={loading}
            className="w-full bg-[#0A1F44] text-white rounded py-2 font-medium hover:bg-opacity-90 disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? 'Signing in…' : 'Sign In'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}