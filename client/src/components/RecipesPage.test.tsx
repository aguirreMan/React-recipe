import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'

import RecipesPage from './RecipesPage'
import { useFetchRecipes } from '@/hooks/useFetchRecipes'


vi.mock('@/hooks/useFetchRecipes', () => ({
    useFetchRecipes: vi.fn(),
}))

vi.mock('./Categories', () => ({
    default: ({ onCategoryClicked }: { onCategoryClicked: (title: string) => void }) => (
        <button onClick={() => onCategoryClicked('Desserts')}>Desserts</button>
    ),
}))

vi.mock('./SpoonacularRecipes', () => ({
    default: ({ title, onRecipeClick }: { title: string; onRecipeClick: () => void }) => (
        <button onClick={onRecipeClick}>{title}</button>
    ),
}))

const recipes = [
    {
        id: 1,
        title: 'Breakfast Tacos',
        image: 'breakfast-tacos.jpg',
    },
]

const fetchNextPage = vi.fn()

beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useFetchRecipes).mockReturnValue({
        recipes,
        totalResults: 1,
        isLoading: false,
        hasNextPage: false,
        isFetchingNextPage: false,
        fetchNextPage: vi.fn(),
        error: null
    })
})


function renderRouter(initialEntry = '/recipes') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
                <Route path='/recipes' element={<RecipesPage />} />
            </Routes>
        </MemoryRouter>
    )
}

describe('RecipesPage', () => {
    it('shows recipes and hides categories after a search', () => {
        renderRouter('/recipes?query=tacos&isCategory=false')

        expect(screen.getByRole('button', { name: 'Breakfast Tacos' })).toBeInTheDocument()

        expect(screen.queryByRole('button', { name: 'Desserts' })).not.toBeInTheDocument()
    })

    it('searches the selected category as a random category', async () => {
        const user = userEvent.setup()

        renderRouter()

        await user.click(screen.getByRole('button', { name: 'Desserts' }))

        expect(useFetchRecipes).toHaveBeenLastCalledWith({
            query: 'Desserts',
            random: true,
        })

        expect(screen.getByRole('button', { name: 'Breakfast Tacos' })).toBeInTheDocument()

        expect(screen.queryByRole('button', { name: 'Desserts' })).not.toBeInTheDocument()
    })


    it('loads more recipes when another page is available', async () => {
        const user = userEvent.setup()

        vi.mocked(useFetchRecipes).mockReturnValue({
            recipes,
            totalResults: 20,
            isLoading: false,
            hasNextPage: true,
            isFetchingNextPage: false,
            fetchNextPage,
            error: null,
        })

        renderRouter('/recipes?query=tacos&isCategory=false')

        const loadMoreButton = screen.getByRole('button', {
            name: 'Load more recipes!',
        })

        expect(loadMoreButton).toBeInTheDocument()

        await user.click(loadMoreButton)

        expect(fetchNextPage).toHaveBeenCalledTimes(1)
    })
})