/**
 * مكون رأس الشاشة الفاخر (Premium Header)
 * رأس احترافي مع تدرجات جميلة وتأثيرات متقدمة
 */

import LinearGradient from 'expo-linear-gradient';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../theme';

interface PremiumHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  rightIcon?: string;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  gradient?: boolean;
  variant?: 'gold' | 'green' | 'blue' | 'dark';
}

export const PremiumHeader: React.FC<PremiumHeaderProps> = ({
  title,
  subtitle,
  icon,
  onLeftPress,
  onRightPress,
  rightIcon = 'bell-outline',
  style,
  titleStyle,
  gradient = true,
  variant = 'gold',
}) => {
  const getGradientColors = () => {
    switch (variant) {
      case 'green':
        return [Colors.secondary.deepGreen, Colors.secondary.emerald];
      case 'blue':
        return [Colors.secondary.navy, Colors.secondary.teal];
      case 'gold':
        return [Colors.primary.darkGold, Colors.primary.gold];
      case 'dark':
      default:
        return [Colors.secondary.sapphire, Colors.secondary.navy];
    }
  };

  const gradientColors = getGradientColors();

  const headerContent = (
    <View style={styles.container}>
      {/* الجزء الأيسر */}
      <View style={styles.leftSection}>
        {icon && (
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons
              name={icon}
              size={28}
              color={Colors.primary.gold}
            />
          </View>
        )}
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              titleStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      {/* الجزء الأيمن */}
      <TouchableOpacity
        onPress={onRightPress}
        style={styles.rightButton}
      >
        <View style={styles.notificationBadge}>
          <MaterialCommunityIcons
            name={rightIcon}
            size={24}
            color={Colors.primary.gold}
          />
        </View>
      </TouchableOpacity>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerContainer, style]}
      >
        {headerContent}
      </LinearGradient>
    );
  }

  return (
    <View style={[
      styles.headerContainer,
      { backgroundColor: gradientColors[0] },
      style,
    ]}>
      {headerContent}
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
    ...Colors.shadow.elevated,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.transparent.white20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    ...Typography.titleLarge,
    color: Colors.neutral.cream,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.neutral.cream,
    opacity: 0.8,
  },
  rightButton: {
    marginLeft: Spacing.md,
  },
  notificationBadge: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.transparent.white10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
