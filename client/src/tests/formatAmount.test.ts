import { describe, test, expect } from 'vitest'
import formatAmounts from '../utils/types/formatAmounts'

describe('formatAmount', () => {
  describe('When the amount is less than 10', () => {
    test('rounds the amount to the nearest quarter', () => {
      expect(formatAmounts(4.4)).toBe(4.5)
      expect(formatAmounts(5.88)).toBe(6)
      expect(formatAmounts(8.2)).toBe(8.25)
      expect(formatAmounts(8.1)).toBe(8)
    })
  })

  describe('When the amount is 10 or more', () => {
    test('rounds the amount to the nearest whole number', () => {
      expect(formatAmounts(12.3)).toBe(12)
      expect(formatAmounts(15.8)).toBe(16)
      expect(formatAmounts(10.1)).toBe(10)
    })
  })
})
