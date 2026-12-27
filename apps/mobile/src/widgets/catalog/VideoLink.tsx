import * as WebBrowser from 'expo-web-browser';
import { CirclePlay, Search } from 'lucide-react-native';

import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { videoSearchUrl } from './video-search';

type VideoLinkProps = {
  name: string;
  /** Свой ролик записи; нет — ведём в поиск YouTube по названию */
  videoUrl?: string | null;
};

// Видео техники: свой ролик или поиск по названию на YouTube — порт VideoLink.tsx.
// Открывается во встроенном браузере, поэтому не SoftExternalLink
export const VideoLink = ({ name, videoUrl }: VideoLinkProps) => (
  <SoftButton
    variant="tonal"
    size="sm"
    icon={videoUrl ? CirclePlay : Search}
    className="min-h-11 self-start"
    onPress={() => {
      const url = videoUrl || videoSearchUrl(name);
      if (url.startsWith('https://')) void WebBrowser.openBrowserAsync(url);
    }}
  >
    {videoUrl ? 'Видео техники' : 'Найти видео на YouTube'}
  </SoftButton>
);
