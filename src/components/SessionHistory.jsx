import React, { useState, useMemo } from 'react'
import { useTimer } from '../context/TimerContext'
import { groupByDay, formatDate, formatTime, formatDuration, clearHistory } from '../utils/storage'
import styles from './SessionHistory.module.css'

import { GiTomato, GiCoffeeCup, GiCurledLeaf } from "react-icons/gi";

const PHASE_META = {
    WORK: { emoji: <GiTomato />, label: 'Trabajo', color: 'work' },
    SHORT_REST: { emoji: <GiCoffeeCup />, label: 'Descanso corto', color: 'rest' },
    LONG_REST: { emoji: <GiCurledLeaf />, label: 'Descanso largo', color: 'long' },
}

export default function SessionHistory() {
    const { state, actions } = useTimer()
    const [confirmClear, setConfirmClear] = useState(false)
    const [expandedDay, setExpandedDay] = useState(null)

    const grouped = useMemo(() => groupByDay(state.history), [state.history])
    const days = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

    const todayKey = new Date().toISOString().slice(0, 10)
    const todayCount = grouped[todayKey]?.filter(s => s.phase === 'WORK').length ?? 0

    const handleClear = () => {
        if (confirmClear) {
            clearHistory()
            actions.refreshHistory()
            setConfirmClear(false)
        } else {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
        }
    }

    if (days.length === 0) {
        return (
            <div className={styles.empty}>
                <span className={styles.emptyIcon}>📋</span>
                <p>Aún no hay sesiones registradas.</p>
                <p className={styles.emptyHint}>¡Completa tu primer pomodoro para verlo aquí!</p>
            </div>
        )
    }

    return (
        <div className={styles.wrapper}>
            {/* Summary bar */}
            <div className={styles.summary}>
                <div className={styles.summaryItem}>
                    <span className={styles.summaryNum}>{todayCount}</span>
                    <span className={styles.summaryLabel}><GiTomato /> hoy</span>
                </div>
                <div className={styles.summaryItem}>
                    <span className={styles.summaryNum}>{state.history.filter(s => s.phase === 'WORK').length}</span>
                    <span className={styles.summaryLabel}>total</span>
                </div>
                <div className={styles.summaryItem}>
                    <span className={styles.summaryNum}>{days.length}</span>
                    <span className={styles.summaryLabel}>días</span>
                </div>
                <button
                    className={`${styles.clearBtn} ${confirmClear ? styles.confirm : ''}`}
                    onClick={handleClear}
                    title="Limpiar historial"
                >
                    {confirmClear ? '¿Seguro?' : '🗑'}
                </button>
            </div>

            {/* Day groups */}
            <div className={styles.days}>
                {days.map(day => {
                    const sessions = grouped[day]
                    const workCount = sessions.filter(s => s.phase === 'WORK').length
                    const isToday = day === todayKey
                    const isOpen = expandedDay === day || (isToday && expandedDay === null)

                    return (
                        <div key={day} className={styles.dayGroup}>
                            <button
                                className={styles.dayHeader}
                                onClick={() => setExpandedDay(isOpen ? '__closed__' : day)}
                                aria-expanded={isOpen}
                            >
                                <span className={styles.dayLabel}>
                                    {isToday ? 'Hoy' : formatDate(day + 'T00:00:00')}
                                </span>
                                <span className={styles.dayMeta}>
                                    {Array(Math.min(workCount, 8)).fill(<GiTomato />)}
                                    {workCount > 8 ? ` +${workCount - 8}` : ''}
                                </span>
                                <span className={`${styles.chevron} ${isOpen ? styles.open : ''}`}>›</span>
                            </button>

                            {isOpen && (
                                <ul className={styles.sessionList}>
                                    {sessions.map(session => {
                                        const meta = PHASE_META[session.phase] || PHASE_META.WORK
                                        return (
                                            <li key={session.id} className={styles.sessionItem} data-color={meta.color}>
                                                <span className={styles.sessionEmoji}>{meta.emoji}</span>
                                                <div className={styles.sessionInfo}>
                                                    <span className={styles.sessionActivity}>{session.activity}</span>
                                                    <span className={styles.sessionMeta}>
                                                        {formatTime(session.date)} · {formatDuration(session.duration)}
                                                    </span>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ul>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}