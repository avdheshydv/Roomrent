'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { fetchMyBookings } from '@/lib/api'
import type { Booking, BookingStatus } from '@/lib/types'

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  cancelled: 'bg-zinc-500/15 text-muted-foreground',
}

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchMyBookings()
      setBookings(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your bookings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading && user?.role === 'tenant') {
      loadBookings()
    } else if (!authLoading) {
      setLoading(false)
    }
  }, [authLoading, user, loadBookings])

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-40 animate-pulse rounded-2xl bg-muted/50" />
      </div>
    )
  }

  if (!user || user.role !== 'tenant') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <CalendarCheck className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-3 text-xl font-semibold">Tenant Access Required</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Please sign in with a tenant account to view your booking requests.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium"
          >
            Browse Rooms
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Booking Requests</h1>
          <p className="text-sm text-muted-foreground">
            Track responses from property owners
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadBookings} disabled={loading}>
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted/50" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
          <Building2 className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-3 text-lg font-semibold">No booking requests yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore available rooms and send a booking or visit request to get started.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Browse Rooms
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const owner = typeof booking.owner === 'object' ? booking.owner : null
            const room = booking.room
            return (
              <div
                key={booking._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_STYLES[booking.status]
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3.5" />
                      Move-in: {new Date(booking.moveInDate).toLocaleDateString()}
                    </span>
                  </div>

                  {room ? (
                    <div>
                      <Link
                        href={`/rooms/${room._id}`}
                        className="text-lg font-semibold hover:text-primary hover:underline"
                      >
                        {room.title}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground capitalize">
                        <MapPin className="size-3.5" />
                        {room.location?.address}, {room.location?.city}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-muted-foreground">
                      Room listing removed
                    </p>
                  )}

                  <p className="text-sm text-muted-foreground">
                    &ldquo;{booking.message}&rdquo;
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 border-t border-border pt-3 sm:items-end sm:border-t-0 sm:pt-0">
                  {room && (
                    <div className="flex items-center gap-0.5 text-base font-bold">
                      <IndianRupee className="size-4" />
                      {room.rent.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-muted-foreground">
                        /mo
                      </span>
                    </div>
                  )}
                  {owner && (
                    <div className="space-y-0.5 text-xs text-muted-foreground sm:text-right">
                      <p className="font-medium text-foreground">{owner.name}</p>
                      <p className="inline-flex items-center gap-1">
                        <Phone className="size-3" /> {owner.phone}
                      </p>
                      <p className="flex items-center gap-1 sm:justify-end">
                        <Mail className="size-3" /> {owner.email}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
