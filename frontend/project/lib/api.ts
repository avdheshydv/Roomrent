import type {
  Booking,
  Room,
  RoomFilters,
  User,
  UserPreferences,
  UserRole,
} from './types'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || ''

const TOKEN_STORAGE_KEY = 'roomrent_token'

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string | null) {
  if (typeof window === 'undefined') return
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export class ApiError extends Error {
  status: number
  requiresVerification?: boolean
  email?: string
  constructor(
    message: string,
    status: number,
    extra?: { requiresVerification?: boolean; email?: string },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.requiresVerification = extra?.requiresVerification
    this.email = extra?.email
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers: customHeaders, body, ...rest } = options
  const headers = new Headers(customHeaders)

  if (!(body instanceof FormData) && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.success === false) {
    throw new ApiError(
      data?.message || `Request failed (${res.status})`,
      res.status,
      {
        requiresVerification: Boolean(data?.requiresVerification),
        email: typeof data?.email === 'string' ? data.email : undefined,
      },
    )
  }

  return data as T
}

export interface AuthResponse {
  success: boolean
  message: string
  token: string
  user: User
}

export interface RegisterResponse {
  success: boolean
  message: string
  email: string
}

export async function registerUser(payload: {
  name: string
  email: string
  password: string
  phone: string
  role: UserRole
  preferences?: UserPreferences
}): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function verifyOtpUser(payload: {
  email: string
  otp: string
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function resendOtpUser(payload: {
  email: string
}): Promise<{ success: boolean; message: string }> {
  return apiRequest<{ success: boolean; message: string }>('/api/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function loginUser(payload: {
  email: string
  password: string
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchCurrentUser(): Promise<{ success: boolean; user: User }> {
  return apiRequest<{ success: boolean; user: User }>('/api/auth/me', {
    method: 'GET',
    auth: true,
  })
}

export async function fetchRooms(filters: RoomFilters = {}): Promise<Room[]> {
  const params = new URLSearchParams()
  if (filters.city?.trim()) params.set('city', filters.city.trim())
  if (filters.roomType && filters.roomType !== 'all') {
    params.set('roomType', filters.roomType)
  }
  if (filters.minRent?.trim()) params.set('minRent', filters.minRent.trim())
  if (filters.maxRent?.trim()) params.set('maxRent', filters.maxRent.trim())

  const query = params.toString()
  const res = await apiRequest<{ success: boolean; count: number; data: Room[] }>(
    `/api/rooms${query ? `?${query}` : ''}`,
    { method: 'GET', cache: 'no-store' },
  )
  return res.data
}

export async function fetchRoomById(id: string): Promise<Room> {
  const res = await apiRequest<{ success: boolean; data: Room }>(
    `/api/rooms/${id}`,
    { method: 'GET', cache: 'no-store' },
  )
  return res.data
}

export async function fetchMyRooms(): Promise<Room[]> {
  const res = await apiRequest<{ success: boolean; count: number; data: Room[] }>(
    '/api/rooms/my-rooms',
    { method: 'GET', auth: true, cache: 'no-store' },
  )
  return res.data
}

export async function createRoom(formData: FormData): Promise<Room> {
  const res = await apiRequest<{ success: boolean; message: string; data: Room }>(
    '/api/rooms',
    {
      method: 'POST',
      auth: true,
      body: formData,
    },
  )
  return res.data
}

export async function updateRoom(
  id: string,
  payload: Partial<{
    title: string
    description: string
    rent: number
    securityDeposit: number
    roomType: string
    location: {
      address: string
      city: string
      pincode?: string
      lat?: number
      lng?: number
    }
    amenities: string[]
    isAvailable: boolean
  }>,
): Promise<Room> {
  const res = await apiRequest<{ success: boolean; message: string; data: Room }>(
    `/api/rooms/${id}`,
    {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(payload),
    },
  )
  return res.data
}

export async function deleteRoom(id: string): Promise<void> {
  await apiRequest<{ success: boolean; message: string }>(`/api/rooms/${id}`, {
    method: 'DELETE',
    auth: true,
  })
}

export async function createBooking(payload: {
  roomId: string
  moveInDate: string
  message: string
}): Promise<Booking> {
  const res = await apiRequest<{ success: boolean; message: string; data: Booking }>(
    '/api/bookings',
    {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    },
  )
  return res.data
}

export async function fetchMyBookings(): Promise<Booking[]> {
  const res = await apiRequest<{ success: boolean; count: number; data: Booking[] }>(
    '/api/bookings/my-bookings',
    { method: 'GET', auth: true, cache: 'no-store' },
  )
  return res.data
}

export async function fetchOwnerRequests(): Promise<Booking[]> {
  const res = await apiRequest<{ success: boolean; count: number; data: Booking[] }>(
    '/api/bookings/owner-requests',
    { method: 'GET', auth: true, cache: 'no-store' },
  )
  return res.data
}

export async function updateBookingStatus(
  bookingId: string,
  status: 'approved' | 'rejected',
): Promise<Booking> {
  const res = await apiRequest<{ success: boolean; message: string; data: Booking }>(
    `/api/bookings/${bookingId}`,
    {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ status }),
    },
  )
  return res.data
}
