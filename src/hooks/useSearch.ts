import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestIDRef =  useRef(0)

  useEffect(() => {
    const requestId = ++requestIDRef.current

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true)
        setError(null)

        const data = await searchItems(query)

        if (requestId === requestIDRef.current) {
          setResults(data)
        }
      } catch (err) {
        if (requestId === requestIDRef.current) {
          setError(
            err instanceof Error ? err.message : 'Something went wrong'
          )
        }
      } finally {
        if (requestId === requestIDRef.current) {
          setIsLoading(false)
        }
      }
    }, 300)

    return () => {
      clearTimeout(timer)
    }
  }, [query])


  return { query, setQuery, results, isLoading, error }
}
