import { describe, it, expect, vi, beforeEach } from 'vitest'
import { LocalDependencies } from '../src/dependencies/localDependencies'
import { Utils } from '../src/utils'
import fs from 'node:fs'

// Mock node:fs
vi.mock('node:fs', () => ({
  default: {
    writeFileSync: vi.fn(),
  },
  writeFileSync: vi.fn(),
}))

// Mock ora
vi.mock('ora', () => {
  return {
    default: () => ({
      start: vi.fn(),
      succeed: vi.fn(),
      info: vi.fn(),
      fail: vi.fn(),
    }),
  }
})

// Mock utils
vi.mock('../src/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/utils')>()
  return {
    ...actual,
    getPackagePath: vi.fn(() => '/mock/path/package.json'),
    Utils: {
      ...actual.Utils,
      getPackageJson: vi.fn(),
    },
  }
})

describe('LocalDependencies', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should update dependencies to workspace:*', async () => {
    const mockPackageJson = {
      dependencies: {
        '@widget-js/core': '0.0.1',
        'other-lib': '1.0.0',
      },
      devDependencies: {
        '@widget-js/vue3': '0.0.1',
      },
      overrides: {
        '@widget-js/utils': '0.0.1',
      },
      resolutions: {
        '@widget-js/cli': '0.0.1',
      },
      pnpm: {
        overrides: {
          '@widget-js/vite-plugin-widget': '0.0.1',
        },
      },
    }

    // Setup mocks
    vi.mocked(Utils.getPackageJson).mockReturnValue(mockPackageJson)

    // Run the function
    await LocalDependencies.start()

    // Verify fs.writeFileSync was called
    expect(fs.writeFileSync).toHaveBeenCalledTimes(1)
    
    const [path, content] = vi.mocked(fs.writeFileSync).mock.calls[0]
    expect(path).toBe('/mock/path/package.json')
    
    const updatedJson = JSON.parse(content as string)

    // Verify versions are updated to workspace:*
    expect(updatedJson.dependencies['@widget-js/core']).toBe('workspace:*')
    expect(updatedJson.devDependencies['@widget-js/vue3']).toBe('workspace:*')
    expect(updatedJson.overrides['@widget-js/utils']).toBe('workspace:*')
    expect(updatedJson.resolutions['@widget-js/cli']).toBe('workspace:*')
    expect(updatedJson.pnpm.overrides['@widget-js/vite-plugin-widget']).toBe('workspace:*')

    // Verify non-widget packages are untouched
    expect(updatedJson.dependencies['other-lib']).toBe('1.0.0')
  })
})
