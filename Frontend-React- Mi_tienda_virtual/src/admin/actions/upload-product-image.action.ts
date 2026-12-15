import { tiendaApi } from '@/api/tiendaApi';

interface UploadProductImageResponse {
  fileName: string;
}

export const uploadProductImageAction = async (
  file: File,
): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await tiendaApi.post<UploadProductImageResponse>(
    '/files/product',
    formData,
  );

  return data.fileName;
};
