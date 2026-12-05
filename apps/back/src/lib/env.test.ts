import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

// Runs the loader in a child process so the real env files are never involved.
function loadIn(files: Record<string, string>, shell: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'env-test-'))
  try {
    for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content)
    const script = `require(${JSON.stringify(join(__dirname, 'env.ts'))});
      process.stdout.write(JSON.stringify([process.env.ENV_A ?? null, process.env.ENV_B ?? null]))`
    const output = execFileSync(process.execPath, ['--import', require.resolve('tsx'), '-e', script], {
      cwd: dir,
      env: { PATH: process.env.PATH, ...shell },
      encoding: 'utf8',
    })
    return JSON.parse(output)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('.env.local overrides .env, which fills the missing variables', () => {
  assert.deepEqual(loadIn({ '.env': 'ENV_A=base\nENV_B=base', '.env.local': 'ENV_A=local' }), ['local', 'base'])
})

test('.env alone still loads', () => {
  assert.deepEqual(loadIn({ '.env': 'ENV_A=base' }), ['base', null])
})

test('shell variables win over both files', () => {
  assert.deepEqual(loadIn({ '.env': 'ENV_A=base', '.env.local': 'ENV_A=local' }, { ENV_A: 'shell' }), ['shell', null])
})
