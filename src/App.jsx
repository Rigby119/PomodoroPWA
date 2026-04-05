import React, { useState } from 'react'
import { TimerProvider } from './context/TimerContext'
import PhaseSelector from './components/PhaseSelector'
import HourglassTimer from './components/HourglassTimer'
import Controls from './components/Controls'
import ActivityLog from './components/ActivityLog'
import SessionHistory from './components/SessionHistory'
import Settings from './components/Settings'
import styles from './App.module.css'

import { GiTomato } from "react-icons/gi";

/* ── Nav icons ─────────────────────────────────────────── */
const TimerIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
  </svg>
)
const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />
  </svg>
)
const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
  </svg>
)

const TABS = [
  { id: 'timer', label: 'Timer', Icon: TimerIcon },
  { id: 'history', label: 'Historial', Icon: HistoryIcon },
  { id: 'settings', label: 'Ajustes', Icon: SettingsIcon },
]

function AppShell() {
  const [activeTab, setActiveTab] = useState('timer')

  return (
    <div className={styles.shell}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}><GiTomato /></span>
          <span className={styles.logoText}>Pomodoro Focus</span>
        </div>
      </header>

      {/* Main content */}
      <main className={styles.main}>
        {activeTab === 'timer' && (
          <div className={styles.timerView}>
            <PhaseSelector />
            <HourglassTimer />
            <Controls />
            <ActivityLog />
          </div>
        )}

        {activeTab === 'history' && (
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Historial de sesiones</h2>
            <SessionHistory />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Ajustes de duración</h2>
            <Settings />
          </div>
        )}
      </main>

      {/* Bottom navigation */}
      <nav className={styles.bottomNav} aria-label="Navegación principal">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`${styles.navBtn} ${activeTab === id ? styles.navActive : ''}`}
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon />
            <span className={styles.navLabel}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <TimerProvider>
      <AppShell />
    </TimerProvider>
  )
}