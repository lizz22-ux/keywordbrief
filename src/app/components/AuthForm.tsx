import { useState } from 'react'
import { Newspaper } from 'lucide-react'
import { getSupabase } from '@/lib/supabaseClient'

export function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setBusy(true)
    try {
      const supabase = getSupabase()
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })
        if (error) throw error
        setMessage(
          '가입 확인 메일을 발송했을 수 있습니다. 이메일을 확인하거나(프로젝트 설정에 따라) 바로 로그인해 보세요.',
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '인증에 실패했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Newspaper className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-primary text-lg">뉴스 키워드 간편 검색</h1>
            <p className="text-muted-foreground text-sm">이메일로 로그인하거나 회원가입하세요</p>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            className={`flex-1 py-2 rounded-md text-sm ${mode === 'login' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode('login')}
          >
            로그인
          </button>
          <button
            type="button"
            className={`flex-1 py-2 rounded-md text-sm ${mode === 'signup' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode('signup')}
          >
            회원가입
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm block mb-1">이메일</label>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-border bg-input-background"
            />
          </div>
          <div>
            <label className="text-sm block mb-1">비밀번호</label>
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-border bg-input-background"
            />
          </div>
          {message && (
            <p className="text-sm text-muted-foreground border border-border rounded-md p-2">{message}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-md bg-primary text-primary-foreground disabled:opacity-50"
          >
            {busy ? '처리 중…' : mode === 'login' ? '로그인' : '회원가입'}
          </button>
        </form>
      </div>
    </div>
  )
}
