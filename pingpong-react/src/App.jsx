import { useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function App() {
  const [message, setMessage] = useState('ping')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  async function sendPing(event) {
    event.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/ping?message=${encodeURIComponent(message)}`,
      )
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        status: 'error',
        response: error instanceof Error ? error.message : 'Could not reach the backend',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="ping-app">
      <section className="panel">
        <p className="eyebrow">HTTP DEMO</p>
        <h1>Ping Pong</h1>
        <p className="subtitle">
          Send a request to the Spring backend. It forwards the message to the IP
          configured in <code>application.properties</code>.
        </p>

        <form onSubmit={sendPing}>
          <label htmlFor="message">Message</label>
          <div className="input-row">
            <input
              id="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type a message"
            />
            <button type="submit" disabled={loading || !message.trim()}>
              {loading ? 'Sending...' : 'Send ping'}
            </button>
          </div>
        </form>

        {result && (
          <div className={`result ${result.status === 'error' ? 'error' : ''}`}>
            <div className="result-heading">
              <span>{result.status === 'success' ? 'Pong received' : 'Request failed'}</span>
              {result.roundTripMilliseconds !== undefined && (
                <strong>{result.roundTripMilliseconds} ms</strong>
              )}
            </div>

            {result.receiverIp && (
              <p>
                Receiver: <code>{result.receiverIp}:{result.receiverPort}</code>
              </p>
            )}
            <pre>{typeof result.response === 'string'
              ? result.response
              : JSON.stringify(result.response, null, 2)}</pre>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
