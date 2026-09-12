import { useFetchRecipes } from '@/hooks/useFetchRecipes'
import { fetchRecipes } from '@/utils/types/fetchRecipes'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { describe, test, vi, beforeEach, expect } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'

vi.mock('../utils/types/fetchRecipes', () => ({
  fetchRecipes: vi.fn(),
}))

describe('testing the overall functionality of the hook useFetchRecipes', () => {
  let queryClient: QueryClient

  const fetchedRecipesReturnMock = {
    results: [{
      id: 123,
      title: 'Pepperoni Pizza',
      image: 'Pepperoni.jpg',
      imageType: 'jpg'
    }],
    offset: 0,
    number: 6,
    totalResults: 12
  }

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 0
        },
      },
    })
    vi.resetAllMocks()
  })

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  test('shows loading state while fetching recipes', async () => {
    vi.mocked(fetchRecipes).mockResolvedValueOnce(fetchedRecipesReturnMock)
    const { result } = renderHook(() => useFetchRecipes({ query: 'Pepperoni Pizza', random: false }), { wrapper })

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
  })

  test('fetches and returns recipes on query search', async () => {
    vi.mocked(fetchRecipes).mockResolvedValueOnce(fetchedRecipesReturnMock)
    const { result } = renderHook(() => useFetchRecipes({ query: 'Pepperoni Pizza', random: false }), { wrapper })

    await waitFor(() => {
      expect(result.current.recipes).toHaveLength(1)
    })

    expect(result.current.recipes[0].title).toBe('Pepperoni Pizza')
    expect(result.current.totalResults).toBe(12)
  })

  test('does not fetch when query is empty and random is false', async () => {
    const { result } = renderHook(() => useFetchRecipes({ query: '', random: false }), { wrapper })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.recipes).toEqual([])
    expect(fetchRecipes).not.toHaveBeenCalled()
  })

  test('fetches recipes when random is true even if query is empty', async () => {
    vi.mocked(fetchRecipes).mockResolvedValueOnce(fetchedRecipesReturnMock)
    const { result } = renderHook(() => useFetchRecipes({ query: '', random: true }), { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.recipes).toHaveLength(1)
    expect(fetchRecipes).toHaveBeenCalledWith('', 1, true, expect.any(AbortSignal))
  })

  test('returns error state when fetchRecipes rejects', async () => {
    const mockError = new Error('Failed to fetch recipes')
    vi.mocked(fetchRecipes).mockRejectedValueOnce(mockError)

    const { result } = renderHook(() => useFetchRecipes({ query: 'Pasta', random: false }), { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toBe('Failed to fetch recipes')
    expect(result.current.recipes).toEqual([])
  })

  test('flattens paginated results into a single array extracted from total results', async () => {
    const page1Mock = {
      results: [{ id: 123, title: 'Pepperoni Pizza', image: 'Pepperoni.jpg', imageType: 'jpg' }],
      offset: 0,
      number: 1,
      totalResults: 2,
    }


    const page2Mock = {
      results: [{ id: 456, title: 'Cheese Pizza', image: 'Cheese.jpg', imageType: 'jpg' }],
      offset: 1,
      number: 1,
      totalResults: 2,
    }

    vi.mocked(fetchRecipes)
      .mockResolvedValueOnce(page1Mock)
      .mockResolvedValueOnce(page2Mock)

    const { result } = renderHook(() => {
      return useFetchRecipes({ query: 'Pizza', random: false })
    }, { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    // Verify Page 1 results are flattened and hasNextPage is true
    expect(result.current.recipes).toEqual(page1Mock.results)
    expect(result.current.totalResults).toBe(2)
    expect(result.current.hasNextPage).toBe(true)

    // 2. Trigger fetching the next page
    result.current.fetchNextPage()

    // 3. Wait for the second page fetch to finish
    await waitFor(() => expect(result.current.isFetchingNextPage).toBe(false))

    // 4. Verify BOTH pages are flattened into a single flat array
    expect(result.current.recipes).toEqual([
      { id: 123, title: 'Pepperoni Pizza', image: 'Pepperoni.jpg', imageType: 'jpg' },
      { id: 456, title: 'Cheese Pizza', image: 'Cheese.jpg', imageType: 'jpg' },
    ])
    expect(result.current.recipes).toHaveLength(2)

    // 5. Verify getNextPageParam calculated correctly and stopped pagination
    expect(result.current.hasNextPage).toBe(false)
  })

  test('sets hasNextPage to false when all available recipes have been loaded', async () => {
    const singlePageMock = {
      results: [{ id: 101, title: 'Hawaii Pizza', image: 'Hawaii.jpg', imageType: 'jpg' }],
      offset: 0,
      number: 1,
      totalResults: 1, // Total matches loaded amount
    }

    vi.mocked(fetchRecipes).mockResolvedValueOnce(singlePageMock)

    const { result } = renderHook(() => useFetchRecipes({ query: 'Single', random: false }), { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.hasNextPage).toBe(false)
  })
})
