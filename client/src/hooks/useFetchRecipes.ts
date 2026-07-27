//import { useState, useEffect } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchRecipes } from '../utils/types/fetchRecipes'
import { FetchRecipesParams } from '../utils/types/types'

export function useFetchRecipes({ query, random }: FetchRecipesParams) {
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error } = useInfiniteQuery({
    queryKey: ['recipes', query, random],
    queryFn: ({ pageParam = 1, signal }) => fetchRecipes(query, pageParam, random, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loadedRecipes = allPages.reduce((total, page) => total + (page.results?.length ?? 0), 0)
      return loadedRecipes < lastPage.totalResults ? allPages.length + 1 : undefined
    },
    enabled: !!query || random,
  })

  const recipes = data?.pages.flatMap(page => page.results) ?? []
  const totalResults = data?.pages[0]?.totalResults ?? 0

  return { recipes, totalResults, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage, error }
}
