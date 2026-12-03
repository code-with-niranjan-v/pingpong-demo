import { useEffect, useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function App() {
  const [message, setMessage] = useState('ping')
  const [result, setResult] = useState(null)
  const [receivedMessages, setReceivedMessages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadMessages() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/messages`)
        if (response.ok) {
          setReceivedMessages(await response.json())
        }
      } catch {
        // The receiver will appear again automatically when the backend is available.
      }
    }

    loadMessages()
    const interval = window.setInterval(loadMessages, 1500)
    return () => window.clearInterval(interval)
  }, [])

  async function sendMessage(event) {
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
          Send a message to the IP configured in <code>application.properties</code>
          . Messages received from the other computer appear below automatically.
        </p>

        <form onSubmit={sendMessage}>
          <label htmlFor="message">Message</label>
          <div className="input-row">
            <input
              id="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type a message"
            />
            <button type="submit" disabled={loading || !message.trim()}>
              {loading ? 'Sending...' : 'Send message'}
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
              <p>Receiver: <code>{result.receiverIp}:{result.receiverPort}</code></p>
            )}
            <pre>{typeof result.response === 'string'
              ? result.response
              : JSON.stringify(result.response, null, 2)}</pre>
          </div>
        )}

        <section className="messages">
          <div className="messages-heading">
            <h2>Received messages</h2>
            <span>{receivedMessages.length}</span>
          </div>

          {receivedMessages.length === 0 ? (
            <p className="empty">Waiting for a message...</p>
          ) : (
            <div className="message-list">
              {[...receivedMessages].reverse().map((item, index) => (
                <article className="message" key={`${item.timestamp}-${index}`}>
                  <strong>{item.message}</strong>
                  <time>{new Date(item.timestamp).toLocaleString()}</time>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
