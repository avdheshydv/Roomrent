'use client'

import 'leaflet/dist/leaflet.css'
import { useEffect, useState } from 'react'
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import { ExternalLink, LocateFixed } from 'lucide-react'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const resolveAssetUrl = (asset) =>
  typeof asset === 'string' ? asset : asset.src

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: resolveAssetUrl(markerIcon2x),
  iconUrl: resolveAssetUrl(markerIcon),
  shadowUrl: resolveAssetUrl(markerShadow),
})

function RecenterMap({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], 15)
    }
  }, [lat, lng, map])
  return null
}

function LocationPicker({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export default function RoomMapClient({
  lat = 23.2599,
  lng = 77.4126,
  title = 'Room Location',
  address = '',
  editable = false,
  onLocationChange,
}) {
  const [position, setPosition] = useState([lat, lng])
  const [geoError, setGeoError] = useState(null)

  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      setPosition([lat, lng])
    }
  }, [lat, lng])

  const handleSelect = (newLat, newLng) => {
    setGeoError(null)
    setPosition([newLat, newLng])
    if (onLocationChange) onLocationChange(newLat, newLng)
  }

  const handleCurrentLocation = () => {
    setGeoError(null)
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleSelect(pos.coords.latitude, pos.coords.longitude)
      },
      () => {
        setGeoError('Location permission denied. Please click directly on the map.')
      },
    )
  }

  return (
    <div className="w-full space-y-2.5">
      {editable && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">
            Click on the map to pin exact room location:
          </span>
          <button
            type="button"
            onClick={handleCurrentLocation}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <LocateFixed className="size-3.5" />
            Use My Current Location
          </button>
        </div>
      )}

      {geoError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
          {geoError}
        </p>
      )}

      <div className="relative z-0 h-64 w-full overflow-hidden rounded-xl border border-border">
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={position[0]} lng={position[1]} />
          {editable && <LocationPicker onSelect={handleSelect} />}
          <Marker position={position}>
            <Popup>
              <strong>{title}</strong>
              {address && <p className="m-0 text-xs">{address}</p>}
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      {editable ? (
        <p className="text-xs text-muted-foreground">
          Pinned coordinates: {position[0].toFixed(5)}, {position[1].toFixed(5)}
        </p>
      ) : (
        <a
          href={`https://www.google.com/maps?q=${position[0]},${position[1]}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ExternalLink className="size-4" />
          Open in Google Maps for Directions
        </a>
      )}
    </div>
  )
}
