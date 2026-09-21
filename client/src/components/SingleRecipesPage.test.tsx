import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'

import SingleRecipePage from './SingleRecipePage'
import { useFetchRecipeData } from '@/hooks/useFetchRecipeData'
import { useScaleServings } from '@/hooks/useScaleServings'



vi.mock('@/hooks/useFetchRecipeData', () => ({
    useFetchRecipeData: vi.fn()
}))

vi.mock('@/hooks/useScaleServings', () => ({
    useScaleServings: vi.fn()
}))

const recipe = {
    id: 1,
    title: 'Pancakes',
    image: 'pancakes.jpg',
    servings: 4,
    extendedIngredients: [],
    instructions: [
        { number: 1, step: 'Mix the flour' },
        { number: 2, step: 'Add the milk' },
        { number: 3, step: 'Add the eggs' },
        { number: 4, step: 'Mix the batter' },
        { number: 5, step: 'Heat the pan' },
        { number: 6, step: 'Cook the pancakes' },
    ],
}

beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useFetchRecipeData).mockReturnValue({
        recipeData: recipe,
        loading: false,
        error: null,
    })

    vi.mocked(useScaleServings).mockReturnValue({
        servingsSize: 4,
        scaleIngredients: [],
        incrementServings: vi.fn(),
        decrementServings: vi.fn(),
        resetServings: vi.fn(),
    })
})

function renderRouter() {
    return render(
        <MemoryRouter initialEntries={['/recipes/1']}>
            <Routes>
                <Route path='/recipes/:recipeId' element={<SingleRecipePage />} />
            </Routes>
        </MemoryRouter>
    )
}

describe('Page behavior for single recipes page', () => {
    it('shows four instructions initially and toggles the remaining instructions', async () => {
        const user = userEvent.setup()
        renderRouter()


        expect(screen.getByText(/Step 1:/i)).toBeInTheDocument()
        expect(screen.getByText(/Step 4:/i)).toBeInTheDocument()

        expect(screen.queryByText(/Step 5:/i)).not.toBeInTheDocument()
        expect(screen.queryByText(/Step 6:/i)).not.toBeInTheDocument()

        // Expand
        await user.click(screen.getByRole('button', { name: /show 2 more steps/i }))

        // new instructions appear
        expect(screen.getByText(/Step 5:/i)).toBeInTheDocument()
        expect(screen.getByText(/Step 6:/i)).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: /hide instructions/i }))

        expect(screen.queryByText(/Step 5:/i)).not.toBeInTheDocument()
        expect(screen.queryByText(/Step 6:/i)).not.toBeInTheDocument()
    })

    it('shows us units by defaults and onToggle it switches to metric units', async () => {
        const user = userEvent.setup()

        vi.mocked(useScaleServings).mockReturnValue({
            servingsSize: 4,
            scaleIngredients: [
                {
                    name: 'flour',
                    nameClean: 'flour',
                    original: '1 cup flour',
                    amount: 1,
                    unit: 'cup',
                    formattedMeasures: {
                        us: '1 cup',
                        metric: '120 g'
                    },
                },
            ],
            incrementServings: vi.fn(),
            decrementServings: vi.fn(),
            resetServings: vi.fn(),
        })
        renderRouter()

        expect(screen.getByText('1 cup flour')).toBeInTheDocument()
        expect(screen.queryByText('120 g flour')).not.toBeInTheDocument()

        await user.click(screen.getByRole('switch', { name: /switch to metric units/i }))

        expect(screen.getByText('120 g flour')).toBeInTheDocument()
        expect(screen.queryByText('1 cup flour')).not.toBeInTheDocument()


    })
})