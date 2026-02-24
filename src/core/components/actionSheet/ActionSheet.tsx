import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../colors/colors';
import { Typography } from '../../fonts/typography';
import { hexToRgba } from '../../utils/hexToRGBA';
import { Icon } from '../icon/Icon';
import { IconName } from '../icon/types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface ActionSheetItem {
  id: string;
  label: string;
  icon?: IconName;
  iconColor?: string;
  destructive?: boolean;
  onPress: () => void;
}

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  items: ActionSheetItem[];
}

export const ActionSheet = ({ visible, onClose, title, items }: ActionSheetProps) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleItemPress = (item: ActionSheetItem) => {
    onClose();
    setTimeout(() => item.onPress(), 300);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[s.overlay, { opacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                s.container,
                {
                  transform: [{ translateY }],
                  paddingBottom: insets.bottom + 16,
                },
              ]}
            >
              <View style={s.handle} />

              {title && (
                <Text style={[Typography['Footnote / Regular'], s.title]}>
                  {title}
                </Text>
              )}

              <View style={s.itemsContainer}>
                {items.map((item, index) => {
                  const isFirst = index === 0;
                  const isLast = index === items.length - 1;

                  return (
                    <React.Fragment key={item.id}>
                      <TouchableOpacity
                        style={[
                          s.item,
                          isFirst && s.itemFirst,
                          isLast && s.itemLast,
                        ]}
                        onPress={() => handleItemPress(item)}
                        activeOpacity={0.7}
                      >
                        {item.icon && (
                          <View
                            style={[
                              s.iconContainer,
                              {
                                backgroundColor: hexToRgba(
                                  item.iconColor || colors.Primary[500],
                                  0.15
                                ),
                              },
                            ]}
                          >
                            <Icon
                              name={item.icon}
                              size={20}
                              color={item.destructive ? colors.Error[500] : (item.iconColor || colors.Primary[500])}
                            />
                          </View>
                        )}
                        <Text
                          style={[
                            Typography['Callout / Regular'],
                            s.itemLabel,
                            item.destructive && s.itemLabelDestructive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                      {!isLast && <View style={s.divider} />}
                    </React.Fragment>
                  );
                })}
              </View>

              <TouchableOpacity
                style={s.cancelButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={[Typography['Callout / Emphasized'], s.cancelText]}>
                  Отмена
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: hexToRgba('#000', 0.6),
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.Other.Background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.Neutral[600],
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    color: colors.Neutral[500],
    textAlign: 'center',
    marginBottom: 16,
  },
  itemsContainer: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  itemFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  itemLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemLabel: {
    color: '#FFF',
    flex: 1,
  },
  itemLabelDestructive: {
    color: colors.Error[500],
  },
  divider: {
    height: 1,
    backgroundColor: hexToRgba('#EBEBF5', 0.08),
    marginLeft: 64,
  },
  cancelButton: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 8,
    alignItems: 'center',
  },
  cancelText: {
    color: colors.Primary[500],
  },
});
