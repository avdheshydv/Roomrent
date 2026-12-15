'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ImagePlus, Loader2, PlusCircle } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { RoomMap } from '@/components/room-map'
import { Button } from '@/components/ui/button'
import { createRoom } from '@/lib/api'
import type { RoomType } from '@/lib/types'

const COMMON_AMENITIES = [
  'WiFi',
  'AC',
  'Attached Washroom',
  'Furnished',
  'Parking',
  'Balcony',
  'Kitchen Access',
  'Laundry',
  '24x7 Water',
  'Power Backup',
]

export default function NewRoomPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [rent, setRent] = useState('')
  const [securityDeposit, setSecurityDeposit] = useState('')
  const [roomType, setRoomType] = useState<RoomType>('Single')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [lat, setLat] = useState<number>(23.2599)
  const [lng, setLng] = useState<number>(77.4126)
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['WiFi'])
  const [customAmenity, setCustomAmenity] = useState('')
  const [files, setFiles] = useState<File[]>([])

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity],
    )
  }

  const addCustomAmenity = () => {
    const trimmed = customAmenity.trim()
    if (!trimmed) return
    if (!selectedAmenities.includes(trimmed)) {
      setSelectedAmenities((prev) => [...prev, trimmed])
    }
    setCustomAmenity('')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []).slice(0, 5)
    setFiles(picked)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('description', description)
      formData.append('rent', rent)
      formData.append('securityDeposit', securityDeposit || '0')
      formData.append('roomType', roomType)
      formData.append(
        'location',
        JSON.stringify({
          address,
          city,
          pincode,
          lat,
          lng,
        }),
      )
      formData.append('amenities', JSON.stringify(selectedAmenities))
      files.forEach((file) => {
        formData.append('images', file)
      })

      const created = await createRoom(formData)
      router.push(`/rooms/${created._id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room listing')
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-muted/50" />
      </div>
    )
  }

  if (!user || user.role !== 'owner') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <PlusCircle className="mx-auto size-10 text-muted-foreground" />
        <h1 className="mt-3 text-xl font-semibold">Owner Access Required</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Only room owners can create new listings.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Sign In as Owner
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">List a New Room</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Publish your room directly to tenants searching on RoomRent
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">Listing Title</label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Spacious Furnished Single Room near Metro"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Room Type
              </label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value as RoomType)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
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
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Monthly Rent (₹)
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="8500"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                min={0}
                placeholder="8500"
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium">
                Street Address / Locality
              </label>
              <input
                type="text"
                required
                placeholder="Sector 62, Block B"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">City</label>
              <input
                type="text"
                required
                placeholder="Noida"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
          </div>

          <div className="sm:w-1/3">
            <label className="mb-1.5 block text-sm font-medium">Pincode</label>
            <input
              type="text"
              placeholder="201309"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Pin Exact Location on Map
            </label>
            <RoomMap
              lat={lat}
              lng={lng}
              title={title || 'New Room Location'}
              address={[address, city].filter(Boolean).join(', ')}
              editable
              onLocationChange={(newLat: number, newLng: number) => {
                setLat(newLat)
                setLng(newLng)
              }}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <textarea
              rows={4}
              required
              maxLength={1000}
              placeholder="Describe room size, nearby landmarks, house rules, and furnishing..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Amenities</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_AMENITIES.map((item) => {
                const active = selectedAmenities.includes(item)
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {item}
                  </button>
                )
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="Add custom amenity..."
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addCustomAmenity()
                  }
                }}
                className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
              />
              <Button type="button" variant="outline" size="sm" onClick={addCustomAmenity}>
                Add
              </Button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
              <ImagePlus className="size-4 text-muted-foreground" />
              Photos (up to 5 images, max 5MB each)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileChange}
              className="block w-full rounded-lg border border-input bg-background p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-xs file:font-medium"
            />
            {files.length > 0 && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {files.length} {files.length === 1 ? 'image' : 'images'} selected:{' '}
                {files.map((f) => f.name).join(', ')}
              </p>
            )}
          </div>

          <Button type="submit" className="h-10 w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Publishing Listing...
              </>
            ) : (
              'Publish Room Listing'
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
