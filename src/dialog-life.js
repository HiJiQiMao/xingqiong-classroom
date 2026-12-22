// A dialog close event can be delivered after another sheet has already opened.
// Keep the active sheet alive and release only the resources belonging to the old one.
export function onSheetClose(dialog, sheet, cleanup) {
  function close() {
    if (dialog.open && sheet.isConnected) return
    dispose()
  }
  function dispose() {
    dialog.removeEventListener('close', close)
    cleanup()
  }
  dialog.addEventListener('close', close)
  return dispose
}
