export type UserRole = 'tenant' | 'owner' | 'admin'

export interface UserPreferences {
  budgetMax?: number
  foodPreference?: 'veg' | 'non-veg' | 'any'
  smoking?: boolean
  sleepingSchedule?: 'early_bird' | 'night_owl' | 'flexible'
}

export interface User {
  _id: string
  name: string
  email: string
  phone: string
  role: UserRole
  avatar?: string
  isVerified?: boolean
  preferences?: UserPreferences
  createdAt?: string
}

export type RoomType = 'Single' | 'Shared' | '1RK' | '1BHK' | '2BHK' | '3BHK'

export interface RoomOwnerInfo {
  _id: string
  name: string
  phone: string
  email: string
  role?: string
}

export interface RoomLocation {
  address: string
  city: string
  pincode?: string
  lat?: number
  lng?: number
}

export interface Room {
  _id: string
  title: string
  description: string
  rent: number
  securityDeposit: number
  roomType: RoomType
  location: RoomLocation
  amenities: string[]
  images: string[]
  isAvailable: boolean
  owner: RoomOwnerInfo | string
  createdAt?: string
  updatedAt?: string
}

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface Booking {
  _id: string
  room: {
    _id: string
    title: string
    rent: number
    roomType?: RoomType
    location?: RoomLocation
    images?: string[]
    isAvailable?: boolean
  } | null
  tenant: {
    _id: string
    name: string
    phone: string
    email: string
  } | string
  owner: {
    _id: string
    name: string
    phone: string
    email: string
  } | string
  moveInDate: string
  message: string
  status: BookingStatus
  createdAt?: string
}

export interface RoomFilters {
  city?: string
  roomType?: string
  minRent?: string
  maxRent?: string
}
