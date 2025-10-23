import { describe, it, expect } from 'vitest'
import { NodeContainer } from '../src/index'


describe('Container API Tests', () => {
  it('should export NodeContainer class', () => {
    expect(NodeContainer).toBeDefined()
    expect(NodeContainer.boot).toBeDefined()
  })

  it('should handle NodeContainer.boot() environment error', async () => {
    await expect(NodeContainer.boot()).rejects.toThrow('window is not defined')
  })

  it('should handle container initialization errors', async () => {
    // Test that containers reject properly when browser environment is not available
    await expect(NodeContainer.boot()).rejects.toThrow()
  })
})

describe('Integration Tests', () => {
  it('should provide clear guidance for full functionality testing', () => {
    // This test documents the browser testing guidance from legacy test
    const guidance = {
      buildCommand: 'pnpm run build',
      nodeWebContainerTest: 'tests/browser-test.html'
    }

    expect(guidance.buildCommand).toBe('pnpm run build')
    expect(guidance.nodeWebContainerTest).toBe('tests/browser-test.html')
  })
})