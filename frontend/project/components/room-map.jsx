'use client'

import dynamic from 'next/dynamic'

const RoomMapClient = dynamic(() => import('./room-map-client'), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-xl border border-border bg-muted/50" />
  ),
})

export function RoomMap(props) {
  return <RoomMapClient {...props} />
}

export default RoomMap
