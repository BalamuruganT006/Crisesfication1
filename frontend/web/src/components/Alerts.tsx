'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'

interface Alert {
  id: number
  title: string
  description?: string
  level: string
  area?: string
  status: string
  issued_by: number
  created_at: string
  updated_at: string
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'warning',
    area: '',
  })

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const data = await api.getAlerts({ limit: 100 })
      setAlerts(data)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch alerts:', err)
      setError('Using sample data')
      setAlerts([
        { id: 1, title: 'STORM WARNING', description: 'Severe storm warning for coastal regions.', level: 'emergency', area: 'Coastal Districts 1-5', status: 'active', issued_by: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 2, title: 'FLOOD ADVISORY', description: 'Flash flood watch in effect.', level: 'warning', area: 'District 7-9', status: 'active', issued_by: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: 3, title: 'EVACUATION ROUTE', description: 'Highway 101 designated as evacuation route.', level: 'warning', area: 'Zone 7', status: 'active', issued_by: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.createAlert(formData)
      setShowForm(false)
      setFormData({
        title: '',
        description: '',
        level: 'warning',
        area: '',
      })
      fetchAlerts()
    } catch (err) {
      console.error('Failed to create alert:', err)
      alert('Failed to create alert')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this alert?')) return
    try {
      await api.deleteAlert(id)
      fetchAlerts()
    } catch (err) {
      console.error('Failed to delete alert:', err)
    }
  }

  const getLevelStyle = (level: string) => {
    switch (level) {
      case 'emergency': return { bg: '#ff3300', color: 'white' }
      case 'warning': return { bg: '#ffcc00', color: 'black' }
      case 'watch': return { bg: '#0066ff', color: 'white' }
      default: return { bg: '#00cc66', color: 'white' }
    }
  }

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

      {/* Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <button 
          onClick={fetchAlerts}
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
        <button 
          onClick={() => setShowForm(!showForm)}
          className="brutal-btn" 
          style={{ background: '#ff3300', color: 'white' }}
        >
          + Create Alert
        </button>
      </div>

      {/* Create Alert Form */}
      {showForm && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          padding: '24px',
          boxShadow: '8px 8px 0 #1a1a1a',
        }}>
          <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase' }}>Create New Alert</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input 
                type="text" 
                placeholder="Alert Title *"
                className="brutal-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <select 
                className="brutal-input"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              >
                <option value="info">Info</option>
                <option value="watch">Watch</option>
                <option value="warning">Warning</option>
                <option value="emergency">Emergency</option>
              </select>
              <input 
                type="text" 
                placeholder="Affected Area"
                className="brutal-input"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              />
            </div>
            <textarea 
              placeholder="Alert Description..."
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
                Issue Alert
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Alerts */}
      {!loading && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          boxShadow: '8px 8px 0 #1a1a1a',
        }}>
          <div style={{
            background: '#1a1a1a',
            color: 'white',
            padding: '16px 24px',
            borderBottom: '3px solid #1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <h2 style={{ margin: 0, fontSize: '16px', textTransform: 'uppercase' }}>
              Active Alerts ({alerts.filter(a => a.status === 'active').length})
            </h2>
            <span style={{ 
              background: '#00cc66', 
              color: 'white', 
              padding: '4px 12px',
              fontWeight: 'bold',
              fontSize: '12px'
            }}>
              SYSTEM ACTIVE
            </span>
          </div>

          <div>
            {alerts.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
                No active alerts
              </div>
            ) : (
              alerts.map((alert, i) => (
                <div key={alert.id} style={{
                  borderBottom: i < alerts.length - 1 ? '3px solid #1a1a1a' : 'none',
                }}>
                  <div style={{
                    background: getLevelStyle(alert.level).bg,
                    color: getLevelStyle(alert.level).color,
                    padding: '16px 24px',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <span>{alert.title}</span>
                    <span style={{ fontSize: '12px' }}>{alert.status}</span>
                  </div>
                  <div style={{ padding: '24px' }}>
                    <p style={{ margin: '0 0 16px', fontWeight: 'bold' }}>
                      {alert.description || 'No description'}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                      {alert.area && (
                        <span style={{ 
                          background: '#f0f0f0', 
                          padding: '8px 16px',
                          fontSize: '12px',
                          border: '2px solid #1a1a1a'
                        }}>
                          📍 {alert.area}
                        </span>
                      )}
                      <span style={{ fontSize: '12px', opacity: 0.7 }}>
                        Created: {new Date(alert.created_at).toLocaleString()}
                      </span>
                      <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
                        <button 
                          onClick={() => handleDelete(alert.id)}
                          style={{
                            background: '#ff3300',
                            color: 'white',
                            border: '3px solid #1a1a1a',
                            padding: '8px 16px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            cursor: 'pointer',
                          }}
                        >
                          Cancel Alert
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Alert Levels Legend */}
      <div style={{
        background: 'white',
        border: '3px solid #1a1a1a',
        padding: '24px',
      }}>
        <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase' }}>Alert Levels</h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {[
            { level: 'emergency', label: 'EMERGENCY', desc: 'Immediate action required' },
            { level: 'warning', label: 'WARNING', desc: 'Prepare for action' },
            { level: 'watch', label: 'WATCH', desc: 'Monitor situation' },
            { level: 'info', label: 'INFO', desc: 'General information' },
          ].map(({ level, label, desc }) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ 
                background: getLevelStyle(level).bg, 
                color: getLevelStyle(level).color,
                padding: '8px 16px', 
                fontWeight: 'bold',
                border: '2px solid #1a1a1a'
              }}>
                {label}
              </span>
              <span style={{ fontSize: '12px', opacity: 0.7 }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}