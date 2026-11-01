import { useQuery } from '@tanstack/react-query'

interface GetMySubmissionsPayload {
  userId: number
}

export interface Submission {
  id: number
  fileName: string
  fileUrl: string
  submittedAt: string
  onTime: boolean
}

export interface UserSubmission {
  id: number
  topicId: number
  userId: number
  fileName: string
  fileUrl: string
  submittedAt: string
}

export function useGetMySubmissions({ userId }: GetMySubmissionsPayload) {
  return useQuery({
    queryKey: ['my-submissions', userId],
    queryFn: async () => {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/user/${userId}/submissions`
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao buscar entregas')
      }

      return response.json() as Promise<UserSubmission[]>
    },
    enabled: !!userId,
  })
}