
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface CancelSubmissionParams {
  userId: number;
  topicId: number;
}

export function useCancelSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, topicId }: CancelSubmissionParams) => {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/documents/submission/${userId}/${topicId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao cancelar envio.');
      }

      return response.json();
    },

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['mySubmissions', variables.userId],
      });

      queryClient.invalidateQueries({
        queryKey: ['usersDelivery', variables.topicId],
      });
    },
  });
}
