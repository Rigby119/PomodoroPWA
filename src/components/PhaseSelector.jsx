import React from 'react'
import { useTimer } from '../context/TimerContext'
import styles from './PhaseSelector.module.css'

import { GiCoffeeCup, GiCurledLeaf, GiTomato } from "react-icons/gi";

const PHASE_CONFIG = [
    { id: 'WORK', emoji: <GiTomato />, label: 'Trabajo' },
    { id: 'SHORT_REST', emoji: <GiCoffeeCup />, label: 'Descanso' },
    { id: 'LONG_REST', emoji: <GiCurledLeaf />, label: 'Largo' },
]

export default function PhaseSelector() {
    const { state, actions } = useTimer()

    return (
        <nav className={styles.nav} aria-label="Seleccionar fase">
            {PHASE_CONFIG.map(({ id, emoji, label }) => (
                <button
                    key={id}
                    className={`${styles.tab} ${state.phase === id ? styles.active : ''}`}
                    onClick={() => actions.setPhase(id)}
                    aria-pressed={state.phase === id}
                    data-phase={id}
                >
                    <span className={styles.emoji}>{emoji}</span>
                    <span className={styles.label}>{label}</span>
                </button>
            ))}
        </nav>
    )
}