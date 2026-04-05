/**
 * HourglassTimer.jsx
 * Animated SVG hourglass where sand flows from top to bottom
 * based on remaining time vs total phase duration.
 */
import React, { useMemo } from 'react'
import { useTimer, PHASES } from '../context/TimerContext'
import styles from './HourglassTimer.module.css'

import { GiTomato, GiCoffeeCup, GiCurledLeaf } from "react-icons/gi";

/* ── Hourglass geometry constants ─────────────────────── */
const W = 160
const H = 280
const CX = W / 2   // 80
const NECK_Y = H / 2  // 140
const NECK_W = 10
const TOP_WIDE = 70
const BOT_WIDE = 70
const TOP_Y = 20
const BOT_Y = H - 20

/**
 * Build a trapezoid/triangle path for the top or bottom chamber.
 * top chamber: wide at top, narrows to neck
 * bot chamber: narrows at neck, wide at bottom
 */
function chamberPath(chamber) {
    if (chamber === 'top') {
        return `
      M ${CX - TOP_WIDE},${TOP_Y}
      L ${CX + TOP_WIDE},${TOP_Y}
      L ${CX + NECK_W},${NECK_Y}
      L ${CX - NECK_W},${NECK_Y}
      Z
    `
    }
    return `
    M ${CX - NECK_W},${NECK_Y}
    L ${CX + NECK_W},${NECK_Y}
    L ${CX + BOT_WIDE},${BOT_Y}
    L ${CX - BOT_WIDE},${BOT_Y}
    Z
  `
}

/**
 * Sand fill level for the TOP chamber (drains as time passes).
 * Returns a clipped trapezoid — the bottom portion represents remaining sand.
 */
function topSandPath(progress) {
    // progress: 1.0 = full (start), 0.0 = empty (end)
    // The top of the sand goes from TOP_Y (full) downwards to NECK_Y (empty)
    const sandTopY = TOP_Y + (NECK_Y - TOP_Y) * (1 - progress)

    // Interpolate width at sandTopY between TOP_WIDE and NECK_W
    const t = (sandTopY - TOP_Y) / (NECK_Y - TOP_Y)
    const wAtSandTop = TOP_WIDE - (TOP_WIDE - NECK_W) * t

    if (progress <= 0) return ''
    return `
    M ${CX - wAtSandTop},${sandTopY}
    L ${CX + wAtSandTop},${sandTopY}
    L ${CX + NECK_W},${NECK_Y}
    L ${CX - NECK_W},${NECK_Y}
    Z
  `
}

/**
 * Sand fill for BOTTOM chamber (fills as time passes).
 */
function bottomSandPath(progress) {
    // progress: 0.0 = empty (start), 1.0 = full (end)
    const elapsed = 1 - progress
    // Top of the sand pile: starts at BOT_Y (empty) and rises to NECK_Y (full)
    const sandTopY = BOT_Y - (BOT_Y - NECK_Y) * elapsed

    const t = (sandTopY - NECK_Y) / (BOT_Y - NECK_Y)
    const wAtSandTop = NECK_W + (BOT_WIDE - NECK_W) * t

    if (elapsed <= 0) return ''
    return `
    M ${CX - wAtSandTop},${sandTopY}
    L ${CX + wAtSandTop},${sandTopY}
    L ${CX + BOT_WIDE},${BOT_Y}
    L ${CX - BOT_WIDE},${BOT_Y}
    Z
  `
}

/* ── Hourglass outline path ───────────────────────────── */
const OUTLINE = `
  M ${CX - TOP_WIDE},${TOP_Y}
  L ${CX + TOP_WIDE},${TOP_Y}
  L ${CX + NECK_W},${NECK_Y}
  L ${CX + BOT_WIDE},${BOT_Y}
  L ${CX - BOT_WIDE},${BOT_Y}
  L ${CX - NECK_W},${NECK_Y}
  Z
`

/* ── Phase accent colours (CSS var fallbacks) ─────────── */
const PHASE_COLORS = {
    WORK: ['#c0392b', '#e74c3c', 'rgba(192,57,43,0.15)'],
    SHORT_REST: ['#2980b9', '#3498db', 'rgba(41,128,185,0.15)'],
    LONG_REST: ['#27ae60', '#2ecc71', 'rgba(39,174,96,0.15)'],
}

