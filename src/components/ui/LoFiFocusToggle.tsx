import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import {
  isFocusAudioPlaying,
  subscribeFocusAudio,
  toggleFocusAudio,
} from '../../services/focusAudio'

export function LoFiFocusToggle() {
  const [playing, setPlaying] = useState<boolean>(isFocusAudioPlaying)

  useEffect(() => subscribeFocusAudio(setPlaying), [])

  const toggle = () => {
    void toggleFocusAudio()
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      title="Toggle persistent brown-noise focus sound (plays across pages & background)"
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
        playing
          ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
          : 'border-[#CBD6D0] bg-white text-[#434D48] hover:bg-[#F8FAF8] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
      }`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{playing ? 'Focus Sound On' : 'Focus Sound'}</span>
    </button>
  )
}
