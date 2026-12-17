import CSTimerWorker from 'cstimer_module/cstimer_module.js?worker'
import type { EventId } from '../types'

const scrambleTypes: Record<EventId, string> = {
  '222': '222so',
  '333': '333',
  '444': '444wca',
}

type PendingRequest = { resolve: (result: string) => void; reject: (error: Error) => void }

let worker: Worker | undefined
let nextRequestId = 0
const pending = new Map<number, PendingRequest>()

function getWorker() {
  if (worker) return worker
  worker = new CSTimerWorker()
  worker.addEventListener('message', (event: MessageEvent<[number, string, string]>) => {
    const [requestId, , scramble] = event.data
    const request = pending.get(requestId)
    if (!request) return
    pending.delete(requestId)
    request.resolve(scramble)
  })
  worker.addEventListener('error', (event) => {
    const error = new Error(event.message || 'The scramble worker failed.')
    for (const request of pending.values()) request.reject(error)
    pending.clear()
    worker?.terminate()
    worker = undefined
  })
  return worker
}

function requestWorker(type: 'scramble' | 'image', args: unknown[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const requestId = ++nextRequestId
    pending.set(requestId, { resolve, reject })
    try {
      getWorker().postMessage([requestId, type, args])
    } catch (error) {
      pending.delete(requestId)
      reject(error instanceof Error ? error : new Error('Unable to request a scramble.'))
    }
  })
}

export function getScramble(event: EventId): Promise<string> {
  return requestWorker('scramble', [scrambleTypes[event], 0])
}

export function getScrambleImage(scramble: string, event: EventId): Promise<string> {
  return requestWorker('image', [scramble, scrambleTypes[event]])
}
