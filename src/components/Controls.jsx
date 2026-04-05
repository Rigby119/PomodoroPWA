import React from 'react'
import { useTimer } from '../context/TimerContext'
import styles from './Controls.module.css'

/* ── SVG Icons ─────────────────────────────────────────── */
const PlayIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28" aria-hidden="true">
        <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
)
const PauseIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28" aria-hidden="true">
        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
)
const ResetIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
    </svg>
)
const SkipIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z" />
    </svg>
)
const SoundOnIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
    </svg>
)
const SoundOffIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
    </svg>
)

export default function Controls() {
    const { state, actions } = useTimer()
    const { running, soundEnabled } = state

    return (
        <div className={styles.wrapper}>
            {/* Secondary controls */}
            <div className={styles.secondary}>
                <button
                    className={styles.secondaryBtn}
                    onClick={actions.reset}
                    aria-label="Reiniciar"
                    title="Reiniciar"
                >
                    <ResetIcon />
                </button>

                <button
                    className={`${styles.secondaryBtn} ${styles.soundBtn}`}
                    onClick={actions.toggleSound}
                    aria-label={soundEnabled ? 'Silenciar' : 'Activar sonido'}
                    title={soundEnabled ? 'Silenciar' : 'Activar sonido'}
                >
                    {soundEnabled ? <SoundOnIcon /> : <SoundOffIcon />}
                </button>
            </div>

            {/* Primary play/pause */}
            <button
                className={`${styles.playBtn} ${running ? styles.playing : ''}`}
                onClick={running ? actions.pause : actions.start}
                aria-label={running ? 'Pausar' : 'Iniciar'}
            >
                <span className={styles.playBtnInner}>
                    {running ? <PauseIcon /> : <PlayIcon />}
                </span>
            </button>

            {/* Skip */}
            <div className={styles.secondary}>
                <button
                    className={styles.secondaryBtn}
                    onClick={actions.skip}
                    aria-label="Saltar fase"
                    title="Saltar a la siguiente fase"
                >
                    <SkipIcon />
                </button>

                {/* Spacer for symmetry */}
                <div className={styles.spacer} />
            </div>
        </div>
    )
}