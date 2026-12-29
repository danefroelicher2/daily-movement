const tabs = [
  { id: 'explore', label: 'Explore', icon: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z' },
  { id: 'today', label: 'Today', icon: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5' },
  { id: 'progress', label: 'Progress', icon: 'M4 20h16M7 16v-5M12 16V6M17 16v-8' },
  { id: 'settings', label: 'Settings', icon: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' },
]

export function Nav({ screen }: { screen: string }) {
  const current = screen === 'day' ? 'today' : ['exercise', 'library', 'likes'].includes(screen) ? 'explore' : screen
  return (
    <nav className="nav" aria-label="Main">
      {tabs.map((t) => (
        <a key={t.id} href={`#/${t.id}`} aria-current={current === t.id ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={t.icon} />
          </svg>
          {t.label}
        </a>
      ))}
    </nav>
  )
}
