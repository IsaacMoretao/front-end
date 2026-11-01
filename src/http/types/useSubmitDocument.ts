import { useMutation, useQueryClient } from '@tanstack/react-query'

interface SubmitDocumentPayload {
  userId: number
  topicId: number
  file: File
}

export function useSubmitDocument() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['submit-document'],

    mutationFn: async ({
      userId,
      topicId,
      file,
    }: SubmitDocumentPayload) => {
      const formData = new FormData()

      formData.append('file', file)

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/submitDocument/${topicId}/${userId}`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao enviar documento')
      }

      return response.json()
    },

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['my-submissions', variables.userId],
      })

      queryClient.invalidateQueries({
        queryKey: ['topics'],
      })
    },
  })
}