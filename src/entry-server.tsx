import { renderToString } from 'react-dom/server'
import { PrerenderLanding } from './components/seo/PrerenderLanding'

export function render(): string {
  return renderToString(<PrerenderLanding />)
}
