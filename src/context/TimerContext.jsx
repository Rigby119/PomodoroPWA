/**
 * TimerContext
 * Central state for the Pomodoro app.
 * All timer state, phase config, and session actions live here
 * so any future feature can consume without prop-drilling.
 */
import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react'
import { playAlarm } from '../utils/audio'
import { saveSession, getHistory } from '../utils/storage'

import { GiTomato } from "react-icons/gi";

/* ── Phase definitions ─────────────────────────────────── */
export const PHASES = {
    WORK: { id: 'WORK', label: 'Trabajo', defaultMinutes: 25, accentVar: '--accent' },
    SHORT_REST: { id: 'SHORT_REST', label: 'Descanso corto', defaultMinutes: 5, accentVar: '--accent-rest' },
    LONG_REST: { id: 'LONG_REST', label: 'Descanso largo', defaultMinutes: 15, accentVar: '--accent-long' },
}
export const PHASE_ORDER = ['WORK', 'SHORT_REST', 'WORK', 'SHORT_REST', 'WORK', 'SHORT_REST', 'WORK', 'LONG_REST']

/* ── Initial state ─────────────────────────────────────── */
const DEFAULT_DURATIONS = {
    WORK: 25 * 60,
    SHORT_REST: 5 * 60,
    LONG_REST: 15 * 60,
}

function buildInitialState() {
    const stored = JSON.parse(localStorage.getItem('pomo:settings') || '{}')
    const durations = { ...DEFAULT_DURATIONS, ...stored.durations }
    return {
        phase: 'WORK',
        phaseIndex: 0,
        durations,
        timeLeft: durations.WORK,
        running: false,
        pomodorosToday: 0,
        currentActivity: '',
        history: getHistory(),
        soundEnabled: stored.soundEnabled ?? true,
    }
}

/* ── Reducer ───────────────────────────────────────────── */
function reducer(state, action) {
    switch (action.type) {
        case 'TICK':
            return { ...state, timeLeft: Math.max(0, state.timeLeft - 1) }

        case 'START':
            return { ...state, running: true }

        case 'PAUSE':
            return { ...state, running: false }

        case 'RESET':
            return {
                ...state,
                running: false,
                timeLeft: state.durations[state.phase],
            }

        case 'SKIP':
        case 'NEXT_PHASE': {
            const nextIndex = (state.phaseIndex + 1) % PHASE_ORDER.length
            const nextPhase = PHASE_ORDER[nextIndex]
            return {
                ...state,
                running: false,
                phase: nextPhase,
                phaseIndex: nextIndex,
                timeLeft: state.durations[nextPhase],
            }
        }

        case 'COMPLETE_WORK': {
            const newPomodoros = state.pomodorosToday + 1
            const session = {
                id: Date.now(),
                date: new Date().toISOString(),
                activity: state.currentActivity || '—',
                duration: state.durations.WORK,
                phase: 'WORK',
            }
            const history = saveSession(session)
            return {
                ...state,
                pomodorosToday: newPomodoros,
                history,
                currentActivity: '',
            }
        }

        case 'COMPLETE_REST': {
            const session = {
                id: Date.now(),
                date: new Date().toISOString(),
                activity: state.phase === 'SHORT_REST' ? 'Descanso corto' : 'Descanso largo',
                duration: state.durations[state.phase],
                phase: state.phase,
            }
            const history = saveSession(session)
            return { ...state, history }
        }

        case 'SET_PHASE': {
            const phase = action.payload
            const newIndex = PHASE_ORDER.findIndex((p, i) => p === phase && i >= state.phaseIndex) ?? 0
            return {
                ...state,
                running: false,
                phase,
                phaseIndex: newIndex >= 0 ? newIndex : PHASE_ORDER.indexOf(phase),
                timeLeft: state.durations[phase],
            }
        }

        case 'SET_DURATION': {
            const durations = { ...state.durations, [action.phase]: action.seconds }
            localStorage.setItem('pomo:settings', JSON.stringify({
                ...JSON.parse(localStorage.getItem('pomo:settings') || '{}'),
                durations,
            }))
            return {
                ...state,
                durations,
                timeLeft: state.phase === action.phase && !state.running
                    ? action.seconds
                    : state.timeLeft,
            }
        }

        case 'SET_ACTIVITY':
            return { ...state, currentActivity: action.payload }

        case 'TOGGLE_SOUND': {
            const soundEnabled = !state.soundEnabled
            localStorage.setItem('pomo:settings', JSON.stringify({
                ...JSON.parse(localStorage.getItem('pomo:settings') || '{}'),
                soundEnabled,
            }))
            return { ...state, soundEnabled }
        }

        case 'REFRESH_HISTORY':
            return { ...state, history: getHistory() }

        default:
            return state
    }
}

/* ── Context ───────────────────────────────────────────── */
const TimerContext = createContext(null)

export function TimerProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, null, buildInitialState)
    const intervalRef = useRef(null)

    /* Tick */
    useEffect(() => {
        if (state.running) {
            intervalRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000)
        } else {
            clearInterval(intervalRef.current)
        }
        return () => clearInterval(intervalRef.current)
    }, [state.running])

    /* Phase completion */
    useEffect(() => {
        if (state.timeLeft === 0 && state.running) {
            clearInterval(intervalRef.current)
            if (state.soundEnabled) playAlarm()

            if (state.phase === 'WORK') {
                dispatch({ type: 'COMPLETE_WORK' })
            } else {
                dispatch({ type: 'COMPLETE_REST' })
            }

            // Notify browser
            if (Notification.permission === 'granted') {
                const phase = PHASES[state.phase]
                const next = PHASE_ORDER[(state.phaseIndex + 1) % PHASE_ORDER.length]
                new Notification(`¡${phase.label} completado! ${phase.emoji}`, {
                    body: `Es momento de: ${PHASES[next].label}`,
                    icon: '/pwa-192x192.png',
                })
            }

            dispatch({ type: 'NEXT_PHASE' })
        }
    }, [state.timeLeft, state.running, state.phase, state.soundEnabled, state.phaseIndex])

    /* Title bar countdown */
    useEffect(() => {
        const mm = String(Math.floor(state.timeLeft / 60)).padStart(2, '0')
        const ss = String(state.timeLeft % 60).padStart(2, '0')
        document.title = state.running ? `${mm}:${ss} — Pomodoro Focus` : 'Pomodoro Focus'
    }, [state.timeLeft, state.running])

    /* Request notification permission on first run */
    useEffect(() => {
        if (Notification.permission === 'default') {
            Notification.requestPermission()
        }
    }, [])

    const actions = {
        start: () => dispatch({ type: 'START' }),
        pause: () => dispatch({ type: 'PAUSE' }),
        reset: () => dispatch({ type: 'RESET' }),
        skip: () => dispatch({ type: 'SKIP' }),
        setPhase: (phase) => dispatch({ type: 'SET_PHASE', payload: phase }),
        setDuration: (phase, seconds) => dispatch({ type: 'SET_DURATION', phase, seconds }),
        setActivity: (text) => dispatch({ type: 'SET_ACTIVITY', payload: text }),
        toggleSound: () => dispatch({ type: 'TOGGLE_SOUND' }),
        refreshHistory: () => dispatch({ type: 'REFRESH_HISTORY' }),
    }

    return (
        <TimerContext.Provider value={{ state, actions, PHASES, PHASE_ORDER }}>
            {children}
        </TimerContext.Provider>
    )
}

export function useTimer() {
    const ctx = useContext(TimerContext)
    if (!ctx) throw new Error('useTimer must be used within a TimerProvider')
    return ctx
}