import { describe, expect, it } from 'vitest'
import { escapeHtml } from '../escapeHtml'

describe('escapeHtml', () => {
  it('escapes script tags and HTML injection payloads', () => {
    const payload = `<script>alert("xss")</script><img src=x onerror='evil()'>&`
    expect(escapeHtml(payload)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&lt;img src=x onerror=&#39;evil()&#39;&gt;&amp;',
    )
  })

  it('handles nullish values safely', () => {
    expect(escapeHtml(null)).toBe('')
    expect(escapeHtml(undefined)).toBe('')
  })
})
