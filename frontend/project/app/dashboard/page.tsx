'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Building2,
  Check,
  Edit3,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import {
  deleteRoom,
  fetchMyRooms,
  fetchOwnerRequests,
  updateBookingStatus,
  updateRoom,
} from '@/lib/api'
import type { Booking, BookingStatus, Room, RoomType } from '@/lib/types'

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  cancelled: 'bg-zinc-500/15 text-muted-foreground',
}

export default function OwnerDashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const [tab, setTab] = useState<'rooms' | 'requests'>('rooms')
  const [rooms, setRooms] = useState<Room[]>([])
  const [requests, setRequests] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editRent, setEditRent] = useState('')
  const [editDeposit, setEditDeposit] = useState('')
  const [editRoomType, setEditRoomType] = useState<RoomType>('Single')
  const [editDescription, setEditDescription] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [myRooms, ownerRequests] = await Promise.all([
        fetchMyRooms(),
        fetchOwnerRequests(),
      ])
      setRooms(myRooms)
      setRequests(ownerRequests)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load owner dashboard',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading && user?.role === 'owner') {
      loadDashboard()
    } else if (!authLoading) {
      setLoading(false)
    }
  }, [authLoading, user, loadDashboard])

  const handleToggleAvailability = async (room: Room) => {
    setBusyId(room._id)
    try {
      const updated = await updateRoom(room._id, {
        isAvailable: !room.isAvailable,
      })
      setRooms((prev) => prev.map((r) => (r._id === room._id ? updated : r)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update room')
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteRoom = async (roomId: string) => {
    setBusyId(roomId)
    try {
      await deleteRoom(roomId)
      setRooms((prev) => prev.filter((r) => r._id !== roomId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete room')
    } finally {
      setBusyId(null)
    }
  }

  const openEditModal = (room: Room) => {
    setEditingRoom(room)
    setEditTitle(room.title)
    setEditRent(String(room.rent))
    setEditDeposit(String(room.securityDeposit || 0))
    setEditRoomType(room.roomType)
    setEditDescription(room.description)
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRoom) return
    setSavingEdit(true)
    try {
      const updated = await updateRoom(editingRoom._id, {
        title: editTitle,
        rent: Number(editRent),
        securityDeposit: Number(editDeposit) || 0,
        roomType: editRoomType,
        description: editDescription,
      })
      setRooms((prev) =>
        prev.map((r) => (r._id === editingRoom._id ? updated : r)),
      )
      setEditingRoom(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleBookingDecision = async (
    bookingId: string,
    status: 'approved' | 'rejected',
  ) => {
    setBusyId(bookingId)
    try {
      await updateBookingStatus(bookingId, status)
      await loadDashboard()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update booking status',
      )
    } finally {
      setBusyId(null)
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-44 animate-pulse rounded-2xl bg-muted/50" />
      </div>
    )
  }

  if (!user || user.role !== 'owner') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <LayoutDashboard className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-3 text-xl font-semibold">Owner Access Required</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in with an owner account to manage your listed rooms and booking requests.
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

  const pendingCount = requests.filter((r) => r.status === 'pending').length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Owner Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Manage your property listings and tenant booking requests
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadDashboard} disabled={loading}>
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link
            href="/rooms/new"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <PlusCircle className="size-3.5" />
            List New Room
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setTab('rooms')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === 'rooms'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          My Rooms ({rooms.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('requests')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            tab === 'requests'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <span>Booking Requests ({requests.length})</span>
          {pendingCount > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted/50" />
          ))}
        </div>
      ) : tab === 'rooms' ? (
        rooms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
            <Building2 className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-3 text-lg font-semibold">No rooms listed yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first room listing so tenants can discover and book it.
            </p>
            <Link
              href="/rooms/new"
              className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <PlusCircle className="size-4" />
              List a Room
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {rooms.map((room) => (
              <div
                key={room._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex gap-4">
                  <img
                    src={room.images?.[0] || '/placeholder.jpg'}
                    alt={room.title}
                    className="h-24 w-28 shrink-0 rounded-xl border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium">
                        {room.roomType}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          room.isAvailable
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-zinc-500/15 text-muted-foreground'
                        }`}
                      >
                        {room.isAvailable ? 'Available' : 'Booked'}
                      </span>
                    </div>
                    <Link
                      href={`/rooms/${room._id}`}
                      className="block truncate text-base font-semibold hover:text-primary hover:underline"
                    >
                      {room.title}
                    </Link>
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground capitalize">
                      <MapPin className="size-3.5 shrink-0" />
                      {room.location?.address}, {room.location?.city}
                    </p>
                    <p className="flex items-center gap-0.5 text-sm font-bold">
                      <IndianRupee className="size-3.5" />
                      {room.rent.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-muted-foreground">
                        /mo
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busyId === room._id}
                    onClick={() => handleToggleAvailability(room)}
                  >
                    {room.isAvailable ? 'Mark Booked' : 'Mark Available'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(room)}
                  >
                    <Edit3 className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={busyId === room._id}
                    onClick={() => handleDeleteRoom(room._id)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
          <p className="text-base font-semibold">No booking requests yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            When tenants request to book or visit your rooms, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((reqItem) => {
            const tenant =
              typeof reqItem.tenant === 'object' ? reqItem.tenant : null
            const room = reqItem.room
            const isBusy = busyId === reqItem._id

            return (
              <div
                key={reqItem._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_STYLES[reqItem.status]
                      }`}
                    >
                      {reqItem.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Move-in:{' '}
                      {new Date(reqItem.moveInDate).toLocaleDateString()}
                    </span>
                  </div>

                  {room && (
                    <Link
                      href={`/rooms/${room._id}`}
                      className="block text-base font-semibold hover:text-primary hover:underline"
                    >
                      {room.title} — ₹{room.rent.toLocaleString('en-IN')}/mo
                    </Link>
                  )}

                  {tenant && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {tenant.name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" /> {tenant.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3" /> {tenant.email}
                      </span>
                    </div>
                  )}

                  <p className="text-sm text-muted-foreground">
                    &ldquo;{reqItem.message}&rdquo;
                  </p>
                </div>

                {reqItem.status === 'pending' && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        handleBookingDecision(reqItem._id, 'approved')
                      }
                    >
                      {isBusy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Check className="size-3.5" />
                      )}
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        handleBookingDecision(reqItem._id, 'rejected')
                      }
                    >
                      <X className="size-3.5" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Edit Room Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Edit Room</h2>
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Rent (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editRent}
                    onChange={(e) => setEditRent(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editDeposit}
                    onChange={(e) => setEditDeposit(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Type</label>
                  <select
                    value={editRoomType}
                    onChange={(e) =>
                      setEditRoomType(e.target.value as RoomType)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm"
                  >
                    {['Single', 'Shared', '1RK', '1BHK', '2BHK', '3BHK'].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRoom(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
