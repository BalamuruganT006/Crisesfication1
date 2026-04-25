'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'

interface TeamMember {
  id: number
  name: string
  role: string
  status: string
  skills: string[]
  availability: string
}

interface Team {
  id: number
  name: string
  type: string
  members: TeamMember[]
  status: string
  current_incident?: string
}

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchTeams()
  }, [filter])

  const fetchTeams = async () => {
    setLoading(true)
    try {
      const data = await api.getTeams?.() || []
      if (data.length === 0) throw new Error('No data')
    } catch (err) {
      setError('Using sample data')
      setTeams([
        {
          id: 1,
          name: 'Alpha Response Team',
          type: 'Medical',
          status: 'active',
          current_incident: 'District 5 - Flood Response',
          members: [
            { id: 1, name: 'Sarah Chen', role: 'Team Lead', status: 'active', skills: ['ALS', 'Search & Rescue'], availability: 'on-call' },
            { id: 2, name: 'Mike Torres', role: 'Paramedic', status: 'active', skills: ['ALS', 'Hazmat'], availability: 'on-call' },
            { id: 3, name: 'James Wilson', role: 'EMT', status: 'active', skills: ['BLS', 'Extrication'], availability: 'on-call' },
          ],
        },
        {
          id: 2,
          name: 'Bravo Fire Squad',
          type: 'Fire',
          status: 'deployed',
          current_incident: 'Industrial Zone - Structure Fire',
          members: [
            { id: 4, name: 'Robert Kim', role: 'Captain', status: 'deployed', skills: ['Fire Suppression', 'Incident Command'], availability: 'deployed' },
            { id: 5, name: 'David Park', role: 'Firefighter', status: 'deployed', skills: ['Fire Suppression', 'Rescue'], availability: 'deployed' },
          ],
        },
        {
          id: 3,
          name: 'Charlie Search & Rescue',
          type: 'SAR',
          status: 'standby',
          members: [
            { id: 6, name: 'Lisa Anderson', role: 'Team Lead', status: 'standby', skills: ['Urban SAR', 'K9'], availability: 'on-call' },
            { id: 7, name: 'K9 Unit Max', role: 'Search Dog', status: 'standby', skills: ['Scent Tracking'], availability: 'on-call' },
          ],
        },
        {
          id: 4,
          name: 'Delta Logistics',
          type: 'Support',
          status: 'active',
          members: [
            { id: 8, name: 'Maria Garcia', role: 'Coordinator', status: 'active', skills: ['Logistics', 'Communications'], availability: 'on-call' },
          ],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active': return { bg: '#00cc66', color: 'white' }
      case 'deployed': return { bg: '#ff3300', color: 'white' }
      case 'standby': return { bg: '#0066ff', color: 'white' }
      default: return { bg: '#666666', color: 'white' }
    }
  }

  const roleIcons: Record<string, string> = {
    'Team Lead': '👨‍🚀',
    'Captain': '👨‍🚒',
    'Paramedic': '👨‍⚕️',
    'EMT': '👨‍⚕️',
    'Firefighter': '👨‍🚒',
    'Coordinator': '📋',
    'Search Dog': '🐕',
  }

  const getRoleIcon = (role: string) => roleIcons[role] || '👤'

  const filtered = filter === 'all' ? teams : teams.filter(t => t.status === filter)

  const statusCounts = {
    active: teams.filter(t => t.status === 'active').length,
    deployed: teams.filter(t => t.status === 'deployed').length,
    standby: teams.filter(t => t.status === 'standby').length,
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

      {/* Header Actions */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'active', 'deployed', 'standby'].map((s) => (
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
              {s} ({s === 'all' ? teams.length : statusCounts[s as keyof typeof statusCounts]})
            </button>
          ))}
        </div>
        <button className="brutal-btn" style={{ background: '#ff3300' }}>
          + Create Team
        </button>
      </div>

      {/* Status Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div style={{ background: '#00cc66', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Active Teams</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>{statusCounts.active}</p>
        </div>
        <div style={{ background: '#ff3300', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Deployed</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>{statusCounts.deployed}</p>
        </div>
        <div style={{ background: '#0066ff', color: 'white', padding: '24px', border: '3px solid #1a1a1a' }}>
          <p style={{ margin: 0, fontSize: '12px', textTransform: 'uppercase', opacity: 0.8 }}>Standby</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 900 }}>{statusCounts.standby}</p>
        </div>
      </div>

      {/* Teams Grid */}
      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          {filtered.map((team) => (
            <div key={team.id} style={{
              background: 'white',
              border: '3px solid #1a1a1a',
              boxShadow: '8px 8px 0 #1a1a1a',
            }}>
              {/* Team Header */}
              <div style={{
                background: '#1a1a1a',
                color: 'white',
                padding: '16px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <h3 style={{ margin: 0, fontSize: '16px', textTransform: 'uppercase' }}>{team.name}</h3>
                <span style={{
                  background: getStatusStyle(team.status).bg,
                  color: getStatusStyle(team.status).color,
                  padding: '4px 12px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  fontSize: '10px',
                }}>
                  {team.status}
                </span>
              </div>

              {/* Team Body */}
              <div style={{ padding: '24px' }}>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>
                    Type: <strong>{team.type}</strong>
                  </span>
                  <span style={{ fontSize: '12px', opacity: 0.7, textTransform: 'uppercase' }}>
                    Members: <strong>{team.members.length}</strong>
                  </span>
                </div>

                {team.current_incident && (
                  <div style={{
                    background: '#fff3cd',
                    border: '2px solid #1a1a1a',
                    padding: '8px 12px',
                    marginBottom: '16px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}>
                    📍 Current: {team.current_incident}
                  </div>
                )}

                {/* Members */}
                <div style={{ borderTop: '2px solid #1a1a1a', paddingTop: '16px' }}>
                  <p style={{ margin: '0 0 12px', fontSize: '10px', textTransform: 'uppercase', opacity: 0.7 }}>
                    Team Members
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {team.members.map((member) => (
                      <div key={member.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px',
                        background: '#f5f5f5',
                        border: '1px solid #1a1a1a',
                      }}>
                        <span style={{ fontSize: '20px' }}>{getRoleIcon(member.role)}</span>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '12px' }}>{member.name}</p>
                          <p style={{ margin: 0, fontSize: '10px', opacity: 0.7 }}>{member.role}</p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                          <span style={{
                            fontSize: '8px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                          }}>
                            {member.availability}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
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
          Loading teams...
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div style={{
          background: 'white',
          border: '3px solid #1a1a1a',
          padding: '48px',
          textAlign: 'center',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        }}>
          No teams found
        </div>
      )}
    </div>
  )
}