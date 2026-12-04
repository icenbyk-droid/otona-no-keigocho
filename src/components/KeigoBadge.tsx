import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts, Radii, Spacing } from '../theme/tokens';
import { KeigoTag } from '../types/quiz';

interface KeigoBadgeProps {
  tag: KeigoTag;
  label: string;
}

const TAG_STYLE_MAP: Record<KeigoTag, { bg: string; fg: string; prefix: string }> = {
  sonkeigo: { bg: Colors.sonkeigoBg, fg: Colors.sonkeigoText, prefix: '↑' },
  kenjougo: { bg: Colors.kenjougoBg, fg: Colors.kenjougoText, prefix: '↓' },
  teichougo: { bg: Colors.teichougoBg, fg: Colors.teichougoText, prefix: '◆' },
  cushion: { bg: Colors.cushionBg, fg: Colors.cushionText, prefix: '◎' },
  business: { bg: Colors.businessBg, fg: Colors.businessText, prefix: '■' },
};

export function KeigoBadge({ tag, label }: KeigoBadgeProps) {
  const palette = TAG_STYLE_MAP[tag];
  const hasDirectionArrow = label.includes('↑') || label.includes('↓');
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {!hasDirectionArrow && (
        <Text style={[styles.prefix, { color: palette.fg }]}>{palette.prefix}</Text>
      )}
      <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md - 2,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 5,
  },
  prefix: {
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.sans,
    letterSpacing: 0.3,
  },
});
