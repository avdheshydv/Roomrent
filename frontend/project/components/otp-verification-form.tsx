'use client'

import { useState } from 'react'
import { ArrowLeft, Loader2, MailCheck, RefreshCw } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import type { User } from '@/lib/types'

interface OtpVerificationFormProps {
  email: string
  initialMessage?: string | null
  onSuccess: (user: User) => void
  onBack?: () => void
  backLabel?: string
}

export function OtpVerificationForm({
  email,
  initialMessage,
  onSuccess,
  onBack,
  backLabel = 'Go back',
}: OtpVerificationFormProps) {
  const { verifyOtp, resendOtp } = useAuth()
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(initialMessage || null)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setVerifying(true)
    try {
      const verifiedUser = await verifyOtp(email, otp.trim())
      onSuccess(verifiedUser)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed')
    } finally {
      setVerifying(false)
    }
  }

  const handleResend = async () => {
    setError(null)
    setInfo(null)
    setResending(true)
    try {
      const res = await resendOtp(email)
      setInfo(res.message || 'A new OTP has been sent to your email.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MailCheck className="size-5" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Verify your email</h2>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit OTP sent to{' '}
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        {info && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
            {info}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium">6-Digit OTP</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-center text-lg font-semibold tracking-[0.4em] outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <Button
          type="submit"
          className="h-10 w-full"
          disabled={verifying || otp.length !== 6}
        >
          {verifying ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Verifying OTP...
            </>
          ) : (
            'Verify & Continue'
          )}
        </Button>
      </form>

      <div className="flex items-center justify-between gap-2 text-sm">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>{backLabel}</span>
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>{resending ? 'Sending...' : 'Resend OTP'}</span>
        </button>
      </div>
    </div>
  )
}
