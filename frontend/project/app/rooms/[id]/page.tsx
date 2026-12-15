'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { RoomMap } from '@/components/room-map'
import { Button } from '@/components/ui/button'
import { createBooking, fetchRoomById } from '@/lib/api'
import type { Room } from '@/lib/types'

export default function RoomDetailPage() {
  const params = useParams<{ id: string }>()
  const { user } = useAuth()

  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)

  const [moveInDate, setMoveInDate] = useState('')
  const [message, setMessage] = useState(
    'Hi, I am interested in renting this room. Could we schedule a visit?',
  )
  const [bookingSubmitting, setBookingSubmitting] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null)
  const [bookingError, setBookingError] = useState<string | null>(null)

  const loadRoom = useCallback(async () => {
    if (!params?.id) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchRoomById(params.id)
      setRoom(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load room details')
    } finally {
      setLoading(false)
    }
  }, [params?.id])

  useEffect(() => {
    loadRoom()
  }, [loadRoom])

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!room) return
    setBookingError(null)
    setBookingSuccess(null)
    setBookingSubmitting(true)
    try {
      await createBooking({
        roomId: room._id,
        moveInDate,
        message,
      })
      setBookingSuccess('Booking request sent! Track its status in My Bookings.')
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to send booking request',
      )
    } finally {
      setBookingSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-muted/50" />
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-destructive">
          {error || 'Room not found'}
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to all rooms
        </Link>
      </div>
    )
  }

  const images = room.images && room.images.length > 0 ? room.images : ['/placeholder.jpg']
  const owner = typeof room.owner === 'object' ? room.owner : null
  const isOwnerOfRoom = Boolean(user && owner && user._id === owner._id)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to listings
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Gallery & Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-border bg-muted">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={images[selectedImage] || '/placeholder.jpg'}
                alt={room.title}
                className="h-full w-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-border bg-card p-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-primary'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${room.title} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                <BedDouble className="size-3.5" />
                {room.roomType}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  room.isAvailable
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-500/15 text-muted-foreground'
                }`}
              >
                {room.isAvailable ? 'Available Now' : 'Currently Booked'}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {room.title}
              </h1>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground capitalize">
                <MapPin className="size-4 shrink-0 text-primary" />
                {room.location?.address}, {room.location?.city}
                {room.location?.pincode ? ` - ${room.location.pincode}` : ''}
              </p>
            </div>

            <div className="border-t border-border pt-4">
              <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {room.description}
              </p>
            </div>

            {room.amenities && room.amenities.length > 0 && (
              <div className="border-t border-border pt-4">
                <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                  Amenities
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {room.amenities.map((amenity, idx) => (
                    <span
                      key={`${amenity}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium"
                    >
                      <Sparkles className="size-3.5 text-primary" />
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-border pt-4">
              <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                Location on Map
              </h2>
              <RoomMap
                lat={room.location?.lat ?? 23.2599}
                lng={room.location?.lng ?? 77.4126}
                title={room.title}
                address={[room.location?.address, room.location?.city]
                  .filter(Boolean)
                  .join(', ')}
              />
            </div>
          </div>
        </div>

        {/* Right: Pricing, Owner, & Booking Card */}
        <div className="space-y-6 lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Monthly Rent
                </p>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <IndianRupee className="size-5 self-center" />
                  <span className="text-3xl font-bold tracking-tight">
                    {room.rent.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-muted-foreground">/mo</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-muted-foreground">
                  Security Deposit
                </p>
                <p className="mt-0.5 text-base font-semibold">
                  ₹{(room.securityDeposit || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Owner Info */}
            {owner && (
              <div className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <ShieldCheck className="size-4 text-primary" />
                  Property Owner
                </div>
                <div className="space-y-1.5 text-sm">
                  <p className="flex items-center gap-2 font-medium">
                    <User className="size-4 text-muted-foreground" />
                    {owner.name}
                  </p>
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-4" />
                    {owner.phone}
                  </p>
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-4" />
                    {owner.email}
                  </p>
                </div>
              </div>
            )}

            {/* Booking Action */}
            {!room.isAvailable ? (
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
                This room is currently marked as booked and is not accepting new requests.
              </div>
            ) : !user ? (
              <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Sign in as a tenant to send a booking or visit request to the owner.
                </p>
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium"
                  >
                    Register
                  </Link>
                </div>
              </div>
            ) : user.role === 'tenant' ? (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <h3 className="font-semibold">Request Booking / Visit</h3>

                {bookingSuccess && (
                  <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                    <p className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="size-4 shrink-0" />
                      {bookingSuccess}
                    </p>
                    <Link
                      href="/bookings"
                      className="inline-block text-xs font-semibold underline"
                    >
                      View My Bookings →
                    </Link>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                    <Calendar className="size-4 text-muted-foreground" />
                    Expected Move-in Date
                  </label>
                  <input
                    type="date"
                    required
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Message to Owner
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                </div>

                <Button
                  type="submit"
                  className="h-10 w-full"
                  disabled={bookingSubmitting}
                >
                  {bookingSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    'Send Booking Request'
                  )}
                </Button>
              </form>
            ) : isOwnerOfRoom ? (
              <Link
                href="/dashboard"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                Manage in Owner Dashboard
              </Link>
            ) : (
              <p className="rounded-xl border border-border bg-muted/40 p-3 text-center text-xs text-muted-foreground">
                Logged in as <strong>{user.role}</strong>. Switch to a tenant account to book rooms.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
