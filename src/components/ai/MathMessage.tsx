import katex from 'katex'
import 'katex/dist/katex.min.css'

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function renderInlineFormatting(text: string): string {
  // Preserve inline code spans first
  const codeSegments: string[] = []
  let processed = text.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    const idx = codeSegments.length
    codeSegments.push(
      `<code class="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[12px] dark:bg-slate-800">${escapeHtml(code)}</code>`,
    )
    return `@@CODE_${idx}@@`
  })

  // Render inline LaTeX ($...$ or \(...\))
  const mathSegments: string[] = []
  processed = processed.replace(
    /\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g,
    (_m, parenMath?: string, dollarMath?: string) => {
      const expr = (parenMath ?? dollarMath ?? '').trim()
      if (!expr) return ''
      const idx = mathSegments.length
      mathSegments.push(
        katex.renderToString(expr, {
          displayMode: false,
          throwOnError: false,
          strict: false,
        }),
      )
      return `@@MATH_${idx}@@`
    },
  )

  // Escape remaining plain text, then apply bold (**text**)
  processed = escapeHtml(processed).replace(
    /\*\*([^*\n]+)\*\*/g,
    '<strong class="font-semibold">$1</strong>',
  )

  processed = processed.replace(/@@MATH_(\d+)@@/g, (_m, i: string) => {
    return mathSegments[Number(i)] ?? ''
  })
  processed = processed.replace(/@@CODE_(\d+)@@/g, (_m, i: string) => {
    return codeSegments[Number(i)] ?? ''
  })

  return processed
}

function renderRichMathHtml(content: string): string {
  const blocks: string[] = []
  // Split out display math ($$...$$ or \[...\])
  const tokenPattern = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tokenPattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const before = content.slice(lastIndex, match.index)
      blocks.push(renderInlineFormatting(before).replaceAll('\n', '<br />'))
    }
    const expr = (match[1] ?? match[2] ?? '').trim()
    if (expr) {
      blocks.push(
        `<div class="my-2 overflow-x-auto py-1">${katex.renderToString(expr, {
          displayMode: true,
          throwOnError: false,
          strict: false,
        })}</div>`,
      )
    }
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < content.length) {
    blocks.push(
      renderInlineFormatting(content.slice(lastIndex)).replaceAll('\n', '<br />'),
    )
  }

  return blocks.join('')
}

export function MathMessage({ content }: { content: string }) {
  return (
    <div
      className="space-y-1 text-sm leading-relaxed break-words [&_.katex]:text-[0.95em]"
      // Escaped & sanitized before KaTeX rendering
      dangerouslySetInnerHTML={{ __html: renderRichMathHtml(content) }}
    />
  )
}
