import type { ReactNode } from 'react'
import { cleanPercents } from './format'
export function Ltr({ children }: { children: ReactNode }) {
  return (
    <bdi className="ltrToken" dir="ltr">
      {children}
    </bdi>
  )
}
// Capture the entire Latin run, including its paired parentheses and its separators.
const runs =
  /(\bISO\s*9001:\d{4}|\bCMMI(?:\s*\(1[–-]5\))?|\(\d+(?:[–/:-]\d+)+\)|\d+(?:\.\d+)?(?:%|[–/-]\d+))/g
export function Inline({ children }: { children: string }) {
  return (
    <>
      {cleanPercents(children)
        .split(runs)
        .map((s, i) => (i % 2 ? <Ltr key={i}>{s}</Ltr> : s))}
    </>
  )
}
export function FileLine({ file, line }: { file: string; line?: number }) {
  const dot = file.lastIndexOf('.')
  return (
    <Ltr>
      <bdi dir="auto">{dot > 0 ? file.slice(0, dot) : file}</bdi>
      {dot > 0 ? file.slice(dot) : ''}
      {line !== undefined ? ' #' + line : ''}
    </Ltr>
  )
}
