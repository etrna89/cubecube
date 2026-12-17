export type EventId = '222' | '333' | '444'
export type Penalty = 'none' | 'plus2' | 'dnf'

export interface Solve {
  id: string
  timeMs: number
  scramble: string
  event: EventId
  penalty: Penalty
  createdAt: number
}
