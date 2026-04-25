'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'

interface Incident {
  id: number
  title: string
  description?: string
  incident_type: string
  priority: string
  status: string
  latitude: number
  longitude: number
  address?: string
  reporter_id: number
  created_at: string
  updated_at: string
}

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    incident_type: 'other',
    priority: 'medium',
    latitude: 0,
    longitude: 0,
    address: '',
  })

  useEffect(() => {
    fetchIncidents()
  }, [filter])

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const params: any = { limit: 100 }
      if (filter !== 'all') params.priority = filter
      const data = await api.getIncidents(params)
      setIncidents(data)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch incidents:', err)
      setError('Using sample data')
      setIncidents([
        { id: 1, title: 'Flash Flood - District 5', description: 'Severe flooding', incident_type: 'Flood', priority: 'critical', status: 'in_progress', latitude: 0, longitude: 0, reporter_id: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 2, title: 'Structure Fire', description: 'Industrial building', incident_type: 'Fire', priority: 'critical', status: 'reported', latitude: 0, longitude: 0, reporter_id: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 3, title: 'Tree Down - Highway 101', description: 'Blocking lane', incident_type: 'Storm', priority: 'high', status: 'in_progress', latitude: 0, longitude: 0, reporter_id: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 4, title: 'Power Outage', description: 'Residential area', incident_type: 'Infrastructure', priority: 'medium', status: 'reported', latitude: 0, longitude: 0, reporter_id: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 5, title: 'Medical Emergency', description: 'Mall - floor 2', incident_type: 'Medical', priority: 'high', status: 'resolved', latitude: 0, longitude: 0, reporter_id: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.createIncident(formData)
      setShowForm(false)
      setFormData({
        title: '',
        description: '',
        incident_type: 'other',
        priority: 'medium',
        latitude: 0,
        longitude: 0,
        address: '',
      })
      fetchIncidents()
    } catch (err) {
      console.error('Failed to create incident:', err)
      alert('Failed to create incident')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this incident?')) return
    try {
      await api.deleteIncident(id)
      fetchIncidents()
    } catch (err) {
      console.error('Failed to delete incident:', err)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#ff3300'
      case 'high': return '#ff9900'
      case 'medium': return '#ffcc00'
      default: return '#00cc66'
    }
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'in_progress': return { bg: '#ffcc00', text: 'black' }
      case 'reported': return { bg: '#0066ff', text: 'white' }
      case 'resolved': return { bg: '#00cc66', text: 'white' }
      default: return { bg: '#666666', text: 'white' }
    }
  }

  const filtered = incidents

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Error Banner */}
      {error && (
        <div style={{
          background: '#ffcc00',
          color: 'black',
          border: '3px solid #1a1a1a',
          padding: '16px 24px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        }}>
          ⚠ {error}
        </div>
      )}

      {/* Filter */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {['all', 'critical', 'high', 'medium', 'low'].map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            style={{
              background: filter === p ? '#1a1a1a' : 'white',
              color: filter === p ? 'white' : '#1a1a1a',
              border: '3px solid #1a1a1a',
              padding: '12px 24px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            {p} {p !== 'all' && `(${filtered.filter(i => i.priority === p).length})`}
          </button>
        ))}
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            marginLeft: 'auto',
            background: '#ff3300',
            color: 'white',
            border: '3px solid #1a1a1a',
            padding: '12px 24px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            cursor: 'pointer',
            boxShadow: '4px 4px 0 #1a1a1a',
          }}
        >
          + Report Incident
        </button>
        <button
          onClick={fetchIncidents}
          style={{
            background: '#1a1a1a',
            color: 'white',
            border: '3px solid #1a1a1a',
            padding: '12px 24px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* New Incident Form */}
      {showForm && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          padding: '24px',
          boxShadow: '8px 8px 0 #1a1a1a',
        }}>
          <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase' }}>Report New Incident</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input 
                type="text" 
                placeholder="Incident Title *"
                className="brutal-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <select 
                className="brutal-input"
                value={formData.incident_type}
                onChange={(e) => setFormData({ ...formData, incident_type: e.target.value })}
              >
                <option value="flood">Flood</option>
                <option value="fire">Fire</option>
                <option value="earthquake">Earthquake</option>
                <option value="storm">Storm</option>
                <option value="medical">Medical</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="other">Other</option>
              </select>
              <select 
                className="brutal-input"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
              <input 
                type="text" 
                placeholder="Location / Address" 
                className="brutal-input"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <textarea 
              placeholder="Description..." 
              className="brutal-input"
              style={{ marginTop: '16px', minHeight: '100px' }}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  background: 'white',
                  color: '#1a1a1a',
                  border: '3px solid #1a1a1a',
                  padding: '12px 24px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="brutal-btn"
                style={{ background: '#ff3300', color: 'white' }}
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          padding: '48px',
          textAlign: 'center',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        }}>
          Loading incidents...
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          boxShadow: '8px 8px 0 #1a1a1a',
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
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '48px', textAlign: 'center', fontWeight: 'bold' }}>
                    No incidents found
                  </td>
                </tr>
              ) : (
                filtered.map((incident) => (
                  <tr key={incident.id}>
                    <td style={{ fontWeight: 'bold' }}>#{incident.id}</td>
                    <td>
                      <span style={{
                        background: getPriorityColor(incident.priority),
                        color: incident.priority === 'medium' ? 'black' : 'white',
                        padding: '4px 12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        fontSize: '10px',
                      }}>
                        {incident.priority}
                      </span>
                    </td>
                    <td style={{ fontWeight: 'bold', maxWidth: '200px' }}>{incident.title}</td>
                    <td>{incident.incident_type}</td>
                    <td>
                      <span style={{
                        background: getStatusStyle(incident.status).bg,
                        color: getStatusStyle(incident.status).text,
                        padding: '4px 12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        fontSize: '10px',
                      }}>
                        {incident.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{incident.address || '-'}</td>
                    <td style={{ fontSize: '12px' }}>
                      {new Date(incident.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button 
                          onClick={() => handleDelete(incident.id)}
                          style={{
                            background: '#ff3300',
                            color: 'white',
                            border: '2px solid #1a1a1a',
                            padding: '4px 8px',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                          }}
                        >
                          DELETE
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}