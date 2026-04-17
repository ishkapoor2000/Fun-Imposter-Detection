import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

export default function RevealScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentSession, markRevealed } = useGame();
  const [viewing, setViewing] = useState<number | null>(null);
  const [showWord, setShowWord] = useState(false);

  // Scale animation for the word reveal
  const wordScale = useRef(new Animated.Value(0.7)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  if (!currentSession) {
    router.replace("/");
    return null;
  }

  const allRevealed = currentSession.revealed.every(Boolean);

  const handlePlayerTap = (index: number) => {
    if (currentSession.revealed[index]) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    cardScale.setValue(0.88);
    cardOpacity.setValue(0);
    wordScale.setValue(0.7);
    wordOpacity.setValue(0);
    setViewing(index);
    setShowWord(false);
    Animated.parallel([
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 200 }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  const handleReveal = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowWord(true);
    wordScale.setValue(0.6);
    wordOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(wordScale, { toValue: 1, useNativeDriver: true, damping: 14, stiffness: 180 }),
      Animated.timing(wordOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  };

  const handleDone = () => {
    if (viewing !== null) markRevealed(viewing);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setViewing(null);
    setShowWord(false);
  };

  const handleStartDiscussion = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/(game)/vote");
  };

  // Imposter sees their decoy word, crew sees the main word
  const wordToShow =
    viewing !== null
      ? viewing === currentSession.imposterIndex
        ? currentSession.imposterWord
        : currentSession.word
      : "";

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    topRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
    backBtn: {
      width: 40, height: 40, borderRadius: 20,
      backgroundColor: colors.card, alignItems: "center", justifyContent: "center",
    },
    roundBadge: {
      paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
      backgroundColor: colors.primary + "22",
    },
    roundText: { fontSize: 13, color: colors.primary, fontFamily: "Inter_600SemiBold" },
    title: { fontSize: 22, fontWeight: "700", color: colors.foreground, fontFamily: "Inter_700Bold", flex: 1 },
    subtitle: { fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    playersGrid: { padding: 20, gap: 10 },
    playerCard: {
      backgroundColor: colors.card, borderRadius: 16, padding: 18,
      flexDirection: "row", alignItems: "center", gap: 14,
    },
    playerAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
    playerName: { fontSize: 17, fontWeight: "600", color: colors.foreground, flex: 1, fontFamily: "Inter_600SemiBold" },
    revealedBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.secondary },
    revealedText: { fontSize: 12, color: colors.mutedForeground, fontFamily: "Inter_500Medium" },
    footer: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 : insets.bottom > 0 ? insets.bottom + 16 : 24,
    },
    startBtn: {
      borderRadius: 16, paddingVertical: 18, alignItems: "center",
      backgroundColor: allRevealed ? colors.primary : colors.secondary,
    },
    startBtnText: {
      fontSize: 17, fontWeight: "700", fontFamily: "Inter_700Bold",
      color: allRevealed ? colors.primaryForeground : colors.mutedForeground,
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.93)",
      alignItems: "center", justifyContent: "center",
      padding: 24, zIndex: 100,
    },
    overlayCard: { width: "100%", borderRadius: 26, padding: 28, alignItems: "center" },
    overlayName: {
      fontSize: 26, fontWeight: "700", color: "#fff", marginBottom: 2,
      fontFamily: "Inter_700Bold", textAlign: "center",
    },
    overlayHint: {
      fontSize: 13, color: "rgba(255,255,255,0.45)", marginBottom: 28,
      fontFamily: "Inter_400Regular", textAlign: "center",
    },
    wordBox: {
      width: "100%", backgroundColor: "rgba(255,255,255,0.07)",
      borderRadius: 20, paddingVertical: 36, paddingHorizontal: 24,
      alignItems: "center", marginBottom: 22,
    },
    wordLabel: {
      fontSize: 11, color: "rgba(255,255,255,0.35)", textTransform: "uppercase",
      letterSpacing: 1.8, marginBottom: 14, fontFamily: "Inter_500Medium",
    },
    wordText: { fontSize: 30, fontWeight: "700", color: "#fff", textAlign: "center", fontFamily: "Inter_700Bold" },
    tapHint: { fontSize: 14, color: "rgba(255,255,255,0.35)", fontFamily: "Inter_400Regular" },
    revealBtn: { width: "100%", paddingVertical: 18, borderRadius: 16, alignItems: "center", marginBottom: 12 },
    revealBtnText: { fontSize: 17, fontWeight: "700", fontFamily: "Inter_700Bold" },
    doneBtn: { paddingVertical: 14 },
    doneBtnText: { fontSize: 15, color: "rgba(255,255,255,0.4)", fontFamily: "Inter_500Medium", textAlign: "center" },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={styles.title}>Tap Your Name</Text>
          <View style={styles.roundBadge}>
            <Text style={styles.roundText}>Round {currentSession.round}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          Each player secretly checks their word — don't show others!
        </Text>
      </View>

      <View style={styles.playersGrid}>
        {currentSession.players.map((name, index) => (
          <Pressable
            key={index}
            style={[styles.playerCard, currentSession.revealed[index] && { opacity: 0.45 }]}
            onPress={() => handlePlayerTap(index)}
            disabled={currentSession.revealed[index]}
          >
            <View
              style={[
                styles.playerAvatar,
                { backgroundColor: currentSession.revealed[index] ? colors.secondary : colors.primary + "22" },
              ]}
            >
              <Feather
                name={currentSession.revealed[index] ? "check" : "user"}
                size={20}
                color={currentSession.revealed[index] ? colors.mutedForeground : colors.primary}
              />
            </View>
            <Text style={styles.playerName}>{name}</Text>
            {currentSession.revealed[index] ? (
              <View style={styles.revealedBadge}>
                <Text style={styles.revealedText}>Ready</Text>
              </View>
            ) : (
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            )}
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.footer}>
        <Pressable style={styles.startBtn} onPress={handleStartDiscussion} disabled={!allRevealed}>
          <Text style={styles.startBtnText}>
            {allRevealed
              ? "Start Discussion"
              : `${currentSession.revealed.filter(Boolean).length}/${currentSession.players.length} ready...`}
          </Text>
        </Pressable>
      </View>

      {viewing !== null && (
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.overlayCard,
              {
                backgroundColor: colors.card + "EE",
                transform: [{ scale: cardScale }],
                opacity: cardOpacity,
              },
            ]}
          >
            <Text style={styles.overlayName}>{currentSession.players[viewing]}</Text>
            <Text style={styles.overlayHint}>only you can see this</Text>

            <View style={styles.wordBox}>
              {!showWord ? (
                <>
                  <Text style={styles.wordLabel}>Your Word</Text>
                  <Feather name="eye-off" size={38} color="rgba(255,255,255,0.25)" />
                  <Text style={[styles.tapHint, { marginTop: 14 }]}>tap to reveal</Text>
                </>
              ) : (
                <Animated.View style={{ alignItems: "center", transform: [{ scale: wordScale }], opacity: wordOpacity }}>
                  <Text style={styles.wordLabel}>Your Word</Text>
                  <Text style={styles.wordText}>{wordToShow}</Text>
                  <Text style={[styles.tapHint, { marginTop: 14 }]}>
                    Don't say it directly!
                  </Text>
                </Animated.View>
              )}
            </View>

            {!showWord ? (
              <Pressable style={[styles.revealBtn, { backgroundColor: colors.primary }]} onPress={handleReveal}>
                <Text style={[styles.revealBtnText, { color: colors.primaryForeground }]}>
                  Reveal My Word
                </Text>
              </Pressable>
            ) : (
              <Pressable style={styles.doneBtn} onPress={handleDone}>
                <Text style={styles.doneBtnText}>Got it — lock it in</Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      )}
    </View>
  );
}