export default function HourglassTimer() {
    const { state } = useTimer()
    const { phase, timeLeft, durations, running } = state

    const total = durations[phase]
    const progress = total > 0 ? timeLeft / total : 0

    const [col1, col2, colGlow] = PHASE_COLORS[phase] || PHASE_COLORS.WORK

    const topSand = useMemo(() => topSandPath(progress), [progress])
    const botSand = useMemo(() => bottomSandPath(progress), [progress])

    const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
    const ss = String(timeLeft % 60).padStart(2, '0')

    const phaseEmoji = { WORK: <GiTomato />, SHORT_REST: <GiCoffeeCup />, LONG_REST: <GiCurledLeaf /> }[phase]

    return (
        <div className={styles.wrapper} style={{ '--phase-col1': col1, '--phase-col2': col2, '--phase-glow': colGlow }}>

            {/* Glow backdrop */}
            <div className={`${styles.glow} ${running ? styles.glowPulse : ''}`} />

            <svg
                viewBox={`0 0 ${W} ${H}`}
                className={styles.svg}
                aria-label={`Temporizador: ${mm}:${ss}`}
                role="img"
            >
                <defs>
                    <linearGradient id="sandGradTop" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f0d68a" />
                        <stop offset="100%" stopColor="#d4a843" />
                    </linearGradient>
                    <linearGradient id="sandGradBot" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d4a843" />
                        <stop offset="100%" stopColor="#b8872a" />
                    </linearGradient>
                    <filter id="sandBlur">
                        <feGaussianBlur stdDeviation="1.5" />
                    </filter>
                    <clipPath id="topClip">
                        <path d={chamberPath('top')} />
                    </clipPath>
                    <clipPath id="botClip">
                        <path d={chamberPath('bot')} />
                    </clipPath>
                </defs>

                {/* Glass body */}
                <path d={OUTLINE} fill="var(--bg-card)" stroke="var(--glass-stroke)" strokeWidth="2" />

                {/* Top chamber background */}
                <path d={chamberPath('top')} fill="var(--bg-subtle)" />

                {/* Bottom chamber background */}
                <path d={chamberPath('bot')} fill="var(--bg-subtle)" />

                {/* Top sand */}
                {topSand && (
                    <path
                        d={topSand}
                        fill="url(#sandGradTop)"
                        clipPath="url(#topClip)"
                        className={styles.sand}
                    />
                )}

                {/* Bottom sand */}
                {botSand && (
                    <path
                        d={botSand}
                        fill="url(#sandGradBot)"
                        clipPath="url(#botClip)"
                        className={styles.sand}
                    />
                )}

                {/* Sand stream at neck (visible when running) */}
                {running && progress > 0.02 && (
                    <g>
                        <line
                            x1={CX} y1={NECK_Y}
                            x2={CX} y2={NECK_Y + 18}
                            stroke="#e8c87a"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            className={styles.stream}
                        />
                        <ellipse cx={CX} cy={NECK_Y + 20} rx="3" ry="2"
                            fill="#e8c87a"
                            className={styles.droplet}
                        />
                    </g>
                )}

                {/* Glass sheen */}
                <path
                    d={`M ${CX - TOP_WIDE + 8},${TOP_Y + 6} L ${CX - NECK_W + 3},${NECK_Y - 10}`}
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                />

                {/* Phase color accent line */}
                <line
                    x1={CX - TOP_WIDE} y1={TOP_Y}
                    x2={CX + TOP_WIDE} y2={TOP_Y}
                    stroke={col1}
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                <line
                    x1={CX - BOT_WIDE} y1={BOT_Y}
                    x2={CX + BOT_WIDE} y2={BOT_Y}
                    stroke={col1}
                    strokeWidth="3"
                    strokeLinecap="round"
                />

                {/* Hourglass frame bolts (decorative) */}
                {[TOP_Y, BOT_Y].map(y => (
                    [CX - TOP_WIDE, CX + TOP_WIDE].map(x => (
                        <circle key={`${x}-${y}`} cx={x} cy={y} r="4"
                            fill="var(--bg-card)"
                            stroke={col1}
                            strokeWidth="1.5"
                        />
                    ))
                ))}
            </svg>

            {/* Digital time display */}
            <div className={styles.timeDisplay}>
                <span className={styles.timeDigits}>{mm}:{ss}</span>
                <span className={styles.phaseLabel}>
                    {phaseEmoji} {PHASES[phase].label}
                </span>
            </div>
        </div>
    )
}