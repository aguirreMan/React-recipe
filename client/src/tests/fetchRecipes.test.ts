import { test, vi, expect, afterEach, describe } from 'vitest'
import { fetchRecipes } from '../utils/types/fetchRecipes'

describe('fetch recipes', () => {
  const mockResponse = {
    results: [{ id: 101, title: 'Garlic Butter Pasta', image: 'pasta.jpg', imageType: 'jpg' }],
    offset: 0,
    number: 12,
    totalResults: 1,
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('fetches recipes successfully on page 1 with correct url parameters', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockResponse,
    } as Response))

    const data = await fetchRecipes('pasta', 1)

    expect(data).toEqual(mockResponse)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('http://localhost:3000/complexSearch?query=pasta&number=12&offset=0', { signal: undefined })
  })

  test('calculate a correct offset for page 2', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockResponse,
    } as Response))

    const data = await fetchRecipes('pasta', 2)

    expect(data).toEqual(mockResponse)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('http://localhost:3000/complexSearch?query=pasta&number=12&offset=12', { signal: undefined })
  })

  test('throws an error when the API request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      } as Response)
    )

    await expect(fetchRecipes('pasta')).rejects.toThrow(
      'Failed to fetch recipes'
    )
  })

  test('uses random=true and omits offset when isRandom is true', async () => {
     vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
       ok: true,
       status: 200,
       json: async () => mockResponse,
     } as Response))

     const data = await fetchRecipes('pasta', 1, true)
     expect(data).toEqual(mockResponse)
     expect(fetch).toHaveBeenCalledTimes(1)
     expect(fetch).toHaveBeenCalledWith(
       'http://localhost:3000/complexSearch?query=pasta&number=12&random=true',
       { signal: undefined }
     )
   })

  test('passes the AbortSignal through to fetch when provided', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockResponse,
    } as Response))
    const controller = new AbortController()
    const data = await fetchRecipes('pasta', 1, false, controller.signal)
    expect(data).toEqual(mockResponse)
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/complexSearch?query=pasta&number=12&offset=0',
      { signal: controller.signal }
    )
  })


})
