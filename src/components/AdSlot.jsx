import { useEffect, useRef } from 'react'
import { ADS } from '../config/ads'

// Renders an ad slot only when enabled in src/config/ads.js.
export default function AdSlot({ slot = 'banner', className = '' }) {
  const ref = useRef(null)
  const conf = ADS[slot]
  const active = ADS.enabled && conf?.enabled && conf?.code

  useEffect(() => {
    if (active && ref.current) ref.current.innerHTML = conf.code
  }, [active, conf])

  if (!active) return null
  return <div ref={ref} className={className} aria-label={`${slot} ad`} />
}
