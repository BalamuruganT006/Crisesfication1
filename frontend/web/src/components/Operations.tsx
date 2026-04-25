'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import CrisisMap from './Map'

interface IncidentMarker {
  id: number
  lat: number
  lng: number
  title: string
  type: string
  priority: string
}

interface Incident {
  id: number
  title: string
  incident_type: string
  priority: string
  status: string
  latitude: number
  longitude: number
  address?: string
  created_at: string
}

export default function Operations() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map')

  useEffect(() => {
    fetchIncidents()
  }, [])

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const data = await api.getIncidents({ limit: 100 })
      setIncidents(data)
    } catch (err) {
      setIncidents([
        { id: 1, title: 'Flash Flood - District 5', incident_type: 'flood', priority: 'critical', status: 'in_progress', latitude: 40.7128, longitude: -74.0060, address: 'District 5', created_at: new Date().toISOString() },
        { id: 2, title: 'Structure Fire', incident_type: 'fire', priority: 'critical', status: 'in_progress', latitude: 40.7589, longitude: -73.9851, address: 'Industrial Zone', created_at: new Date().toISOString() },
        { id: 3, title: 'Tree Down - Highway 101', incident_type: 'storm', priority: 'high', status: 'reported', latitude: 40.7282, longitude: -73.7949, address: 'Highway 101', created_at: new Date().toISOString() },
        { id: 4, title: 'Power Outage', incident_type: 'infrastructure', priority: 'medium', status: 'reported', latitude: 40.6892, longitude: -74.0445, address: 'Residential Area', created_at: new Date().toISOString() },
        { id: 5, title: 'Medical Emergency', incident_type: 'medical', priority: 'high', status: 'resolved', latitude: 40.7484, longitude: -73.9857, address: 'Mall - Floor 2', created_at: new Date().toISOString() },
      ])
    } finally {
      setLoading(false)
    }
  }

  const markers: IncidentMarker[] = incidents.map(i => ({
    id: i.id,
    lat: i.latitude,
    lng: i.longitude,
    title: i.title,
    type: i.incident_type,
    priority: i.priority,
  }))

  const handleMarkerClick = (id: number) => {
    const incident = incidents.find(i => i.id === id)
    if (incident) setSelectedIncident(incident)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { label: 'Map View', value: 'map' },
            { label: 'List View', value: 'list' },
          ].map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setViewMode(value as 'map' | 'list')}
              style={{
                background: viewMode === value ? '#1a1a1a' : 'white',
                color: viewMode === value ? 'white' : '#1a1a1a',
                border: '3px solid #1a1a1a',
                padding: '12px 24px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            Active Incidents: {incidents.filter(i => i.status !== 'resolved').length}
          </span>
          <button 
            onClick={fetchIncidents}
            style={{
              background: '#1a1a1a',
              color: 'white',
              border: '2px solid #1a1a1a',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Map View */}
      {viewMode === 'map' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div style={{ height: '600px' }}>
            <CrisisMap 
              markers={markers}
              onMarkerClick={handleMarkerClick}
            />
          </div>

          {/* Incident List Sidebar */}
          <div style={{
            background: 'white',
            border: '3px solid #1a1a1a',
            overflow: 'auto',
            maxHeight: '600px',
          }}>
            <div style={{
              background: '#1a1a1a',
              color: 'white',
              padding: '16px 24px',
              borderBottom: '3px solid #1a1a1a',
              position: 'sticky',
              top: 0,
            }}>
              <h2 style={{ margin: 0, fontSize: '14px', textTransform: 'uppercase' }}>
                Active Incidents ({incidents.length})
              </h2>
            </div>
            {incidents.map((incident, i) => (
              <div 
                key={incident.id}
                onClick={() => setSelectedIncident(incident)}
                style={{
                  padding: '16px 24px',
                  borderBottom: i < incidents.length - 1 ? '2px solid #1a1a1a' : 'none',
                  cursor: 'pointer',
                  background: selectedIncident?.id === incident.id ? '#f0f0f0' : 'white',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                  <span style={{
                    background: incident.priority === 'critical' ? '#ff3300' : 
                               incident.priority === 'high' ? '#ff9900' : 
                               incident.priority === 'medium' ? '#ffcc00' : '#00cc66',
                    color: incident.priority === 'medium' ? 'black' : 'white',
                    padding: '2px 8px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    fontSize: '10px',
                  }}>
                    {incident.priority}
                  </span>
                  <span style={{ fontSize: '10px', opacity: 0.6 }}>
                    #{incident.id}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 4px', fontSize: '14px', textTransform: 'uppercase' }}>
                  {incident.title}
                </h3>
                <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>
                  {incident.incident_type} • {incident.address || 'Unknown Location'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
        }}>
          <table className="brutal-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Priority</th>
                <th>Incident</th>
                <th>Type</th>
                <th>Status</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr key={incident.id}>
                  <td style={{ fontWeight: 'bold' }}>#{incident.id}</td>
                  <td>
                    <span style={{
                      background: incident.priority === 'critical' ? '#ff3300' : 
                                 incident.priority === 'high' ? '#ff9900' : 
                                 incident.priority === 'medium' ? '#ffcc00' : '#00cc66',
                      color: incident.priority === 'medium' ? 'black' : 'white',
                      padding: '4px 12px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      fontSize: '10px',
                    }}>
                      {incident.priority}
                    </span>
                  </td>
                  <td style={{ fontWeight: 'bold' }}>{incident.title}</td>
                  <td style={{ textTransform: 'uppercase' }}>{incident.incident_type}</td>
                  <td>
                    <span style={{
                      background: incident.status === 'resolved' ? '#00cc66' : 
                                 incident.status === 'in_progress' ? '#ffcc00' : '#0066ff',
                      color: incident.status === 'in_progress' ? 'black' : 'white',
                      padding: '4px 12px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      fontSize: '10px',
                    }}>
                      {incident.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ fontSize: '12px' }}>{incident.address || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button 
                        onClick={() => setSelectedIncident(incident)}
                        style={{
                          background: '#0066ff',
                          color: 'white',
                          border: '2px solid #1a1a1a',
                          padding: '4px 8px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        VIEW
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Selected Incident Modal */}
      {selectedIncident && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
        }}>
          <div style={{
            background: 'white',
            border: '3px solid #1a1a1a',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '16px 16px 0 #1a1a1a',
          }}>
            <div style={{
              background: selectedIncident.priority === 'critical' ? '#ff3300' : 
                         selectedIncident.priority === 'high' ? '#ff9900' : '#1a1a1a',
              color: selectedIncident.priority === 'medium' ? 'black' : 'white',
              padding: '16px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <h2 style={{ margin: 0, fontSize: '16px', textTransform: 'uppercase' }}>
                Incident #{selectedIncident.id}
              </h2>
              <button 
                onClick={() => setSelectedIncident(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  fontSize: '24px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '20px', textTransform: 'uppercase' }}>
                {selectedIncident.title}
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '10px', textTransform: 'uppercase', opacity: 0.6 }}>Type</p>
                  <p style={{ margin: 0, fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {selectedIncident.incident_type}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '10px', textTransform: 'uppercase', opacity: 0.6 }}>Priority</p>
                  <p style={{ margin: 0, fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {selectedIncident.priority}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '10px', textTransform: 'uppercase', opacity: 0.6 }}>Status</p>
                  <p style={{ margin: 0, fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {selectedIncident.status}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '10px', textTransform: 'uppercase', opacity: 0.6 }}>Location</p>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>
                    {selectedIncident.address || `${selectedIncident.latitude}, ${selectedIncident.longitude}`}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={() => setSelectedIncident(null)}
                  style={{
                    flex: 1,
                    background: 'white',
                    color: '#1a1a1a',
                    border: '3px solid #1a1a1a',
                    padding: '12px 24px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
                <button 
                  style={{
                    flex: 1,
                    background: '#ff3300',
                    color: 'white',
                    border: '3px solid #1a1a1a',
                    padding: '12px 24px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  Dispatch Team
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}