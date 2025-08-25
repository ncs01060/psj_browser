import { useState, useRef, useEffect } from 'react'

interface Tab {
  id: number
  url: string
}

function SearchBar(): React.JSX.Element {
  const [searchInput, setSearchInput] = useState('')
  const [tabs, setTabs] = useState<Tab[]>([])
  const [activeTabId, setActiveTabId] = useState<number | null>(null)
  const webviewRefs = useRef<Map<number, Electron.WebviewTag>>(new Map())

  const handleSearch = (): void => {
    if (searchInput.trim() === '') return

    const url = `https://www.google.com/search?q=${encodeURIComponent(searchInput)}`

    if (activeTabId !== null) {
      // 기존 탭 업데이트
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, url } : tab)))
    } else {
      // 새 탭 생성
      const newId = Date.now()
      setTabs((prev) => [...prev, { id: newId, url }])
      setActiveTabId(newId)
    }
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  const handleDidNavigate = (tabId: number, webview: Electron.WebviewTag) => {
    const newUrl = webview.getURL()
    setTabs((prev) => prev.map((tab) => (tab.id === tabId ? { ...tab, url: newUrl } : tab)))
    if (tabId === activeTabId) setSearchInput(newUrl)
  }

  useEffect(() => {
    tabs.forEach((tab) => {
      const webview = webviewRefs.current.get(tab.id)
      if (!webview) return

      // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
      const listener = () => handleDidNavigate(tab.id, webview)
      webview.addEventListener('did-navigate', listener)
      webview.addEventListener('did-navigate-in-page', listener)

      return () => {
        webview.removeEventListener('did-navigate', listener)
        webview.removeEventListener('did-navigate-in-page', listener)
      }
    })
  }, [tabs])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 검색 바 */}
      <div className="Hotbar">
        <div className="SearchBar">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch()
              if (e.metaKey && e.key === 'n') {
                const newId = Date.now()
                setTabs((prev) => [...prev, { id: newId, url: '' }])
                setActiveTabId(newId)
                setSearchInput('')
              }
            }}
          />
          <button onClick={handleSearch}>검색</button>
          <button
            onClick={() => {
              const newId = Date.now()
              setTabs((prev) => [...prev, { id: newId, url: '' }])
              setActiveTabId(newId)
              setSearchInput('')
            }}
          >
            새 탭
          </button>
          <div className="TabBar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTabId(tab.id)
                  setSearchInput(tab.url)
                }}
                style={{ fontWeight: tab.id === activeTabId ? 'bold' : 'normal' }}
              >
                Tab {tab.id}
              </button>
            ))}
          </div>
        </div>

        {/* 탭 선택 */}
      </div>

      {/* 웹뷰 */}
      <div style={{ flex: 1 }}>
        {tabs.map(
          (tab) =>
            tab.id === activeTabId && (
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              <webview
                key={tab.id}
                // ref 설정 부분
                ref={(el) => {
                  if (el) webviewRefs.current.set(tab.id, el as Electron.WebviewTag)
                }}
                src={tab.url}
                style={{ width: '100%', height: '100%' }}
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                // eslint-disable-next-line react/no-unknown-property
                partition={`persist:tab-${tab.id}`}
              />
            )
        )}
      </div>
    </div>
  )
}

export default SearchBar
