'use client'

import { useEffect, useRef, useState } from 'react'

interface MapMarker {
  id: number
  lat: number
  lng: number
  title: string
  type: string
  priority: string
}

interface CrisisMapProps {
  center?: [number, number]
  zoom?: number
  markers?: MapMarker[]
  onMarkerClick?: (id: number) => void
}

export default function CrisisMap({ 
  center = [40.7128, -74.0060], 
  zoom = 10,
  markers = [],
  onMarkerClick 
}: CrisisMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  const priorityColors: Record<string, string> = {
    critical: '#ff3300',
    high: '#ff9900',
    medium: '#ffcc00',
    low: '#00cc66',
  }

  const typeIcons: Record<string, string> = {
    flood: '🌊',
    fire: '🔥',
    earthquake: '🏚️',
    storm: '🌪️',
    medical: '🏥',
    infrastructure: '🏗️',
    other: '⚠️',
  }

  useEffect(() => {
    setMapLoaded(true)
  }, [])

  const handleMarkerClick = (marker: MapMarker) => {
    setSelectedMarker(marker)
    onMarkerClick?.(marker.id)
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '500px' }}>
      {/* Map Container */}
      <div 
        ref={mapRef}
        style={{
          width: '100%',
          height: '100%',
          background: '#1a472a',
          border: '3px solid #1a1a1a',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Grid Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }} />

        {/* Map Title */}
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          background: '#1a1a1a',
          color: 'white',
          padding: '8px 16px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          fontSize: '12px',
          zIndex: 10,
        }}>
          Crisis Response Map // NYC Area
        </div>

        {/* Legend */}
        <div style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          background: 'white',
          border: '2px solid #1a1a1a',
          padding: '12px',
          zIndex: 10,
        }}>
          <p style={{ margin: '0 0 8px', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase' }}>
            Priority
          </p>
          {Object.entries(priorityColors).map(([prio, color]) => (
            <div key={prio} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{
                width: '12px',
                height: '12px',
                background: color,
              }} />
              <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>{prio}</span>
            </div>
          ))}
        </div>

        {/* Markers */}
        {mapLoaded && markers.map((marker) => (
          <div
            key={marker.id}
            onClick={() => handleMarkerClick(marker)}
            style={{
              position: 'absolute',
              left: `${((marker.lng - (center[1] - 2)) / 4) * 100}%`,
              top: `${((center[0] - marker.lat + 2) / 4) * 100}%`,
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
              zIndex: 5,
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              background: priorityColors[marker.priority] || '#cccccc',
              border: '3px solid #1a1a1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              boxShadow: '4px 4px 0 #1a1a1a',
            }}>
              {typeIcons[marker.type] || '⚠️'}
            </div>
          </div>
        ))}

        {/* Mock Map Placeholder */}
        {!mapLoaded && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            flexDirection: 'column',
            gap: '16px',
          }}>
            <span style={{ fontSize: '48px' }}>🗺️</span>
            <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
              Interactive Map Loading...
            </span>
          </div>
        )}
      </div>

      {/* Selected Marker Popup */}
      {selectedMarker && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'white',
          border: '3px solid #1a1a1a',
          padding: '24px',
          boxShadow: '8px 8px 0 #1a1a1a',
          zIndex: 20,
          minWidth: '300px',
        }}>
          <div style={{
            background: priorityColors[selectedMarker.priority],
            color: selectedMarker.priority === 'medium' ? 'black' : 'white',
            padding: '8px 16px',
            margin: '-24px -24px 16px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span>#{selectedMarker.id}</span>
            <span>{selectedMarker.priority}</span>
          </div>
          <h3 style={{ margin: '0 0 8px', textTransform: 'uppercase' }}>{selectedMarker.title}</h3>
          <p style={{ margin: '0 0 16px', opacity: 0.7, fontSize: '14px' }}>
            {typeIcons[selectedMarker.type]} {selectedMarker.type}
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setSelectedMarker(null)}
              className="brutal-btn"
              style={{ flex: 1, background: '#666666', fontSize: '12px' }}
            >
              Close
            </button>
            <button 
              className="brutal-btn"
              style={{ flex: 1, background: '#0066ff', fontSize: '12px' }}
            >
              View Details
            </button>
          </div>
        </div>
      )}
    </div>
  )
}