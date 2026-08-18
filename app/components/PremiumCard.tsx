/**
 * مكون البطاقة الفاخرة (Premium Card)
 * بطاقة احترافية مع تأثيرات جميلة وظلال فاخرة
 */

import LinearGradient from 'expo-linear-gradient';
import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ViewStyle,
  Text,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../theme';

interface PremiumCardProps {
  title?: string;
  subtitle?: string;
  icon?: string;
  iconColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
  children?: React.ReactNode;
  gradient?: boolean;
  gradientStart?: string;
  gradientEnd?: string;
  variant?: 'light' | 'dark' | 'premium' | 'gradient';
}

export const PremiumCard: React.FC<PremiumCardProps> = ({
  title,
  subtitle,
  icon,
  iconColor = Colors.primary.gold,
  onPress,
  style,
  children,
  gradient = true,
  gradientStart = Colors.primary.gold,
  gradientEnd = Colors.primary.lightGold,
  variant = 'dark',
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getBackgroundColor = () => {
    switch (variant) {
      case 'light':
        return Colors.light.surface;
      case 'premium':
        return Colors.primary.gold;
      case 'gradient':
        return undefined;
      case 'dark':
      default:
        return Colors.dark.surface;
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'light':
        return Colors.light.onSurface;
      case 'premium':
        return '#000';
      case 'dark':
      default:
        return Colors.dark.onSurface;
    }
  };

  const cardContent = (
    <View style={styles.content}>
      {icon && (
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name={icon}
            size={32}
            color={iconColor}
          />
        </View>
      )}
      
      <View style={styles.textContainer}>
        {title && (
          <Text
            style={[
              styles.title,
              { color: getTextColor() },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        )}
        {subtitle && (
          <Text
            style={[
              styles.subtitle,
              { color: getTextColor(), opacity: 0.7 },
            ]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {!children && (
        <MaterialCommunityIcons
          name="chevron-left"
          size={24}
          color={getTextColor()}
          style={{ opacity: 0.5 }}
        />
      )}
    </View>
  );

  const innerContent = (
    <>
      {cardContent}
      {children}
    </>
  );

  const isClickable = !!onPress;
  const Container = isClickable ? TouchableOpacity : View;

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Container
        {...(isClickable && {
          onPress,
          onPressIn: handlePressIn,
          onPressOut: handlePressOut,
          activeOpacity: 0.9,
        })}
      >
        {variant === 'gradient' && gradient ? (
          <LinearGradient
            colors={[gradientStart, gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.cardContainer,
              { borderRadius: BorderRadius.lg },
              style,
            ]}
          >
            {innerContent}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.cardContainer,
              {
                backgroundColor: getBackgroundColor(),
                borderRadius: BorderRadius.lg,
              },
              style,
            ]}
          >
            {innerContent}
          </View>
        )}
      </Container>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    ...Colors.shadow.medium,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    marginRight: Spacing.md,
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.transparent.white10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
});
