import { useFetchRecipeData } from '@/hooks/useFetchRecipeData'
import { fetchRecipeData } from '@/utils/types/fetchRecipeData'
import { describe, beforeEach, test, expect, vi } from 'vitest'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'

vi.mock('../utils/types/fetchRecipeData', () => ({
  fetchRecipeData: vi.fn(),
}))

describe('useFetchRecipeData hook', () => {
  let queryClient: QueryClient

  const recipeDataReturn = {
    id: 244,
    title: 'Ice cream cake',
    image: 'ice-cream-cake.jpg',
    imageType: 'jpg',
    servings: 8,
    extendedIngredients: [
      {
        name: 'vanilla syrup',
        nameClean: 'vanilla syrup',
        original: '2 spoons vanilla syrup',
        amount: 2,
        unit: 'tbsp',
      }
    ],
    instructions: [{ number: 1, step: 'mix milk and vanilla syrup' }]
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

  test('fetches and returns recipe data', async () => {
    vi.mocked(fetchRecipeData).mockResolvedValueOnce(recipeDataReturn)
    const { result } = renderHook(() => useFetchRecipeData('244'), { wrapper })

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.recipeData).toEqual(recipeDataReturn)

    //expect(fetchRecipeData).toHaveBeenCalledWith('244', expect.any(AbortSignal))
  })

  //test for enabled recipe data is undefined
  test('does not fetch when recipeId is undefined or empty', () => {
    const { result } = renderHook(() => useFetchRecipeData(undefined), { wrapper })
    expect(result.current.loading).toBe(false)
    expect(result.current.recipeData).toBeUndefined()

    //a fetch should not be called
    expect(fetchRecipeData).not.toHaveBeenCalled()
  })

  //test for errors
  test('handles errors from tanstack', async () => {
    vi.mocked(fetchRecipeData).mockRejectedValueOnce(new Error('test error'))
    const { result } = renderHook(() => useFetchRecipeData('244'), { wrapper })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.recipeData).toBeUndefined()
    expect(result.current.error?.message).toBe('test error')

  })
})
