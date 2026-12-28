import { View } from 'react-native';
import { Cloud, Combine, Smartphone } from 'lucide-react-native';

import type { AccountSummary } from '@sportbot/api/entities/guest-transfer';

import type { GuestData } from '@/shared/db/guest-transfer';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';

import { CHOICES, MERGE_TEXT, type Side, totalsText } from '../constants';

type SideChoiceProps = {
  phone: GuestData;
  account: AccountSummary;
  selected: Side;
  onSelect: (side: Side) => void;
};

export const SideChoice = ({ phone, account, selected, onSelect }: SideChoiceProps) => (
  <View className="px-gutter">
    <ChoiceGroup accessibilityLabel="Что оставить">
      {CHOICES.map(({ side, title }) => (
        <ChoiceTile
          key={side}
          title={title}
          description={side === 'merge' ? MERGE_TEXT : totalsText(side === 'phone' ? phone : account)}
          icon={side === 'merge' ? Combine : side === 'phone' ? Smartphone : Cloud}
          selected={selected === side}
          onSelect={() => onSelect(side)}
        />
      ))}
    </ChoiceGroup>
  </View>
);
