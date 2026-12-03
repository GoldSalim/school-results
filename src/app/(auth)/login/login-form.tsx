'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, KeyRound } from 'lucide-react';
import { 
  setupStudentPassword, 
  setupParentPassword, 
  setupTeacherPassword 
} from '@/server/actions/students';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? '/';
  
  const [isActivating, setIsActivating] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmitLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null); setSuccess(null);
    
    const res = await signIn('credentials', { identifier, password, redirect: false });
    
    setLoading(false);
    if (res?.error) { 
      setErr('Invalid Credentials. Please check and try again.'); 
      return; 
    }
    router.push(next);
    router.refresh();
  }

  async function onSubmitActivate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setErr(null); setSuccess(null);

    const formData = new FormData();
    formData.append('password', password);

    let res;

    if (identifier.includes('@')) {
      formData.append('email', identifier);
      // Try Parent first
      res = await setupParentPassword(formData);
      // If Parent fails, try Teacher
      if (res.error) {
        res = await setupTeacherPassword(formData);
      }
    } else {
      formData.append('admissionNo', identifier);
      res = await setupStudentPassword(formData);
    }
    
    setLoading(false);
    if (res.error) {
      setErr(res.error);
    } else {
      setSuccess('Account activated successfully! Logging you in...');
      setTimeout(async () => {
        const loginRes = await signIn('credentials', { identifier, password, redirect: false });
        if (loginRes?.error) {
          setErr('Account created, but login failed. Please log in manually.');
          setIsActivating(false);
        } else {
          router.push('/'); 
          router.refresh();
        }
      }, 1000);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div className="text-center mb-6">
          <GraduationCap className="h-12 w-12 mx-auto mb-4 text-[#0A1F44]" />
          <h1 className="text-2xl font-bold text-[#0A1F44]">
            {isActivating ? 'Activate Account' : 'School Portal'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isActivating ? 'Set a password to access your portal.' : 'Welcome back. Sign in to continue.'}
          </p>
        </div>
        
        {err && <p className="text-sm text-red-600 bg-red-50 p-2 rounded text-center">{err}</p>}
        {success && <p className="text-sm text-green-700 bg-green-50 p-2 rounded text-center">{success}</p>}
        
        <form onSubmit={isActivating ? onSubmitActivate : onSubmitLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">
              Email or Admission No
            </label>
            <input
              type="text" required value={identifier} onChange={(e) => setIdentifier(e.target.value)}
              placeholder={isActivating ? "e.g. JSS1-001 or parent@gmail.com" : "Enter email or admission no"} 
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0A1F44] outline-none mt-1"
            />
            {isActivating && (
              <p className="text-xs text-slate-500 mt-2">
                <strong>Students:</strong> Use your Admission Number.<br/>
                <strong>Parents & Teachers:</strong> Use the Email you gave the school.
              </p>
            )}
          </div>
          
          <div>
            <label className="text-sm font-medium text-slate-700">
              {isActivating ? 'Create Password' : 'Password'}
            </label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={isActivating ? "Minimum 6 characters" : "••••••••"} 
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0A1F44] outline-none mt-1"
            />
          </div>
          
          <button
            type="submit" disabled={loading || !!success}
            className={`w-full py-3 rounded-lg font-semibold text-white transition-all disabled:opacity-70 ${
              isActivating ? 'bg-green-600 hover:bg-green-700' : 'bg-[#0A1F44] hover:bg-opacity-90'
            }`}
          >
            {loading ? 'Processing…' : (isActivating ? 'Activate & Login' : 'Sign In')}
          </button>
        </form>

        <div className="text-center pt-4 border-t mt-4">
          <button 
            type="button" 
            onClick={() => { setIsActivating(!isActivating); setErr(null); setSuccess(null); setPassword(''); }}
            className="text-sm font-medium text-blue-600 hover:underline flex items-center justify-center gap-2 w-full"
          >
            <KeyRound className="h-4 w-4" />
            {isActivating ? "Already activated? Log in here" : "First time here? Activate your account"}
          </button>
        </div>
      </div>
    </div>
  );
}