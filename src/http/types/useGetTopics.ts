import { useQuery } from '@tanstack/react-query'

export interface Topic {
  id: number
  title: string
  description: string
  endDate: string
  createdAt: string
}

export function useGetTopics() {
  return useQuery({
    queryKey: ['topics'],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/listTopic`
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao buscar tópicos')
      }

      return response.json() as Promise<Topic[]>
    },
  })
}