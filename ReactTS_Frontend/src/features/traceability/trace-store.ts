import { create } from 'zustand'

/** Off by default; deliberately not persisted across browser sessions. */
export const useTraceStore = create<{ enabled: boolean; setEnabled: (enabled: boolean) => void; toggle: () => void }>()((set) => ({
  enabled: false,
  setEnabled: (enabled) => set({ enabled }),
  toggle: () => set(state => ({ enabled: !state.enabled })),
}))

/** Report only server-provided IDs; never infer ownership from a URL. */
export function logApiTrace(path: string, method: string, response: Response): void {
  if (!useTraceStore.getState().enabled) return
  console.info('[TechCockpit BR/JIRA]', {
    method,
    path: path.split('?')[0],
    status: response.status,
    brId: response.headers.get('X-BR-ID'),
    jiraIds: response.headers.get('X-JIRA-IDs'),
    traceability: response.headers.get('X-Traceability-Status') ?? 'unmapped',
  })
}
