'use client'

import Link from 'next/link'
import { BedDouble, IndianRupee, MapPin, Sparkles } from 'lucide-react'
import type { Room } from '@/lib/types'

export function RoomCard({ room }: { room: Room }) {
  const coverImage = room.images?.[0] || '/placeholder.jpg'

  return (
    <Link
      href={`/rooms/${room._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <img
          src={coverImage}
          alt={room.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
            <BedDouble className="size-3.5" />
            {room.roomType}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-sm ${
              room.isAvailable
                ? 'bg-emerald-500/90 text-white'
                : 'bg-zinc-900/80 text-zinc-100'
            }`}
          >
            {room.isAvailable ? 'Available' : 'Booked'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-semibold tracking-tight group-hover:text-primary">
              {room.title}
            </h3>
          </div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="line-clamp-1 capitalize">
              {room.location?.address}, {room.location?.city}
              {room.location?.pincode ? ` - ${room.location.pincode}` : ''}
            </span>
          </p>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{room.description}</p>

        {room.amenities && room.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 3).map((amenity, idx) => (
              <span
                key={`${amenity}-${idx}`}
                className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
              >
                <Sparkles className="size-2.5 text-muted-foreground" />
                {amenity}
              </span>
            ))}
            {room.amenities.length > 3 && (
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                +{room.amenities.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-baseline justify-between border-t border-border/70 pt-3">
          <div className="flex items-baseline gap-0.5">
            <IndianRupee className="size-4 self-center text-foreground" />
            <span className="text-lg font-bold tracking-tight">
              {room.rent.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-muted-foreground">/month</span>
          </div>
          <span className="text-xs text-muted-foreground">
            Deposit: ₹{(room.securityDeposit || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </Link>
  )
}
