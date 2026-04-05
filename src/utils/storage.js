/**
 * storage.js — localStorage helpers
 * Isolated so switching to IndexedDB or a remote API later is a one-file change.
 */

const HISTORY_KEY = 'pomo:history'
const MAX_SESSIONS = 200   // keep last 200 sessions

export function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    } catch {
        return []
    }
}

/**
 * @param {object} session - { id, date, activity, duration, phase }
 * @returns {Array} updated history
 */
export function saveSession(session) {
    const history = getHistory()
    const updated = [session, ...history].slice(0, MAX_SESSIONS)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
    return updated
}

export function clearHistory() {
    localStorage.removeItem(HISTORY_KEY)
    return []
}

/**
 * Group sessions by calendar day (YYYY-MM-DD)
 */
export function groupByDay(history) {
    return history.reduce((acc, session) => {
        const day = session.date.slice(0, 10)
        if (!acc[day]) acc[day] = []
        acc[day].push(session)
        return acc
    }, {})
}

/**
 * Format seconds → "25 min" or "1 h 30 min"
 */
export function formatDuration(seconds) {
    if (seconds < 60) return `${seconds} seg`
    const m = Math.floor(seconds / 60)
    const h = Math.floor(m / 60)
    if (h === 0) return `${m} min`
    return `${h} h ${m % 60} min`
}

/**
 * Format ISO date string to readable local date
 */
export function formatDate(isoString) {
    const date = new Date(isoString)
    return date.toLocaleDateString('es-MX', {
        weekday: 'long', day: 'numeric', month: 'long'
    })
}

export function formatTime(isoString) {
    return new Date(isoString).toLocaleTimeString('es-MX', {
        hour: '2-digit', minute: '2-digit'
    })
}