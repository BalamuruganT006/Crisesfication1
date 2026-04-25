const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

class ApiService {
  private token: string | null = null

  private async getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }
    return headers
  }

  async login(username: string, password: string) {
    const response = await fetch(`${API_URL}/api/v1/users/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    if (!response.ok) throw new Error('Login failed')
    const data = await response.json()
    this.token = data.access_token
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', this.token)
    }
    return data
  }

  async logout() {
    this.token = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
  }

  async checkAuth() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token')
    }
    return this.token ? true : false
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...await this.getHeaders(),
        ...options.headers,
      },
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }))
      throw new Error(error.detail || 'Request failed')
    }
    return response.json()
  }

  // Incidents
  async getIncidents(params?: { priority?: string; status?: string; limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as Record<string, string>)
    return this.request<any[]>(`/api/v1/incidents?${query}`)
  }

  async getIncident(id: number) {
    return this.request<any>(`/api/v1/incidents/${id}`)
  }

  async createIncident(data: {
    title: string
    description?: string
    incident_type: string
    priority: string
    latitude: number
    longitude: number
    address?: string
  }) {
    return this.request<any>('/api/v1/incidents', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateIncident(id: number, data: Partial<{
    title: string
    description: string
    priority: string
    status: string
  }>) {
    return this.request<any>(`/api/v1/incidents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteIncident(id: number) {
    return this.request<void>(`/api/v1/incidents/${id}`, {
      method: 'DELETE',
    })
  }

  // Alerts
  async getAlerts(params?: { level?: string; status?: string; limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as Record<string, string>)
    return this.request<any[]>(`/api/v1/alerts?${query}`)
  }

  async getAlert(id: number) {
    return this.request<any>(`/api/v1/alerts/${id}`)
  }

  async createAlert(data: {
    title: string
    description?: string
    level: string
    area?: string
  }) {
    return this.request<any>('/api/v1/alerts', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateAlert(id: number, data: Partial<{
    title: string
    description: string
    level: string
    area: string
    status: string
  }>) {
    return this.request<any>(`/api/v1/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteAlert(id: number) {
    return this.request<void>(`/api/v1/alerts/${id}`, {
      method: 'DELETE',
    })
  }

  // Resources
  async getResources(params?: { resource_type?: string; status?: string; limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as Record<string, string>)
    return this.request<any[]>(`/api/v1/resources?${query}`)
  }

  async getResource(id: number) {
    return this.request<any>(`/api/v1/resources/${id}`)
  }

  async createResource(data: {
    name: string
    resource_type: string
    quantity?: number
    latitude?: number
    longitude?: number
  }) {
    return this.request<any>('/api/v1/resources', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateResource(id: number, data: Partial<{
    name: string
    quantity: number
    status: string
  }>) {
    return this.request<any>(`/api/v1/resources/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteResource(id: number) {
    return this.request<void>(`/api/v1/resources/${id}`, {
      method: 'DELETE',
    })
  }

  // Users
  async getUsers() {
    return this.request<any[]>('/api/v1/users')
  }

  async getCurrentUser() {
    return this.request<any>('/api/v1/users/me')
  }

  async registerUser(data: {
    email: string
    username: string
    password: string
    full_name?: string
  }) {
    return this.request<any>('/api/v1/users/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Teams
  async getTeams(params?: { status?: string; team_type?: string; limit?: number }) {
    const query = new URLSearchParams(params as Record<string, string>)
    return this.request<any[]>(`/api/v1/teams?${query}`)
  }

  async getTeam(id: number) {
    return this.request<any>(`/api/v1/teams/${id}`)
  }

  async createTeam(data: {
    name: string
    team_type: string
    member_ids?: number[]
  }) {
    return this.request<any>('/api/v1/teams', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Stats
  async getStats() {
    const [incidents, alerts] = await Promise.all([
      this.getIncidents({ limit: 1000 }),
      this.getAlerts({ limit: 1000 }),
    ])
    
    return {
      totalIncidents: incidents.length,
      activeAlerts: alerts.filter((a: any) => a.status === 'active').length,
      criticalIncidents: incidents.filter((i: any) => i.priority === 'critical').length,
      resolvedToday: incidents.filter((i: any) => i.status === 'resolved').length,
    }
  }
}

export const api = new ApiService()
export default api