const fs = require('fs')
const path = require('path')

function createDataStore(dataPath, logger = console) {
  const backupPath = `${dataPath}.backup`

  function makeWritable(filePath) {
    if (fs.existsSync(filePath)) {
      fs.chmodSync(filePath, 0o600)
    }
  }

  function readJson(filePath) {
    makeWritable(filePath)
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  }

  function readData() {
    if (fs.existsSync(dataPath)) {
      try {
        return readJson(dataPath)
      } catch (error) {
        logger.error('Failed to read planner data:', error)
      }
    }

    if (fs.existsSync(backupPath)) {
      try {
        return readJson(backupPath)
      } catch (error) {
        logger.error('Failed to read planner data backup:', error)
      }
    }

    return null
  }

  function writeData(data) {
    const directory = path.dirname(dataPath)
    const tempPath = `${dataPath}.${process.pid}.tmp`

    try {
      fs.mkdirSync(directory, { recursive: true })
      fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), {
        encoding: 'utf-8',
        mode: 0o600
      })

      if (fs.existsSync(dataPath)) {
        makeWritable(dataPath)
        makeWritable(backupPath)
        fs.copyFileSync(dataPath, backupPath)
        makeWritable(backupPath)
      }

      fs.copyFileSync(tempPath, dataPath)
      makeWritable(dataPath)
      return true
    } catch (error) {
      logger.error('Failed to save planner data:', error)
      return false
    } finally {
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath)
      } catch (error) {
        logger.error('Failed to remove planner data temp file:', error)
      }
    }
  }

  return { readData, writeData, backupPath }
}

module.exports = { createDataStore }
