import { render, screen } from '@testing-library/react'
import { describe, vi, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import UnitToggle from './UnitToggle'

describe('unit toggle', () => {
    it('calls onToggle with metric when metric button is clicked', async () => {
        const user = userEvent.setup()
        const onToggle = vi.fn()

        render(<UnitToggle unit="us" onToggle={onToggle} />)

        await user.click(screen.getByRole('switch', { name: /switch to metric units/i }))

        expect(onToggle).toHaveBeenCalledWith('metric')

    })

    it('calls onToggle with US when US button is clicked', async () => {
        const user = userEvent.setup()
        const onToggle = vi.fn()

        render(<UnitToggle unit="metric" onToggle={onToggle} />)

        await user.click(screen.getByRole('switch', { name: /switch to us units/i }))

        expect(onToggle).toHaveBeenCalledWith('us')
    })
})