import { useMutation } from '@tanstack/react-query';

import { apiEndpoints } from '#/constants/apiEndpoints';
import { POST } from '#/constants/generic';
import { performRequest } from '#/services/apiClient';
import type { ImageUploadResponse } from '#/types/core/image.types';

export function useImageMutations() {
  const upload = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      // FormData bypasses the axios camel→snake interceptor, so use the raw field name.
      formData.append('file', file);
      return performRequest<ImageUploadResponse, Record<string, unknown>>({
        method: POST,
        url: apiEndpoints.CORE_IMAGE_UPLOAD,
        payload: formData as unknown as Record<string, unknown>,
        config: { headers: { 'Content-Type': 'multipart/form-data' } },
      });
    },
  });

  return { upload };
}
