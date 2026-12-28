import { useState } from 'react';
import { View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImagePlus } from 'lucide-react-native';
import type { UseMutationResult } from '@tanstack/react-query';

import { CATALOG_IMAGE_MAX_MB } from '@sportbot/api/entities/catalog';

import { toAssetUrl } from '@/shared/api';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

import { imageAssetSchema } from './image-asset';

export type ImageUpload = Pick<
  UseMutationResult<{ imagePath: string; imageUrl: string }, Error, File>,
  'mutate' | 'isPending'
>;

type ImageFieldProps = {
  /** Текущая картинка записи — адрес для показа */
  initialUrl: string | null;
  alt: string;
  upload: ImageUpload;
  /** Путь загруженной картинки — в поле imagePath формы */
  onUploaded: (imagePath: string) => void;
};

// Картинка записи — порт widgets/catalog/ImageField.tsx: файл сразу уходит на сервер, в форму попадает только путь
export const ImageField = ({ initialUrl, alt, upload, onUploaded }: ImageFieldProps) => {
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    const asset = result.assets?.[0];
    if (result.canceled || !asset) return;
    const checked = imageAssetSchema.safeParse({
      mimeType: asset.mimeType ?? 'image/jpeg',
      fileSize: asset.fileSize ?? 0,
    });
    if (!checked.success) {
      setError(checked.error.issues[0]?.message ?? 'Не подходит файл');
      return;
    }
    setError(null);
    // FormData в RN принимает объект с uri вместо File
    const file = { uri: asset.uri, name: asset.fileName ?? 'image.jpg', type: checked.data.mimeType };
    upload.mutate(file as unknown as File, {
      onSuccess: (image) => {
        setUrl(image.imageUrl);
        onUploaded(image.imagePath);
      },
    });
  };

  return (
    <View className="gap-2">
      <MediaTile src={toAssetUrl(url) ?? null} alt={alt} size="cover" emptyLabel="картинки пока нет" />
      <SoftButton variant="tonal" icon={ImagePlus} loading={upload.isPending} onPress={() => void pick()}>
        {url ? 'Заменить картинку' : 'Загрузить картинку'}
      </SoftButton>
      <Text size="xs" className="px-1 text-sb-ink/55">
        {`JPEG, PNG или WebP, до ${CATALOG_IMAGE_MAX_MB} МБ`}
      </Text>
      <ErrorText errors={error} />
    </View>
  );
};
