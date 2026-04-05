/**
 * audio.js — Web Audio API alarm sounds
 * No external dependencies. Generates tones procedurally.
 */

let audioCtx = null

function getCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    return audioCtx
}

function beep(frequency, duration, volume = 0.4, type = 'sine', delay = 0) {
    const ctx = getCtx()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.8, ctx.currentTime + delay + duration)

    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay)
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration)

    oscillator.start(ctx.currentTime + delay)
    oscillator.stop(ctx.currentTime + delay + duration)
}

/**
 * Play a pleasant 3-chime alarm when a phase ends.
 */
export function playAlarm() {
    try {
        // Three ascending chimes
        beep(523.25, 0.3, 0.35, 'sine', 0)      // C5
        beep(659.25, 0.3, 0.35, 'sine', 0.35)   // E5
        beep(783.99, 0.5, 0.35, 'sine', 0.70)   // G5
    } catch (err) {
        console.warn('Audio playback failed:', err)
    }
}

/**
 * Play a subtle tick sound (optional, for UI feedback).
 */
export function playTick() {
    try {
        beep(1000, 0.04, 0.05, 'square', 0)
    } catch (err) {
        // silent fail
    }
}