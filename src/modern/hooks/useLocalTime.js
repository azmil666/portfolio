import { useEffect, useState } from 'react'

function formatKolkataTime() {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
    return `${formatted} IST`
  } catch {
    return 'IST'
  }
}

/**
 * Returns live local time in Asia/Kolkata, updated every 30 seconds.
 */
export function useLocalTime() {
  const [time, setTime] = useState(formatKolkataTime)

  useEffect(() => {
    const id = setInterval(() => {
      setTime(formatKolkataTime())
    }, 30000)
    return () => clearInterval(id)
  }, [])

  return time
}
