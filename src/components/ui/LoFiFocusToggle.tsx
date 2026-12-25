import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

export function LoFiFocusToggle() {
  const [playing, setPlaying] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const nodeRef = useRef<ScriptProcessorNode | null>(null)

  useEffect(() => {
    return () => {
      nodeRef.current?.disconnect()
      ctxRef.current?.close().catch(() => {})
    }
  }, [])

  const toggle = () => {
    if (playing) {
      nodeRef.current?.disconnect()
      ctxRef.current?.close().catch(() => {})
      ctxRef.current = null
      nodeRef.current = null
      setPlaying(false)
      return
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      const ctx = new AudioCtx()
      const bufferSize = 4096
      let lastOut = 0.0
      const node = ctx.createScriptProcessor(bufferSize, 1, 1)
      node.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0)
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          output[i] = (lastOut + 0.02 * white) / 1.02
          lastOut = output[i]
          output[i] *= 0.15
        }
      }
      node.connect(ctx.destination)
      ctxRef.current = ctx
      nodeRef.current = node
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title="Toggle ambient brown-noise focus sound"
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
        playing
          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'border-[#CBD6D0] bg-white text-[#434D48] hover:bg-[#F8FAF8] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-300'
      }`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" />
      )}
      <span>{playing ? 'Focus Sound On' : 'Focus Sound'}</span>
    </button>
  )
}
