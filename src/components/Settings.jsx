import React from 'react'
import { useTimer } from '../context/TimerContext'
import styles from './Settings.module.css'

const PHASE_LIST = [
    { id: 'WORK', label: 'Trabajo', min: 5, max: 90 },
    { id: 'SHORT_REST', label: 'Descanso corto', min: 1, max: 30 },
    { id: 'LONG_REST', label: 'Descanso largo', min: 5, max: 60 },
]

export default function Settings() {
    const { state, actions } = useTimer()

    const handleChange = (phaseId, value) => {
        const cfg = PHASE_LIST.find(p => p.id === phaseId)
        const minutes = Math.max(cfg.min, Math.min(cfg.max, Number(value)))
        if (!isNaN(minutes)) actions.setDuration(phaseId, minutes * 60)
    }

    return (
        <div className={styles.wrapper}>
            <p className={styles.hint}>
                Los cambios aplican inmediatamente cuando el temporizador está detenido.
            </p>

            <div className={styles.rows}>
                {PHASE_LIST.map(({ id, label, min, max }) => {
                    const minutes = Math.round(state.durations[id] / 60)
                    return (
                        <div key={id} className={styles.row} data-phase={id}>
                            <div className={styles.rowTop}>
                                <label className={styles.rowLabel} htmlFor={`dur-${id}`}>
                                    {label}
                                </label>
                                <div className={styles.inputGroup}>
                                    <button
                                        className={styles.stepper}
                                        onClick={() => handleChange(id, minutes - 1)}
                                        disabled={minutes <= min}
                                        aria-label={`Reducir ${label}`}
                                    >−</button>
                                    <input
                                        id={`dur-${id}`}
                                        type="number"
                                        className={styles.numInput}
                                        value={minutes}
                                        min={min}
                                        max={max}
                                        onChange={(e) => handleChange(id, e.target.value)}
                                        aria-label={`Duración ${label} en minutos`}
                                    />
                                    <button
                                        className={styles.stepper}
                                        onClick={() => handleChange(id, minutes + 1)}
                                        disabled={minutes >= max}
                                        aria-label={`Aumentar ${label}`}
                                    >+</button>
                                    <span className={styles.unit}>min</span>
                                </div>
                            </div>
                            <input
                                type="range"
                                className={styles.slider}
                                min={min}
                                max={max}
                                value={minutes}
                                onChange={(e) => handleChange(id, e.target.value)}
                                aria-label={`Slider ${label}`}
                                data-phase={id}
                            />
                        </div>
                    )
                })}
            </div>

            <button
                className={styles.resetBtn}
                onClick={() => {
                    actions.setDuration('WORK', 25 * 60)
                    actions.setDuration('SHORT_REST', 5 * 60)
                    actions.setDuration('LONG_REST', 15 * 60)
                }}
            >
                ↺ Restaurar valores por defecto
            </button>
        </div>
    )
}