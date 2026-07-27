import { useQuery } from '@tanstack/react-query'
import { fetchRecipeData } from '../utils/types/fetchRecipeData'

export default function useFetchRecipeData(recipeId: string | undefined) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['recipe-data', recipeId],
    queryFn: ({ signal }) => fetchRecipeData(recipeId!, signal),
    enabled: !!recipeId,
    staleTime: 1000 * 60 * 5,
  })

  return { recipeData: data, loading: isLoading, error }
}
