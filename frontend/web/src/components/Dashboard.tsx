'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'

interface Stats {
  totalIncidents: number
  activeAlerts: number
  criticalIncidents: number
  resolvedToday: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalIncidents: 0,
    activeAlerts: 0,
    criticalIncidents: 0,
    resolvedToday: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const data = await api.getStats()
      setStats(data)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
      setError('Using offline data')
      // Use sample data when API is unavailable
      setStats({
        totalIncidents: 24,
        activeAlerts: 3,
        criticalIncidents: 2,
        resolvedToday: 7,
      })
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      label: 'Total Incidents',
      value: stats.totalIncidents,
      bg: '#0066ff',
      color: 'white',
      key: 'totalIncidents',
    },
    {
      label: 'Active Alerts',
      value: stats.activeAlerts,
      bg: '#ffcc00',
      color: 'black',
      key: 'activeAlerts',
    },
    {
      label: 'Critical',
      value: stats.criticalIncidents,
      bg: '#ff3300',
      color: 'white',
      key: 'criticalIncidents',
    },
    {
      label: 'Resolved',
      value: stats.resolvedToday,
      bg: '#00cc66',
      color: 'white',
      key: 'resolvedToday',
    },
  ]

  const recentActivity = [
    { type: 'incident', message: 'Flood reported in District 7', time: '2 min ago', priority: 'high' },
    { type: 'alert', message: 'Storm Warning issued', time: '15 min ago', priority: 'medium' },
    { type: 'incident', message: 'Fire at Industrial Zone', time: '1 hr ago', priority: 'critical' },
    { type: 'resource', message: 'Ambulance Unit A-12 Deployed', time: '2 hr ago', priority: 'low' },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div style={{ 
          background: '#1a1a1a', 
          color: 'white', 
          padding: '24px 48px',
          border: '3px solid #1a1a1a',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>
          Loading...
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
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
          ⚠ {error} - Showing sample data
        </div>
      )}

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {statCards.map((card) => (
          <div
            key={card.key}
            style={{
              background: card.bg,
              color: card.color,
              border: '3px solid #1a1a1a',
              padding: '24px',
              boxShadow: '8px 8px 0 #1a1a1a',
              cursor: 'pointer',
              transition: 'transform 0.1s',
            }}
            onClick={fetchStats}
          >
            <p style={{ 
              fontSize: '12px', 
              textTransform: 'uppercase', 
              margin: 0,
              opacity: 0.8
            }}>
              {card.label}
            </p>
            <p style={{ 
              fontSize: '48px', 
              fontWeight: 900, 
              margin: 0,
              lineHeight: 1
            }}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        
        {/* Recent Activity */}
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
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <h2 style={{ margin: 0, fontSize: '16px', textTransform: 'uppercase' }}>
              Recent Activity
            </h2>
            <button 
              onClick={fetchStats}
              style={{
                background: 'transparent',
                border: '2px solid white',
                color: 'white',
                padding: '4px 12px',
                fontSize: '10px',
                cursor: 'pointer',
                textTransform: 'uppercase',
              }}
            >
              ↻ Refresh
            </button>
          </div>
          <div style={{ padding: '0' }}>
            {recentActivity.map((item, i) => (
              <div key={i} style={{
                padding: '16px 24px',
                borderBottom: i < recentActivity.length - 1 ? '2px solid #1a1a1a' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{
                    width: '8px',
                    height: '8px',
                    background: item.priority === 'critical' ? '#ff3300' : 
                               item.priority === 'high' ? '#ff9900' : 
                               item.priority === 'medium' ? '#ffcc00' : '#00cc66',
                    borderRadius: 0,
                  }} />
                  <span style={{ fontWeight: 'bold' }}>{item.message}</span>
                </div>
                <span style={{ fontSize: '12px', opacity: 0.6 }}>{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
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
          }}>
            <h2 style={{ margin: 0, fontSize: '16px', textTransform: 'uppercase' }}>
              Quick Actions
            </h2>
          </div>
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <a 
              href="/incidents?new=true"
              className="brutal-btn" 
              style={{ background: '#ff3300', textAlign: 'center', display: 'block', textDecoration: 'none' }}
            >
              + New Incident
            </a>
            <button 
              className="brutal-btn" 
              style={{ background: '#ffcc00', color: 'black', width: '100%' }}
            >
              Issue Alert
            </button>
            <button 
              className="brutal-btn" 
              style={{ background: '#0066ff', width: '100%' }}
            >
              Dispatch Unit
            </button>
            <button 
              className="brutal-btn" 
              style={{ background: '#00cc66', width: '100%' }}
            >
              Resolve Incident
            </button>
          </div>
        </div>
      </div>

      {/* Emergency Banner */}
      {stats.criticalIncidents > 0 && (
        <div style={{
          background: '#ff3300',
          color: 'white',
          border: '3px solid #1a1a1a',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '8px 8px 0 #1a1a1a',
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', textTransform: 'uppercase', fontWeight: 900 }}>
              ⚠ Active Emergency
            </h2>
            <p style={{ margin: '8px 0 0', opacity: 0.8 }}>
              {stats.criticalIncidents} critical incident(s) require immediate attention.
            </p>
          </div>
          <button style={{
            background: 'white',
            color: '#ff3300',
            border: '3px solid #1a1a1a',
            padding: '16px 32px',
            fontWeight: 900,
            textTransform: 'uppercase',
            cursor: 'pointer',
            boxShadow: '4px 4px 0 #1a1a1a',
          }}>
            View Details
          </button>
        </div>
      )}
    </div>
  )
}