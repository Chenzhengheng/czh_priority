const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const test = require('node:test')
const { createDataStore } = require('../electron/data-store')

const silentLogger = { error() {} }

test('saves over a read-only data file and keeps the previous version as backup', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'weekly-planner-'))
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))

  const dataPath = path.join(directory, 'planner-data.json')
  const previous = { tasks: [{ id: 'old' }] }
  const next = { tasks: [{ id: 'new' }] }
  fs.writeFileSync(dataPath, JSON.stringify(previous))
  fs.chmodSync(dataPath, 0o444)

  const store = createDataStore(dataPath, silentLogger)
  assert.equal(store.writeData(next), true)
  assert.deepEqual(store.readData(), next)
  assert.deepEqual(JSON.parse(fs.readFileSync(store.backupPath, 'utf-8')), previous)
  assert.equal(fs.statSync(dataPath).mode & 0o200, 0o200)
})

test('falls back to the backup when the primary data file is invalid', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'weekly-planner-'))
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))

  const dataPath = path.join(directory, 'planner-data.json')
  const backup = { tasks: [{ id: 'recoverable' }] }
  fs.writeFileSync(dataPath, '{invalid json')
  fs.writeFileSync(`${dataPath}.backup`, JSON.stringify(backup))

  const store = createDataStore(dataPath, silentLogger)
  assert.deepEqual(store.readData(), backup)
})
