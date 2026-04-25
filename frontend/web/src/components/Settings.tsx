'use client'

import { useState } from 'react'

export default function Settings() {
  const [apiUrl, setApiUrl] = useState('http://localhost:8000')
  const [notifications, setNotifications] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
      
      {/* API Configuration */}
      <div style={{
        background: 'white',
        border: '3px solid #1a1a1a',
        padding: '24px',
        boxShadow: '8px 8px 0 #1a1a1a',
      }}>
        <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase', background: '#1a1a1a', color: 'white', padding: '8px 16px' }}>
          API Configuration
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', textTransform: 'uppercase' }}>
              API URL
            </label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="brutal-input"
            />
          </div>
          <button className="brutal-btn" style={{ background: '#00cc66', alignSelf: 'flex-start' }}>
            Test Connection
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div style={{
        background: 'white',
        border: '3px solid #1a1a1a',
        padding: '24px',
        boxShadow: '8px 8px 0 #1a1a1a',
      }}>
        <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase', background: '#1a1a1a', color: 'white', padding: '8px 16px' }}>
          Notifications
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '16px',
            cursor: 'pointer',
            padding: '16px',
            background: notifications ? '#00cc66' : 'white',
            color: notifications ? 'white' : '#1a1a1a',
            border: '3px solid #1a1a1a',
          }}>
            <input 
              type="checkbox" 
              checked={notifications} 
              onChange={(e) => setNotifications(e.target.checked)}
              style={{ width: '24px', height: '24px' }}
            />
            <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
              Enable Push Notifications
            </span>
          </label>
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '16px',
            cursor: 'pointer',
            padding: '16px',
            background: autoRefresh ? '#00cc66' : 'white',
            color: autoRefresh ? 'white' : '#1a1a1a',
            border: '3px solid #1a1a1a',
          }}>
            <input 
              type="checkbox" 
              checked={autoRefresh} 
              onChange={(e) => setAutoRefresh(e.target.checked)}
              style={{ width: '24px', height: '24px' }}
            />
            <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
              Auto-refresh Dashboard (30s)
            </span>
          </label>
        </div>
      </div>

      {/* Account */}
      <div style={{
        background: 'white',
        border: '3px solid #1a1a1a',
        padding: '24px',
        boxShadow: '8px 8px 0 #1a1a1a',
      }}>
        <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase', background: '#1a1a1a', color: 'white', padding: '8px 16px' }}>
          Account
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>Email</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>admin@crisis.gov</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>Role</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>Administrator</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>Status</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold', color: '#00cc66' }}>● Active</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>Last Login</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>Today, 09:42</p>
          </div>
        </div>
        <button style={{
          marginTop: '16px',
          background: 'white',
          color: '#ff3300',
          border: '3px solid #1a1a1a',
          padding: '12px 24px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          cursor: 'pointer',
        }}>
          Sign Out
        </button>
      </div>

      {/* System Info */}
      <div style={{
        background: '#1a1a1a',
        color: 'white',
        border: '3px solid #1a1a1a',
        padding: '24px',
      }}>
        <h3 style={{ margin: '0 0 16px', textTransform: 'uppercase', opacity: 0.7 }}>System Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
          <div>
            <p style={{ margin: 0, opacity: 0.5 }}>Version</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>1.0.0</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.5 }}>Environment</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>Development</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.5 }}>API Status</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold', color: '#00cc66' }}>● Connected</p>
          </div>
          <div>
            <p style={{ margin: 0, opacity: 0.5 }}>Database</p>
            <p style={{ margin: '4px 0 0', fontWeight: 'bold' }}>In-Memory</p>
          </div>
        </div>
      </div>
    </div>
  )
}