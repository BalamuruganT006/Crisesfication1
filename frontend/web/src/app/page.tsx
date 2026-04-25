'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import Dashboard from '@/components/Dashboard'
import Operations from '@/components/Operations'
import Incidents from '@/components/Incidents'
import Alerts from '@/components/Alerts'
import Teams from '@/components/Teams'
import Resources from '@/components/Resources'
import Settings from '@/components/Settings'

export default function Home() {
  const [currentView, setCurrentView] = useState('dashboard')

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />
      case 'operations':
        return <Operations />
      case 'incidents':
        return <Incidents />
      case 'alerts':
        return <Alerts />
      case 'teams':
        return <Teams />
      case 'resources':
        return <Resources />
      case 'settings':
        return <Settings />
      default:
        return <Dashboard />
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      <main style={{ flex: 1, background: '#fafafa' }}>
        <header style={{ 
          background: '#1a1a1a', 
          color: 'white',
          padding: '24px 32px',
          borderBottom: '3px solid #1a1a1a'
        }}>
          <h1 style={{ 
            fontSize: '24px', 
            fontWeight: 900, 
            textTransform: 'uppercase',
            margin: 0,
            letterSpacing: '-1px'
          }}>
            Crisis Response // {currentView}
          </h1>
        </header>
        <div style={{ padding: '32px' }}>
          {renderView()}
        </div>
      </main>
    </div>
  )
}