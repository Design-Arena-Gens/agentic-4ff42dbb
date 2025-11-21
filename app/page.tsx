'use client'

import { useState, useEffect } from 'react'

export default function Home() {
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [config, setConfig] = useState({
    spreadsheetId: '',
    sheetName: 'Sheet1',
    apiKey: '',
    pollInterval: 10
  })

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 50))
  }

  const startMonitoring = async () => {
    if (!config.spreadsheetId || !config.apiKey) {
      addLog('❌ Error: Please provide Spreadsheet ID and API Key')
      return
    }

    setIsMonitoring(true)
    addLog('🚀 Agent started monitoring Google Sheet...')

    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/check-sheet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(config)
        })

        const data = await response.json()

        if (data.newOrders && data.newOrders.length > 0) {
          data.newOrders.forEach((order: any) => {
            addLog(`📦 New order detected: ${order.orderNumber || order.customerName}`)
            addLog(`✅ Sent to delivery company: ${order.deliveryCompany}`)
          })
        }
      } catch (error) {
        addLog(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }, config.pollInterval * 1000)

    // Store interval ID
    ;(window as any).monitoringInterval = interval
  }

  const stopMonitoring = () => {
    setIsMonitoring(false)
    if ((window as any).monitoringInterval) {
      clearInterval((window as any).monitoringInterval)
    }
    addLog('⏸️ Agent stopped')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: 'bold',
          marginBottom: '10px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          🤖 AI Delivery Agent
        </h1>
        <p style={{ color: '#666', marginBottom: '30px' }}>
          Automatically sends orders to delivery companies when you check the yellow cell
        </p>

        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>Configuration</h2>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#333' }}>
              Google Spreadsheet ID
            </label>
            <input
              type="text"
              placeholder="1abc...xyz (from the URL)"
              value={config.spreadsheetId}
              onChange={(e) => setConfig({ ...config, spreadsheetId: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#333' }}>
              Sheet Name
            </label>
            <input
              type="text"
              placeholder="Sheet1"
              value={config.sheetName}
              onChange={(e) => setConfig({ ...config, sheetName: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#333' }}>
              Google API Key
            </label>
            <input
              type="password"
              placeholder="AIza..."
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#333' }}>
              Check Interval (seconds)
            </label>
            <input
              type="number"
              value={config.pollInterval}
              onChange={(e) => setConfig({ ...config, pollInterval: parseInt(e.target.value) || 10 })}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!isMonitoring ? (
              <button
                onClick={startMonitoring}
                style={{
                  flex: 1,
                  padding: '15px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                ▶️ Start Agent
              </button>
            ) : (
              <button
                onClick={stopMonitoring}
                style={{
                  flex: 1,
                  padding: '15px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                ⏸️ Stop Agent
              </button>
            )}
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px' }}>
            Activity Log {isMonitoring && <span style={{ color: '#10b981' }}>● Live</span>}
          </h2>
          <div style={{
            background: '#1a1a1a',
            borderRadius: '10px',
            padding: '20px',
            maxHeight: '400px',
            overflowY: 'auto',
            fontFamily: 'monospace',
            fontSize: '13px'
          }}>
            {logs.length === 0 ? (
              <div style={{ color: '#666' }}>Waiting for activity...</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} style={{ color: '#e0e0e0', marginBottom: '8px' }}>
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{
          marginTop: '30px',
          padding: '20px',
          background: '#f8f9fa',
          borderRadius: '10px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px' }}>📋 Setup Instructions</h3>
          <ol style={{ marginLeft: '20px', color: '#666', lineHeight: '1.8' }}>
            <li>Create a Google Sheet with columns: Customer Name, Address, Phone, Delivery Company, Status (with yellow background for checkbox column)</li>
            <li>Get your Spreadsheet ID from the URL: docs.google.com/spreadsheets/d/<strong>SPREADSHEET_ID</strong>/edit</li>
            <li>Create a Google API Key with Sheets API enabled at <a href="https://console.cloud.google.com" target="_blank" style={{ color: '#667eea' }}>console.cloud.google.com</a></li>
            <li>Make your sheet public (Share → Anyone with link can view)</li>
            <li>Configure the agent above and start monitoring</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
