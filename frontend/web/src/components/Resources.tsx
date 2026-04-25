'use client'

import { useState } from 'react'

interface Resource {
  id: number
  name: string
  type: string
  status: string
  location: string
}

const fakeResources: Resource[] = [
  { id: 1, name: 'Ambulance Unit A-1', type: 'Medical', status: 'available', location: 'Station Alpha' },
  { id: 2, name: 'Ambulance Unit A-2', type: 'Medical', status: 'deployed', location: 'District 5' },
  { id: 3, name: 'Fire Engine 7', type: 'Fire', status: 'available', location: 'Station Beta' },
  { id: 4, name: 'Fire Engine 12', type: 'Fire', status: 'deployed', location: 'Industrial Zone' },
  { id: 5, name: 'Police Unit 23', type: 'Law Enforcement', status: 'available', location: 'Station Gamma' },
  { id: 6, name: 'Police Unit 45', type: 'Law Enforcement', status: 'deployed', location: 'District 7' },
]

export default function Resources() {
  const [resources] = useState<Resource[]>(fakeResources)
  const [filter, setFilter] = useState('all')

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'available': return { bg: '#00cc66', color: 'white' }
      case 'deployed': return { bg: '#ff9900', color: 'white' }
      case 'maintenance': return { bg: '#666666', color: 'white' }
      default: return { bg: '#cccccc', color: 'black' }
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Medical': return '🚑'
      case 'Fire': return '🚒'
      case 'Law Enforcement': return '👮'
      default: return '📦'
    }
  }

  const filtered = filter === 'all' ? resources : resources.filter(r => r.status === filter)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {['all', 'available', 'deployed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              background: filter === s ? '#1a1a1a' : 'white',
              color: filter === s ? 'white' : '#1a1a1a',
              border: '3px solid #1a1a1a',
              padding: '12px 24px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            {s}
          </button>
        ))}
        <button className="brutal-btn" style={{ marginLeft: 'auto', background: '#ff3300' }}>
          + Add Resource
        </button>
      </div>

      {/* Status Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div style={{ background: '#00cc66', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Available</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>
            {resources.filter(r => r.status === 'available').length}
          </p>
        </div>
        <div style={{ background: '#ff9900', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Deployed</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>
            {resources.filter(r => r.status === 'deployed').length}
          </p>
        </div>
        <div style={{ background: '#666666', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Total</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>{resources.length}</p>
        </div>
      </div>

      {/* Resource Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {filtered.map((resource) => (
          <div key={resource.id} style={{
            background: 'white',
            border: '3px solid #1a1a1a',
            padding: '24px',
            boxShadow: '6px 6px 0 #1a1a1a',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontSize: '32px' }}>{getTypeIcon(resource.type)}</span>
              <span style={{
                background: getStatusStyle(resource.status).bg,
                color: getStatusStyle(resource.status).color,
                padding: '4px 8px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                fontSize: '10px',
              }}>
                {resource.status}
              </span>
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '16px', textTransform: 'uppercase' }}>{resource.name}</h3>
            <p style={{ margin: '0', fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>{resource.type}</p>
            <p style={{ margin: '8px 0 0', fontSize: '12px', borderTop: '2px solid #1a1a1a', paddingTop: '8px' }}>
              📍 {resource.location}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}