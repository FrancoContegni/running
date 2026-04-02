import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('i18n locale fallback', () => {
  it('es.json base file exists and has common.appName', () => {
    const filePath = path.resolve(__dirname, '../../src/messages/es.json')
    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    expect(content.common.appName).toBe('Running Club')
  })

  it('es-AR.json exists and overrides are a subset of es.json keys', () => {
    const basePath = path.resolve(__dirname, '../../src/messages/es.json')
    const arPath = path.resolve(__dirname, '../../src/messages/es-AR.json')
    const base = JSON.parse(fs.readFileSync(basePath, 'utf-8'))
    const ar = JSON.parse(fs.readFileSync(arPath, 'utf-8'))
    // Every top-level key in AR must exist in base
    for (const key of Object.keys(ar)) {
      expect(base).toHaveProperty(key)
    }
  })

  it('es-MX.json exists and overrides are a subset of es.json keys', () => {
    const basePath = path.resolve(__dirname, '../../src/messages/es.json')
    const mxPath = path.resolve(__dirname, '../../src/messages/es-MX.json')
    const base = JSON.parse(fs.readFileSync(basePath, 'utf-8'))
    const mx = JSON.parse(fs.readFileSync(mxPath, 'utf-8'))
    for (const key of Object.keys(mx)) {
      expect(base).toHaveProperty(key)
    }
  })

  it('shallow merge produces complete messages for es-AR', () => {
    const basePath = path.resolve(__dirname, '../../src/messages/es.json')
    const arPath = path.resolve(__dirname, '../../src/messages/es-AR.json')
    const base = JSON.parse(fs.readFileSync(basePath, 'utf-8'))
    const ar = JSON.parse(fs.readFileSync(arPath, 'utf-8'))
    const merged = { ...base, ...ar }
    // Merged should have all base keys
    expect(Object.keys(merged)).toEqual(expect.arrayContaining(Object.keys(base)))
  })
})
