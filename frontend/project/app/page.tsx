'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Building2, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { RoomCard } from '@/components/room-card'
import { Button } from '@/components/ui/button'
import { fetchRooms } from '@/lib/api'
import type { Room, RoomFilters } from '@/lib/types'

const ROOM_TYPES = ['all', 'Single', 'Shared', '1RK', '1BHK', '2BHK', '3BHK']

export default function HomePage() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<RoomFilters>({
    city: '',
    roomType: 'all',
    minRent: '',
    maxRent: '',
  })

  const loadRooms = useCallback(async (activeFilters: RoomFilters) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchRooms(activeFilters)
      setRooms(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to the backend API.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRooms({})
  }, [loadRooms])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadRooms(filters)
  }

  const handleReset = () => {
    const empty: RoomFilters = {
      city: '',
      roomType: 'all',
      minRent: '',
      maxRent: '',
    }
    setFilters(empty)
    loadRooms(empty)
  }

  const hasActiveFilters = Boolean(
    filters.city ||
      (filters.roomType && filters.roomType !== 'all') ||
      filters.minRent ||
      filters.maxRent,
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero + Filter Bar */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-muted/60 via-background to-muted/30 p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Building2 className="size-3.5 text-primary" />
            <span>Direct Owner Listings • Zero Brokerage</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Find your next room without the guesswork
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Browse verified single rooms, shared accommodations, and flats directly
            from property owners and send booking requests in one click.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-background p-3 shadow-sm sm:grid-cols-2 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              City
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="e.g. Delhi, Noida, Pune..."
                value={filters.city || ''}
                onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Room Type
            </label>
            <select
              value={filters.roomType || 'all'}
              onChange={(e) =>
                setFilters((f) => ({ ...f, roomType: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            >
              {ROOM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Room Types' : type}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Min Rent (₹)
            </label>
            <input
              type="number"
              min={0}
              placeholder="0"
              value={filters.minRent || ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, minRent: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Max Rent (₹)
            </label>
            <input
              type="number"
              min={0}
              placeholder="25000"
              value={filters.maxRent || ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, maxRent: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="flex items-end gap-2 lg:col-span-1">
            <Button type="submit" className="h-9 w-full">
              <SlidersHorizontal className="size-4" />
              <span className="lg:hidden">Apply Filters</span>
            </Button>
          </div>
        </form>

        {hasActiveFilters && (
          <div className="mt-3 flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <X className="size-3.5" />
              Clear filters
            </Button>
          </div>
        )}
      </section>

      {/* Results Header */}
      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Available Rooms
          </h2>
          <p className="text-sm text-muted-foreground">
            {loading
              ? 'Loading listings...'
              : `${rooms.length} ${rooms.length === 1 ? 'room' : 'rooms'} available`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadRooms(filters)}
            disabled={loading}
          >
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {user?.role === 'owner' && (
            <Link
              href="/rooms/new"
              className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              + List New Room
            </Link>
          )}
        </div>
      </div>

      {/* Content */}
      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="font-medium text-destructive">{error}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Make sure the backend API server is running and connected to MongoDB.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => loadRooms(filters)}
          >
            Try Again
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
          <Building2 className="mx-auto size-10 text-muted-foreground" />
          <h3 className="mt-3 text-lg font-semibold">No rooms found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasActiveFilters
              ? 'Try adjusting or clearing your search filters.'
              : 'No rooms have been listed yet.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {hasActiveFilters && (
              <Button variant="outline" onClick={handleReset}>
                Reset Filters
              </Button>
            )}
            {user?.role === 'owner' ? (
              <Link
                href="/rooms/new"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                List the First Room
              </Link>
            ) : !user ? (
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
              >
                Register as Owner to List
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room._id} room={room} />
          ))}
        </div>
      )}
    </div>
  )
}
