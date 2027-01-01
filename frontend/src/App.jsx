
import { useState } from 'react'
import './App.css'

function formatTimeline(value) {
  if (!value || value === 'To be confirmed') {
    return 'To be confirmed'
  }

  return value.replace(/\b[a-z]/g, letter => letter.toUpperCase())
}

function createProjectBrief(data) {
  const confirmedItems = data.confirmed.map(
    item => `- ${item.item}`
  )

  const checklistItems = data.checklist.map(
    item => `- ${item}`
  )

  const unclearItems = data.unclear.map(
    item => `- ${item.item}: ${item.reason}`
  )

  const missingItems = data.missing.map(
    item => `- ${item}`
  )

  const timeline = formatTimeline(data.project_timeline)

  return `PROJECT BRIEF
================================

PROJECT IDENTIFICATION

PROJECT NAME
${data.project_name || 'Website Project'}

PROJECT TYPE
${data.project_type || 'Website Project'}

PROJECT CATEGORY
${data.project_category || 'To be confirmed'}

PROJECT OVERVIEW

Client Request:
${data.original_request}

CONFIRMED REQUIREMENTS

${confirmedItems.length ? confirmedItems.join('\n') : 'To be confirmed'}

DELIVERABLES

${checklistItems.length ? checklistItems.join('\n') : 'To be confirmed'}

UNCLEAR DETAILS

${unclearItems.length ? unclearItems.join('\n') : 'No unclear details detected'}

PENDING DECISIONS

${missingItems.length ? missingItems.join('\n') : 'No missing details detected'}

PROJECT TIMELINE
${timeline}

PROJECT BUDGET
To be confirmed

CONTENT RESPONSIBILITY
${data.content_responsibility || 'To be confirmed'}

Note: This brief is generated from an initial rule-based analysis. Review all details with the client before starting the project.`
}

