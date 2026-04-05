import React, { useState } from 'react'
import { useTimer } from '../context/TimerContext'
import styles from './ActivityLog.module.css'

export default function ActivityLog() {
    const { state, actions } = useTimer()
    const [focused, setFocused] = useState(false)

    const isWork = state.phase === 'WORK'

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') e.target.blur()
    }

    return (
        <div className={styles.wrapper}>
            <label className={styles.label} htmlFor="activity-input">
                <span className={styles.dot} data-phase={state.phase} />
                {isWork ? '¿En qué estás trabajando?' : 'Tómate un descanso 🧘'}
            </label>

            <div className={`${styles.inputWrap} ${focused ? styles.focused : ''}`}>
                <input
                    id="activity-input"
                    type="text"
                    className={styles.input}
                    placeholder={isWork ? 'Ej: Diseño de componente Header…' : 'Relájate, lo mereces'}
                    value={state.currentActivity}
                    onChange={(e) => actions.setActivity(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onKeyDown={handleKeyDown}
                    disabled={!isWork}
                    maxLength={80}
                    aria-label="Actividad actual"
                />
                {state.currentActivity && isWork && (
                    <button
                        className={styles.clearBtn}
                        onClick={() => actions.setActivity('')}
                        aria-label="Limpiar actividad"
                    >
                        ✕
                    </button>
                )}
            </div>

            {isWork && state.currentActivity.length > 60 && (
                <p className={styles.charCount}>{state.currentActivity.length}/80</p>
            )}
        </div>
    )
}