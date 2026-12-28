import { z } from 'zod';

import { CATALOG_IMAGE_MAX_MB, CATALOG_IMAGE_TYPES } from '@sportbot/api/entities/catalog';

// catalogImageFileSchema пакета проверяет File, а в RN из галереи приходит описание снимка — те же правила для него
export const imageAssetSchema = z.object({
  mimeType: z.enum(CATALOG_IMAGE_TYPES, 'Только JPEG, PNG или WebP'),
  fileSize: z.number().max(CATALOG_IMAGE_MAX_MB * 1024 * 1024, `Нужно до ${CATALOG_IMAGE_MAX_MB} МБ`),
});