function App() {
  const [request, setRequest] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editableBrief, setEditableBrief] = useState('')
  const [copied, setCopied] = useState(false)
  const [checkedItems, setCheckedItems] = useState([])

  async function generateBrief() {
    if (!request.trim()) {
      setError('Please enter a project request first.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setEditableBrief('')
    setCopied(false)
    setCheckedItems([])

    try {
      const response = await fetch(
        'https://briefready-backend-h1wp.onrender.com/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ request }),
        }
      )

      if (!response.ok) {
        throw new Error('Unable to analyse the request.')
      }

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      setResult(data)
      setEditableBrief(createProjectBrief(data))

    } catch (err) {
      console.error(err)

      setError(
        'Could not connect to the backend. Please check that Python server is running.'
      )

    } finally {
      setLoading(false)
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)

      setTimeout(() => setCopied(false), 2000)

    } catch (err) {
      setError(
        'Unable to copy. Please select and copy the text manually.'
      )
    }
  }

  function downloadPDF() {
    window.print()
  }

  function toggleChecklist(item) {
    setCheckedItems(previous =>
      previous.includes(item)
        ? previous.filter(value => value !== item)
        : [...previous, item]
    )
  }

  return (
    <div className="app">

      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">B</span>
          BriefReady
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <button
          className="nav-button"
          onClick={() =>
            document.getElementById('request-box')?.focus()
          }
        >
          Get Started
        </button>
      </nav>

      <main id="home">

        <section className="hero">
          <span className="tag">PROJECT BRIEF GENERATOR</span>

          <h1>
            Turn unclear ideas into
            <span> clear project briefs.</span>
          </h1>

          <p>
            Organise client requests, identify missing information
            and create a clear project plan in one place.
          </p>
        </section>

        <section className="workspace">

          <div className="section-heading">
            <div>
              <h2>Project Request</h2>
              <p>Paste the message received from your client.</p>
            </div>

            <span className="status">
              {loading ? 'Analysing...' : 'Ready to analyse'}
            </span>
          </div>

          <textarea
            id="request-box"
            value={request}
            onChange={e => {
              setRequest(e.target.value)
              setResult(null)
              setEditableBrief('')
              setError('')
            }}
            placeholder="Example: I need a modern website for my business with a homepage, contact page and product section. I need it as soon as possible..."
          />

          <div className="input-footer">
            <span>{request.length} characters</span>

            <button
              onClick={generateBrief}
              disabled={loading}
            >
              {loading ? 'Analysing...' : 'Generate Brief →'}
            </button>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

        </section>

        {result && (
          <section className="results">

            {/* Project Identification */}

            <div className="detected-project">

              <div className="detected-project-heading">
                <div>
                  <span className="tag">
                    PROJECT IDENTIFICATION
                  </span>

                  <h2>
                    {result.project_name || 'Website Project'}
                  </h2>

                  <p>
                    Project details identified from your request.
                  </p>
                </div>

                <span className="detected-icon">B</span>
              </div>

              <div className="project-info-grid">

                <div className="project-info-item">
                  <span>PROJECT TYPE</span>
                  <strong>
                    {result.project_type || 'Not identified'}
                  </strong>
                </div>

                <div className="project-info-item">
                  <span>PROJECT CATEGORY</span>
                  <strong>
                    {result.project_category || 'Not identified'}
                  </strong>
                </div>

                <div className="project-info-item">
                  <span>PROJECT TIMELINE</span>
                  <strong>
                    {formatTimeline(result.project_timeline)}
                  </strong>
                </div>

                <div className="project-info-item">
                  <span>CONTENT RESPONSIBILITY</span>
                  <strong>
                    {result.content_responsibility || 'To be confirmed'}
                  </strong>
                </div>

              </div>
            </div>

            {/* Project Analysis */}

            <h2>Project Analysis</h2>

            <p className="result-note">
              Review the extracted information below. Please verify
              the results before sharing them with your client.
            </p>

            <div className="result-grid">

              <div className="result-card">
                <span>01</span>
                <h3>
                  Confirmed ({result.confirmed.length})
                </h3>

                {result.confirmed.length > 0 ? (
                  <ul>
                    {result.confirmed.map((item, index) => (
                      <li key={index}>
                        <strong>{item.item}</strong>
                        <p>
                          Evidence: "{item.evidence}"
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No confirmed requirements detected.</p>
                )}
              </div>

              <div className="result-card">
                <span>02</span>
                <h3>
                  Unclear ({result.unclear.length})
                </h3>

                {result.unclear.length > 0 ? (
                  <ul>
                    {result.unclear.map((item, index) => (
                      <li key={index}>
                        <strong>{item.item}</strong>
                        <p>{item.reason}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No unclear terms detected.</p>
                )}
              </div>

              <div className="result-card">
                <span>03</span>
                <h3>
                  Missing ({result.missing.length})
                </h3>

                {result.missing.length > 0 ? (
                  <ul>
                    {result.missing.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No missing items detected.</p>
                )}
              </div>

            </div>

            {/* Deliverables Checklist */}

            <div className="result-card extra-result">
              <h3>Deliverables Checklist</h3>

              {result.checklist.length > 0 ? (
                <div className="checklist-items">

                  {result.checklist.map((item, index) => (
                    <label
                      className="checklist-item"
                      key={index}
                    >
                      <input
                        type="checkbox"
                        checked={checkedItems.includes(item)}
                        onChange={() => toggleChecklist(item)}
                      />

                      <span
                        className={
                          checkedItems.includes(item)
                            ? 'completed'
                            : ''
                        }
                      >
                        {item}
                      </span>
                    </label>
                  ))}

                </div>
              ) : (
                <p>No specific deliverables detected yet.</p>
              )}
            </div>

            {/* Client Questions */}

            <div className="result-card extra-result">
              <h3>Questions for the Client</h3>

              {result.questions.length > 0 ? (
                <>
                  <ol>
                    {result.questions.map((question, index) => (
                      <li key={index}>{question}</li>
                    ))}
                  </ol>

                  <button
                    className="copy-button"
                    onClick={() =>
                      copyText(result.questions.join('\n'))
                    }
                  >
                    Copy Questions
                  </button>
                </>
              ) : (
                <p>No additional questions generated.</p>
              )}
            </div>

            {/* Original Request */}

            <div className="result-card extra-result">
              <h3>Original Project Request</h3>
              <p>{result.original_request}</p>
            </div>

            {/* Generated Project Brief */}

            <div className="project-brief">

              <div className="brief-heading">
                <div>
                  <span className="tag">
                    YOUR PROJECT DOCUMENT
                  </span>

                  <h2>Generated Project Brief</h2>

                  <p>
                    Review and edit the draft before sharing it.
                  </p>
                </div>

                <div className="brief-actions">

                  <button
                    className="copy-button"
                    onClick={() => copyText(editableBrief)}
                  >
                    {copied ? 'Copied!' : 'Copy Brief'}
                  </button>

                  <button
                    className="download-button"
                    onClick={downloadPDF}
                  >
                    Download PDF ↓
                  </button>

                </div>
              </div>

              <textarea
                className="brief-editor"
                value={editableBrief}
                onChange={e =>
                  setEditableBrief(e.target.value)
                }
                aria-label="Edit generated project brief"
              />

<div className="print-brief">
  {editableBrief.split('\n').map((line, index) => {
    const value = line.trim()

    const sectionHeadings = [
      'PROJECT IDENTIFICATION',
      'PROJECT OVERVIEW',
      'CONFIRMED REQUIREMENTS',
      'DELIVERABLES',
      'UNCLEAR DETAILS',
      'PENDING DECISIONS',
      'PROJECT TIMELINE',
      'PROJECT BUDGET',
      'CONTENT RESPONSIBILITY'
    ]

    if (!value || /^=+$/.test(value)) {
      return null
    }

    if (value === 'PROJECT BRIEF') {
      return <h1 className="pdf-title" key={index}>{value}</h1>
    }

    if (sectionHeadings.includes(value)) {
      return <h2 className="pdf-section-heading" key={index}>{value}</h2>
    }

    if (
      [
        'PROJECT NAME',
        'PROJECT TYPE',
        'PROJECT CATEGORY'
      ].includes(value)
    ) {
      return <h3 className="pdf-subheading" key={index}>{value}</h3>
    }

    if (value.startsWith('- ')) {
      return <p className="pdf-bullet" key={index}>{value.slice(2)}</p>
    }

    if (value === 'Client Request:') {
      return <h3 className="pdf-subheading" key={index}>{value}</h3>
    }

    return <p className="pdf-text" key={index}>{value}</p>
  })}
</div>


              <p className="result-note">
                This is an editable draft. Please confirm pending
                details with the client.
              </p>

            </div>

            <p className="result-note">{result.note}</p>

          </section>
        )}

        {/* Features */}

        <section className="features" id="features">
          <h2>Everything you need to get started</h2>

          <div className="feature-grid">

            <div>
              <h3>Requirement Analysis</h3>
              <p>
                Separate confirmed and unclear project details.
              </p>
            </div>

            <div>
              <h3>Deliverables Checklist</h3>
              <p>
                Organise the work that needs to be completed.
              </p>
            </div>

            <div>
              <h3>Client Questions</h3>
              <p>
                Identify questions that need answers before work begins.
              </p>
            </div>

          </div>
        </section>

      </main>

      <footer id="about">
        <strong>BriefReady</strong>
        <p>Clear requirements. Better projects.</p>
        <span>Built for freelancers and small teams.</span>
      </footer>

    </div>
  )
}

export default App
