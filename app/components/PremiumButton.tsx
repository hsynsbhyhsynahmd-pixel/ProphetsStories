/**
 * مكون الزر الفاخر (Premium Button)
 * زر احترافي مع تأثيرات جميلة وخيارات متعددة
 */

import LinearGradient from 'expo-linear-gradient';
import React, { useRef, useEffect, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Animated,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../theme';

interface PremiumButtonProps {
  title: string;
  onPress: () => void;
  icon?: string;
  iconPosition?: 'left' | 'right';
  type?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  gradient?: boolean;
}

export const PremiumButton: React.FC<PremiumButtonProps> = ({
  title,
  onPress,
  icon,
  iconPosition = 'left',
  type = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  gradient = true,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isPressed, setIsPressed] = useState(false);

  // تأثير الضغط
  const handlePressIn = () => {
    setIsPressed(true);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    setIsPressed(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  // الألوان حسب النوع
  const getColors = () => {
    switch (type) {
      case 'primary':
        return [Colors.primary.gold, Colors.primary.lightGold];
      case 'secondary':
        return [Colors.secondary.emerald, Colors.secondary.teal];
      case 'success':
        return [Colors.status.success, Colors.secondary.emerald];
      case 'danger':
        return [Colors.status.error, Colors.accent.coral];
      case 'warning':
        return [Colors.status.warning, Colors.accent.amber];
      default:
        return [Colors.primary.gold, Colors.primary.lightGold];
    }
  };

  // أحجام حسب الحجم
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          height: 36,
          paddingHorizontal: Spacing.md,
          borderRadius: BorderRadius.md,
          fontSize: 12,
        };
      case 'large':
        return {
          height: 52,
          paddingHorizontal: Spacing.xl,
          borderRadius: BorderRadius.lg,
          fontSize: 16,
        };
      case 'medium':
      default:
        return {
          height: 44,
          paddingHorizontal: Spacing.lg,
          borderRadius: BorderRadius.md,
          fontSize: 14,
        };
    }
  };

  const sizeStyles = getSizeStyles();
  const [startColor, endColor] = getColors();

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          width: fullWidth ? '100%' : 'auto',
        },
      ]}
    >
      <TouchableOpacity
        onPress={!disabled && !loading ? onPress : undefined}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.7}
        disabled={disabled || loading}
      >
        {gradient ? (
          <LinearGradient
            colors={[startColor, endColor]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.buttonContainer,
              {
                height: sizeStyles.height,
                paddingHorizontal: sizeStyles.paddingHorizontal,
                borderRadius: sizeStyles.borderRadius,
                opacity: disabled ? 0.5 : 1,
              },
              style,
            ]}
          >
            <View style={styles.buttonContent}>
              {loading ? (
                <Text style={[styles.loadingText, { fontSize: sizeStyles.fontSize }]}>
                  ⏳
                </Text>
              ) : (
                <>
                  {icon && iconPosition === 'left' && (
                    <MaterialCommunityIcons
                      name={icon}
                      size={sizeStyles.fontSize + 4}
                      color="#FFF"
                      style={styles.iconLeft}
                    />
                  )}
                  <Text
                    style={[
                      styles.buttonText,
                      {
                        fontSize: sizeStyles.fontSize,
                        color: type === 'primary' ? '#000' : '#FFF',
                      },
                      textStyle,
                    ]}
                  >
                    {title}
                  </Text>
                  {icon && iconPosition === 'right' && (
                    <MaterialCommunityIcons
                      name={icon}
                      size={sizeStyles.fontSize + 4}
                      color="#FFF"
                      style={styles.iconRight}
                    />
                  )}
                </>
              )}
            </View>
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.buttonContainer,
              {
                height: sizeStyles.height,
                paddingHorizontal: sizeStyles.paddingHorizontal,
                borderRadius: sizeStyles.borderRadius,
                backgroundColor: startColor,
                opacity: disabled ? 0.5 : 1,
              },
              style,
            ]}
          >
            <View style={styles.buttonContent}>
              {loading ? (
                <Text style={[styles.loadingText, { fontSize: sizeStyles.fontSize }]}>
                  ⏳
                </Text>
              ) : (
                <>
                  {icon && iconPosition === 'left' && (
                    <MaterialCommunityIcons
                      name={icon}
                      size={sizeStyles.fontSize + 4}
                      color="#FFF"
                      style={styles.iconLeft}
                    />
                  )}
                  <Text
                    style={[
                      styles.buttonText,
                      { fontSize: sizeStyles.fontSize },
                      textStyle,
                    ]}
                  >
                    {title}
                  </Text>
                  {icon && iconPosition === 'right' && (
                    <MaterialCommunityIcons
                      name={icon}
                      size={sizeStyles.fontSize + 4}
                      color="#FFF"
                      style={styles.iconRight}
                    />
                  )}
                </>
              )}
            </View>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    ...Colors.shadow.medium,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '600',
    color: '#FFF',
  },
  iconLeft: {
    marginRight: Spacing.sm,
  },
  iconRight: {
    marginLeft: Spacing.sm,
  },
  loadingText: {
    fontSize: 18,
  },
});
