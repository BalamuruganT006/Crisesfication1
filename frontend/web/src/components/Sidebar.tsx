'use client'

import clsx from 'clsx'

interface SidebarProps {
  currentView: string
  onNavigate: (view: string) => void
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '01' },
  { id: 'operations', label: 'Operations', icon: '02' },
  { id: 'incidents', label: 'Incidents', icon: '03' },
  { id: 'alerts', label: 'Alerts', icon: '04' },
  { id: 'teams', label: 'Teams', icon: '05' },
  { id: 'resources', label: 'Resources', icon: '06' },
  { id: 'settings', label: 'Settings', icon: '07' },
]

export default function Sidebar({ currentView, onNavigate }: SidebarProps) {
  return (
    <aside style={{ 
      width: '240px', 
      background: '#ff3300', 
      borderRight: '3px solid #1a1a1a',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ padding: '24px', borderBottom: '3px solid #1a1a1a' }}>
        <h1 style={{ 
          fontSize: '18px', 
          fontWeight: 900, 
          color: 'white',
          textTransform: 'uppercase',
          margin: 0,
          lineHeight: 1.1
        }}>
          CRISIS<br/>RESPONSE
        </h1>
        <p style={{ 
          fontSize: '10px', 
          color: 'white', 
          opacity: 0.7,
          marginTop: '8px',
          textTransform: 'uppercase'
        }}>
          National System v1.0
        </p>
      </div>
      <nav style={{ flex: 1 }}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onNavigate(item.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '16px 24px',
                  background: currentView === item.id ? '#1a1a1a' : 'transparent',
                  color: currentView === item.id ? 'white' : 'white',
                  border: 'none',
                  borderBottom: '2px solid #1a1a1a',
                  fontFamily: 'Courier New, monospace',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <span style={{
                  background: currentView === item.id ? '#ff3300' : '#1a1a1a',
                  color: 'white',
                  padding: '2px 6px',
                  fontSize: '10px'
                }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div style={{ padding: '24px', borderTop: '3px solid #1a1a1a' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: '#1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>
            ADM
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold' }}>Admin</p>
            <p style={{ margin: 0, fontSize: '10px', opacity: 0.7 }}>● ONLINE</p>
          </div>
        </div>
      </div>
    </aside>
  )
}