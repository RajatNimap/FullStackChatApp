import * as signalR from '@microsoft/signalr'
import { API_BASE_URL } from '@/api/axios'

type EventCallback = (...args: any[]) => void

class SignalRService {
  private connection: signalR.HubConnection | null = null
  private listeners = new Map<string, EventCallback[]>()

  async connect(): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) return

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/chat`, {
        accessTokenFactory: () => localStorage.getItem('authToken') ?? '',
      })
      .withAutomaticReconnect([1000, 3000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Warning)
      .build()

    this.connection.onreconnected(() => {
      console.log('[SignalR] Reconnected')
    })

    this.connection.onclose(() => {
      console.log('[SignalR] Connection closed')
    })

    // Reattach listeners
    this.listeners.forEach((cbs, event) => {
      cbs.forEach((cb) => this.connection!.on(event, cb))
    })

    await this.connection.start()
    console.log('[SignalR] Connected')
  }

  async disconnect(): Promise<void> {
    await this.connection?.stop()
    this.connection = null
  }

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) this.listeners.set(event, [])
    this.listeners.get(event)!.push(callback)
    this.connection?.on(event, callback)
  }

  off(event: string, callback: EventCallback): void {
    const cbs = this.listeners.get(event) ?? []
    const idx = cbs.indexOf(callback)
    if (idx > -1) cbs.splice(idx, 1)
    this.connection?.off(event, callback)
  }

  async invoke(method: string, ...args: any[]): Promise<any> {
    if (this.connection?.state !== signalR.HubConnectionState.Connected)
      throw new Error('Not connected')
    return this.connection.invoke(method, ...args)
  }

  get isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected
  }
  async start(): Promise<void> {
    if (this.connection) {
      await this.connection.start();
    }
  }
   getConnection(): signalR.HubConnection | null {
    return this.connection; // Assuming 'connection' is the private HubConnection property
  }
}

export const signalRService = new SignalRService()
