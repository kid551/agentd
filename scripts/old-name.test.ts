import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The person-facing name of a ticket is「worker」(ticket #157 renamed it). The old
// name is glued together at run time so that this file passes its own check.
const OLD = ['奏', '折'].join('')

/** Files that may keep the old name, each with why. */
const ALLOWED: Record<string, string> = {
  'PLAN.html': 'design record of the first version, kept as it was decided',
  'DSH-PLAN.html': 'design record of dsh-superagent, kept as it was decided',
  'PARALLEL-PLAN.html': 'design record of parallel dispatch, kept as it was decided',
}

const root = join(import.meta.dirname, '..')

describe('the old name of a ticket', () => {
  it('appears in no file but the design records', () => {
    // Tracked files and new ones not yet added, so a change is caught before its commit.
    const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\n')
      .filter(f => f !== '' && !(f in ALLOWED))
    const hits = files.filter(f => {
      try {
        return readFileSync(join(root, f), 'utf8').includes(OLD)
      } catch {
        return false // listed but gone from the working tree
      }
    })
    expect(hits).toEqual([])
  })

  it('allows only files that exist', () => {
    const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n')
    expect(Object.keys(ALLOWED).filter(f => !tracked.includes(f))).toEqual([])
  })
})
