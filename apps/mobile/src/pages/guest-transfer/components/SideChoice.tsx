import { View } from 'react-native';

import type { AccountSummary } from '@sportbot/api/entities/guest-transfer';

import type { GuestData } from '@/shared/db/guest-transfer';
import { OptionButton } from '@/shared/ui/kit/OptionButton';

import { CHOICES, type Side, totalsText } from '../constants';

type SideChoiceProps = {
  phone: GuestData;
  account: AccountSummary;
  selected: Side | null;
  onSelect: (side: Side) => void;
};

export const SideChoice = ({ phone, account, selected, onSelect }: SideChoiceProps) => (
  <View className="px-gutter gap-3">
    {CHOICES.map(({ side, title }) => (
      <OptionButton
        key={side}
        title={title}
        meta={totalsText(side === 'phone' ? phone : account)}
        selected={selected === side}
        onPress={() => onSelect(side)}
      />
    ))}
  </View>
);
