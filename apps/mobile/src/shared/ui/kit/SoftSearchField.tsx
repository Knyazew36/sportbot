import { useRef } from 'react';
import { Search, X } from 'lucide-react-native';

import { Icon } from './Icon';
import type { InputRef } from './KitTextInput';
import { SoftButton } from './SoftButton';
import { SoftInput } from './SoftField';

type SoftSearchFieldProps = {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
};

// Поиск по названию (SearchField фронта): лупа слева, крестик очистки справа. Меню под клавиатурой прячется само
export const SoftSearchField = ({ value, onValueChange, placeholder = 'Название', onFocus, onBlur, className }: SoftSearchFieldProps) => {
  const ref = useRef<InputRef>(null);

  return (
    <SoftInput
      ref={ref}
      value={value}
      onChangeText={onValueChange}
      onFocus={onFocus}
      onBlur={onBlur}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      returnKeyType="search"
      autoCorrect={false}
      className={className ? `h-12 ${className}` : 'h-12'}
      lead={<Icon as={Search} />}
      trail={
        value ? (
          <SoftButton
            variant="ghost"
            size="icon-sm"
            icon={X}
            accessibilityLabel="Очистить поиск"
            onPress={() => {
              onValueChange('');
              ref.current?.focus();
            }}
          />
        ) : undefined
      }
    />
  );
};
