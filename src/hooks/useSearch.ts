import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'
import { useDebounce } from './useDebounce'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('q') || ''
  })

  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debouncedQuery = useDebounce(query, 300)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (query) {
      params.set('q', query)
    } else {
      params.delete('q')
    }

    const queryString = params.toString()
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname

      console.log('Updating URL to:', newUrl)

    window.history.replaceState({}, '', newUrl)
  }, [query])

  useEffect(() => {
    const requestId = ++requestIdRef.current

    const runSearch = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const data = await searchItems(debouncedQuery)

        if (requestId === requestIdRef.current) {
          setResults(data)
        }
      } catch (err) {
        if (requestId === requestIdRef.current) {
          setError(
            err instanceof Error ? err.message : 'Something went wrong'
          )
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false)
        }
      }
    }

    runSearch()
  }, [debouncedQuery])

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
  }
}