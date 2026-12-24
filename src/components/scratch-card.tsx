import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

const COLS = 12;
const ROWS = 8;
const TOTAL_CELLS = COLS * ROWS;
const REVEAL_THRESHOLD = 0.55;

interface ScratchCardProps {
  children: React.ReactNode;
  onReveal?: () => void;
  revealed?: boolean;
  promptText?: string;
}

/**
 * Interactive finger-scratch card using a grid overlay and PanResponder.
 * Works across iOS, Android, and Web inside Expo Go without extra native builds.
 */
export function ScratchCard({
  children,
  onReveal,
  revealed: externalRevealed = false,
  promptText = 'Scratch here with your finger to reveal',
}: ScratchCardProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [cleared, setCleared] = useState<Set<number>>(() => new Set());
  const [isRevealed, setIsRevealed] = useState(externalRevealed);
  const sizeRef = useRef(size);
  const clearedRef = useRef(cleared);
  const revealedRef = useRef(isRevealed);

  sizeRef.current = size;
  revealedRef.current = isRevealed || externalRevealed;

  function revealAll() {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setIsRevealed(true);
    onReveal?.();
  }

  function scratchAt(x: number, y: number) {
    const { width, height } = sizeRef.current;
    if (!width || !height || revealedRef.current) return;

    const col = Math.floor((x / width) * COLS);
    const row = Math.floor((y / height) * ROWS);

    const next = new Set(clearedRef.current);
    let changed = false;

    // Brush radius of 1 cell around finger touch for a smooth scratch feel
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
          const idx = r * COLS + c;
          if (!next.has(idx)) {
            next.add(idx);
            changed = true;
          }
        }
      }
    }

    if (changed) {
      clearedRef.current = next;
      setCleared(next);
      if (next.size / TOTAL_CELLS >= REVEAL_THRESHOLD) {
        revealAll();
      }
    }
  }

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !revealedRef.current,
        onMoveShouldSetPanResponder: () => !revealedRef.current,
        onPanResponderGrant: (evt) => {
          scratchAt(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
        },
        onPanResponderMove: (evt) => {
          scratchAt(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  }

  const fullyRevealed = isRevealed || externalRevealed;
  const percent = Math.round((cleared.size / TOTAL_CELLS) * 100);

  return (
    <View style={styles.wrapper}>
      <View style={styles.card} onLayout={handleLayout}>
        <View style={styles.underlay}>{children}</View>

        {!fullyRevealed ? (
          <View style={styles.overlay} {...panResponder.panHandlers}>
            {Array.from({ length: ROWS }).map((_, row) => (
              <View key={row} style={styles.row}>
                {Array.from({ length: COLS }).map((__, col) => {
                  const idx = row * COLS + col;
                  const isCleared = cleared.has(idx);
                  return (
                    <View
                      key={idx}
                      style={[
                        styles.cell,
                        isCleared
                          ? styles.cellCleared
                          : (row + col) % 2 === 0
                            ? styles.cellFoilA
                            : styles.cellFoilB,
                      ]}
                    />
                  );
                })}
              </View>
            ))}
            {cleared.size < 6 ? (
              <View style={styles.promptOverlay} pointerEvents="none">
                <ThemedText style={styles.promptText}>{promptText}</ThemedText>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      {!fullyRevealed ? (
        <View style={styles.footer}>
          <ThemedText themeColor="textSecondary" style={styles.progressText}>
            Scratched {percent}%
          </ThemedText>
          <Pressable onPress={revealAll}>
            <ThemedText style={styles.skipText}>Reveal all</ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: Spacing.two,
  },
  card: {
    width: '100%',
    minHeight: 240,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  underlay: {
    flex: 1,
    minHeight: 240,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'column',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
  cellFoilA: {
    backgroundColor: '#B8BFC9',
  },
  cellFoilB: {
    backgroundColor: '#AAB2BD',
  },
  cellCleared: {
    backgroundColor: 'transparent',
  },
  promptOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  promptText: {
    color: '#2D3436',
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(255,255,255,0.65)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.one,
  },
  progressText: {
    fontSize: 13,
  },
  skipText: {
    color: '#C62828',
    fontWeight: '600',
    fontSize: 13,
  },
});
