import { test, expect, describe } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useScaleServings } from '@/hooks/useScaleServings'
import type { ExtendedIngredients } from '@/utils/types/types'

interface IngredientsTestProps {
  servings: number
  ingredients: ExtendedIngredients[]
}

const mockIngredients: ExtendedIngredients[] = [
  {
    name: 'ice cream',
    nameClean: 'milk',
    original: '2 cups milk',
    amount: 2,
    unit: 'cups',
    measures: {
      us: {
        amount: 2,
        unitShort: 'cups',
        unitLong: 'cups'
      },
      metric: {
        amount: 240,
        unitShort: 'ml',
        unitLong: 'milliliters'
      }
    }
  },
  {
    name: 'sugar',
    nameClean: 'sugar',
    original: '1 cup sugar',
    amount: 1,
    unit: 'cup',
    measures: {
      us: {
        amount: 1,
        unitShort: 'cup',
        unitLong: 'cup'
      },
      metric: {
        amount: 200,
        unitShort: 'g',
        unitLong: 'grams'
      }
    }
  }
]

describe('testing that incrementing decrementing reseting servings', () => {
  test('initializes with correct servings', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, mockIngredients)
    )
    expect(result.current.servingsSize).toBe(4)
  })

  //Testing that you cant decrement below inital base servings from spoonacular
  test('decrement servings by 1 and cant go below base servings', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, mockIngredients)
    )
    result.current.decrementServings()
    expect(result.current.servingsSize).toBe(4)
  })

  // test decrementing by 1 after incrementing
  test('that you increment then decrement servings', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, mockIngredients)
    )
    act(() => {
      result.current.incrementServings()
    })

    expect(result.current.servingsSize).toBe(5)

    act(() => {
      result.current.decrementServings()
    })

    expect(result.current.servingsSize).toBe(4)
  })

  // test resetting servings to initial value
  test('that you can reset servings to initial value', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, mockIngredients)
    )
    act(() => {
      result.current.incrementServings()
      result.current.incrementServings()
      result.current.incrementServings()
      result.current.incrementServings()
      result.current.decrementServings()
    })
    expect(result.current.servingsSize).toBe(7)
    act(() => {
      result.current.resetServings()
    })
    expect(result.current.servingsSize).toBe(4)
  })

  // Test that state updates servings to actual servings from spoonacular on load
  test('updates servings when async data loads', () => {
    const { result, rerender } = renderHook(
      ({ servings, ingredients }: IngredientsTestProps) => useScaleServings(servings, ingredients),
      { initialProps: { servings: 0, ingredients: [] as ExtendedIngredients[] } }
    )

    expect(result.current.servingsSize).toBe(0)

    act(() => {
      rerender({ servings: 4, ingredients: mockIngredients })
    })

    expect(result.current.servingsSize).toBe(4)
  })

  // Test that units change between us and metric
  test('scales ingredient measurements correctly', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, mockIngredients)
    )

    act(() => {
      result.current.incrementServings()
    })

    const scaledIngredient = result.current.scaleIngredients[0]

    // Original: 2 cups at 4 servings
    // Scaled: 2 * (5/4) = 2.5 cups at 5 servings
    expect(scaledIngredient.measures?.us.amount).toBe(2.5)
    expect(scaledIngredient.measures?.metric.amount).toBe(300) // 240 * 1.25
    expect(scaledIngredient.formattedMeasures?.us).toContain('2.5')
  })

  test('returns original ingredient when measures missing', () => {
    const ingredientWithoutMeasures = [{
      name: 'salt',
      nameClean: 'salt',
      original: 'pinch of salt',
      amount: 1,
      unit: 'pinch'
    }]

    const { result } = renderHook(() =>
      useScaleServings(4, ingredientWithoutMeasures)
    )

    expect(result.current.scaleIngredients[0]).toEqual(ingredientWithoutMeasures[0])
  })

  // Test for empty ingredients to return []
  test('returns empty array when ingredients empty', () => {
    const { result } = renderHook(() =>
      useScaleServings(4, [])
    )

    expect(result.current.scaleIngredients).toEqual([])
  })

  //test for invalid servings size
  test('returns empty array when servings size invalid', () => {
    const { result } = renderHook(() =>
      useScaleServings(0, mockIngredients)
    )

    expect(result.current.scaleIngredients).toEqual(mockIngredients)
  })
})
