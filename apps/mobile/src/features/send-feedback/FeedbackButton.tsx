import { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react-native';
import { View } from 'react-native';

import { NavTile } from '@/shared/ui/kit/NavTile';

import { FeedbackSheet } from './FeedbackSheet';

// Плитка над разделами профиля: открывает шторку «Идея». Единственный синий акцент экрана
export const FeedbackButton = () => {
  const [open, setOpen] = useState(false);

  return (
    <View className="px-gutter">
      <NavTile
        layout="row"
        marked
        icon={MessageSquarePlus}
        title="Есть идея?"
        summary="Или что-то сломалось — напиши нам"
        onPress={() => setOpen(true)}
      />
      <FeedbackSheet open={open} onOpenChange={setOpen} />
    </View>
  );
};
