import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Keep accidental HTML out of the rendered output while preserving line breaks.
// react-markdown does not parse raw HTML by default; this also removes literal
// tag text sometimes returned by models (for example, <br>).
function cleanAdvice(markdown) {
  return String(markdown ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
}

export default function AIAdvice({ message, className = '' }) {
  const content = cleanAdvice(message)
  if (!content.trim()) return <p className="ai-advice-empty">No guidance was returned. Try refreshing your roadmap.</p>

  return <div className={`ai-advice ${className}`.trim()}>
    <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
  </div>
}
