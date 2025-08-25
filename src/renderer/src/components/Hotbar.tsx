function Hotbar(): React.JSX.Element {
  const ipcStop = (): void => window.electron.ipcRenderer.send('stop')
  const ipcMini = (): void => window.electron.ipcRenderer.send('mini')
  return (
    <nav className="Hotbar">
      <button onClick={ipcStop}>X</button>
      <button onClick={ipcMini}>_</button>
    </nav>
  )
}
export default Hotbar
