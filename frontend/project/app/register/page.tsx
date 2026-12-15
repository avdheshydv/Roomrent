'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Building2, Loader2, UserCheck, UserPlus } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { OtpVerificationForm } from '@/components/otp-verification-form'
import { Button } from '@/components/ui/button'
import type { User, UserRole } from '@/lib/types'

export default function RegisterPage() {
  const { register } = useAuth()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('tenant')
  const [budgetMax, setBudgetMax] = useState('10000')
  const [foodPreference, setFoodPreference] = useState<'veg' | 'non-veg' | 'any'>('any')
  const [smoking, setSmoking] = useState(false)
  const [sleepingSchedule, setSleepingSchedule] = useState<
    'early_bird' | 'night_owl' | 'flexible'
  >('flexible')

  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [otpMessage, setOtpMessage] = useState<string | null>(null)

  const handleVerified = (verifiedUser: User) => {
    if (verifiedUser.role === 'owner') {
      router.push('/dashboard')
    } else {
      router.push('/')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await register({
        name,
        email,
        password,
        phone,
        role,
        preferences:
          role === 'tenant'
            ? {
                budgetMax: Number(budgetMax) || 10000,
                foodPreference,
                smoking,
                sleepingSchedule,
              }
            : undefined,
      })

      setPendingEmail(res.email || email.trim().toLowerCase())
      setOtpMessage(res.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        {pendingEmail ? (
          <OtpVerificationForm
            email={pendingEmail}
            initialMessage={otpMessage}
            onSuccess={handleVerified}
            onBack={() => {
              setPendingEmail(null)
              setOtpMessage(null)
            }}
            backLabel="Edit registration details"
          />
        ) : (
          <>
            <div className="space-y-1.5 text-center">
              <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UserPlus className="size-5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
              <p className="text-sm text-muted-foreground">
                Join as a tenant looking for rooms or an owner listing properties
              </p>
            </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Role Picker */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('tenant')}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition-all ${
                role === 'tenant'
                  ? 'border-primary bg-primary/5 text-primary ring-2 ring-primary/20'
                  : 'border-border text-muted-foreground hover:bg-muted/50'
              }`}
            >
              <UserCheck className="size-5" />
              <span>Tenant / Student</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('owner')}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition-all ${
                role === 'owner'
                  ? 'border-primary bg-primary/5 text-primary ring-2 ring-primary/20'
                  : 'border-border text-muted-foreground hover:bg-muted/50'
              }`}
            >
              <Building2 className="size-5" />
              <span>Room Owner</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Full Name</label>
              <input
                type="text"
                required
                placeholder="Avdhesh Yadav"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Phone Number</label>
              <input
                type="tel"
                required
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Email</label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Password <span className="text-xs text-muted-foreground">(min 6 chars)</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {role === 'tenant' && (
            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Living Preferences
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Max Budget (₹/month)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Food Preference
                  </label>
                  <select
                    value={foodPreference}
                    onChange={(e) =>
                      setFoodPreference(e.target.value as 'veg' | 'non-veg' | 'any')
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
                  >
                    <option value="any">Any</option>
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Sleep Schedule
                  </label>
                  <select
                    value={sleepingSchedule}
                    onChange={(e) =>
                      setSleepingSchedule(
                        e.target.value as 'early_bird' | 'night_owl' | 'flexible',
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
                  >
                    <option value="flexible">Flexible</option>
                    <option value="early_bird">Early Bird</option>
                    <option value="night_owl">Night Owl</option>
                  </select>
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={smoking}
                      onChange={(e) => setSmoking(e.target.checked)}
                      className="size-4 rounded border-input"
                    />
                    <span>Smoking friendly</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          <Button type="submit" className="h-10 w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
          </>
        )}
      </div>
    </div>
  )
}
