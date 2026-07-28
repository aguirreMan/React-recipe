import { test, expect, vi, afterEach, beforeEach, describe } from 'vitest'
import { fetchRecipeData } from '../utils/types/fetchRecipeData'

describe('fetching recipe data endpoints instructions and ingredients', () => {
  const recipeDataResponse = {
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
        measures: {
          us: 'us system',
          metric: 'metric system'
        },
        formattedMeasures: {
          us: '2 tbsp',
          metric: '30 ml'
        }
      }
    ],
    instructions: [
      {
        number: 1,
        step: 'mix milk and vanilla syrup'
      }
    ]
  }

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => recipeDataResponse,
    } as Response))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('fetches recipe data successfully when given a valid ID', async () => {
    const data = await fetchRecipeData('244')

    expect(data).toEqual(recipeDataResponse)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('http://localhost:3000/spoonacularInstructions/recipes/244/instructions',
        { signal: undefined }
    )
  })

  //test for nan id
  test('throws an error if recipeId is not a numeric string', async () => {
    await expect(fetchRecipeData('vanilla ice cream cake')).rejects.toThrow('Recipe id must be a number')
  })

  // test for a missing id
  test('throws an error if recipeId is empty', async () => {
    await expect(fetchRecipeData('')).rejects.toThrow('Failed Fetching Recipe ID')
  })

  // test for abort controller passing in signals
  test('forwards AbortSignal to fetch when provided', async () => {
    const controller = new AbortController()
    await fetchRecipeData('244', controller.signal)

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
        { signal: controller.signal }
      )
    })

  // test for server errors
  test('throws an error if fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')))
    await expect(fetchRecipeData('244')).rejects.toThrow('Failed to fetch')
  })

  test('throws an error if recipeId is empty', async () => {
    await expect(fetchRecipeData('')).rejects.toThrow('Failed Fetching Recipe ID')

    expect(fetch).not.toHaveBeenCalled()
  })
})
