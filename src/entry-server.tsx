import { renderToString } from 'react-dom/server'
import {
  PrerenderPage,
  ROUTE_SEO_LIST,
  type RouteSeoMeta,
} from './components/seo/PrerenderLanding'

export { ROUTE_SEO_LIST }

export function renderRoute(meta: RouteSeoMeta): string {
  return renderToString(<PrerenderPage meta={meta} />)
}
