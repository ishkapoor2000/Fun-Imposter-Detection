import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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

  if (!currentSession) {
    router.replace("/");
    return null;
  }

  const allRevealed = currentSession.revealed.every(Boolean);

  const handlePlayerTap = (index: number) => {
    if (currentSession.revealed[index]) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setViewing(index);
    setShowWord(false);
  };

  const handleReveal = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowWord(true);
  };

  const handleDone = () => {
    if (viewing !== null) {
      markRevealed(viewing);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setViewing(null);
    setShowWord(false);
  };

  const handleStartDiscussion = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/(game)/vote");
  };

  const isImposter =
    viewing !== null && viewing === currentSession.imposterIndex;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 8,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      fontSize: 22,
      fontWeight: "700",
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    playersGrid: {
      padding: 20,
      gap: 12,
    },
    playerCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    playerAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    playerName: {
      fontSize: 17,
      fontWeight: "600",
      color: colors.foreground,
      flex: 1,
      fontFamily: "Inter_600SemiBold",
    },
    revealedBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: colors.secondary,
    },
    revealedText: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_500Medium",
    },
    footer: {
      padding: 20,
      paddingBottom:
        Platform.OS === "web"
          ? 34
          : insets.bottom > 0
          ? insets.bottom + 16
          : 24,
    },
    startBtn: {
      backgroundColor: allRevealed ? colors.primary : colors.secondary,
      borderRadius: 16,
      paddingVertical: 18,
      alignItems: "center",
    },
    startBtnText: {
      fontSize: 17,
      fontWeight: "700",
      color: allRevealed ? colors.primaryForeground : colors.mutedForeground,
      fontFamily: "Inter_700Bold",
    },
    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.92)",
      alignItems: "center",
      justifyContent: "center",
      padding: 32,
      zIndex: 100,
    },
    overlayCard: {
      width: "100%",
      borderRadius: 24,
      padding: 32,
      alignItems: "center",
    },
    overlayName: {
      fontSize: 28,
      fontWeight: "700",
      color: "#fff",
      marginBottom: 4,
      fontFamily: "Inter_700Bold",
      textAlign: "center",
    },
    overlayHint: {
      fontSize: 14,
      color: "rgba(255,255,255,0.5)",
      marginBottom: 32,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
    },
    wordBox: {
      width: "100%",
      backgroundColor: "rgba(255,255,255,0.08)",
      borderRadius: 20,
      paddingVertical: 40,
      paddingHorizontal: 24,
      alignItems: "center",
      marginBottom: 24,
    },
    wordLabel: {
      fontSize: 12,
      color: "rgba(255,255,255,0.4)",
      textTransform: "uppercase",
      letterSpacing: 1.5,
      marginBottom: 12,
      fontFamily: "Inter_500Medium",
    },
    wordText: {
      fontSize: 32,
      fontWeight: "700",
      color: "#fff",
      textAlign: "center",
      fontFamily: "Inter_700Bold",
    },
    imposterText: {
      fontSize: 32,
      fontWeight: "700",
      color: colors.imposter,
      textAlign: "center",
      fontFamily: "Inter_700Bold",
    },
    tapHint: {
      fontSize: 14,
      color: "rgba(255,255,255,0.4)",
      fontFamily: "Inter_400Regular",
    },
    revealBtn: {
      width: "100%",
      paddingVertical: 18,
      borderRadius: 16,
      alignItems: "center",
      marginBottom: 12,
    },
    revealBtnText: {
      fontSize: 17,
      fontWeight: "700",
      fontFamily: "Inter_700Bold",
    },
    doneBtn: {
      paddingVertical: 14,
    },
    doneBtnText: {
      fontSize: 15,
      color: "rgba(255,255,255,0.5)",
      fontFamily: "Inter_500Medium",
      textAlign: "center",
    },
    imposterBadge: {
      fontSize: 40,
      marginBottom: 8,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={styles.title}>Tap Your Name</Text>
        </View>
        <Text style={styles.subtitle}>
          Each player secretly checks their role. Don't show others!
        </Text>
      </View>

      <View style={styles.playersGrid}>
        {currentSession.players.map((name, index) => (
          <Pressable
            key={index}
            style={[
              styles.playerCard,
              currentSession.revealed[index] && {
                opacity: 0.5,
              },
            ]}
            onPress={() => handlePlayerTap(index)}
            disabled={currentSession.revealed[index]}
          >
            <View
              style={[
                styles.playerAvatar,
                {
                  backgroundColor: currentSession.revealed[index]
                    ? colors.secondary
                    : colors.primary + "22",
                },
              ]}
            >
              <Feather
                name={currentSession.revealed[index] ? "check" : "user"}
                size={20}
                color={
                  currentSession.revealed[index]
                    ? colors.mutedForeground
                    : colors.primary
                }
              />
            </View>
            <Text style={styles.playerName}>{name}</Text>
            {currentSession.revealed[index] ? (
              <View style={styles.revealedBadge}>
                <Text style={styles.revealedText}>Done</Text>
              </View>
            ) : (
              <Feather
                name="chevron-right"
                size={18}
                color={colors.mutedForeground}
              />
            )}
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.footer}>
        <Pressable
          style={styles.startBtn}
          onPress={handleStartDiscussion}
          disabled={!allRevealed}
        >
          <Text style={styles.startBtnText}>
            {allRevealed ? "Start Discussion" : "Waiting for all players..."}
          </Text>
        </Pressable>
      </View>

      {viewing !== null && (
        <View style={styles.overlay}>
          <View
            style={[
              styles.overlayCard,
              {
                backgroundColor: isImposter
                  ? colors.imposter + "15"
                  : colors.primary + "10",
              },
            ]}
          >
            <Text style={styles.overlayName}>
              {currentSession.players[viewing]}
            </Text>
            <Text style={styles.overlayHint}>only you can see this</Text>

            <View style={styles.wordBox}>
              {!showWord ? (
                <>
                  <Text style={styles.wordLabel}>Your Role</Text>
                  <Feather name="eye-off" size={40} color="rgba(255,255,255,0.3)" />
                  <Text style={[styles.tapHint, { marginTop: 16 }]}>
                    Tap to reveal
                  </Text>
                </>
              ) : isImposter ? (
                <>
                  <Text style={styles.wordLabel}>You are</Text>
                  <Text style={styles.imposterText}>THE IMPOSTER</Text>
                  <Text style={[styles.tapHint, { marginTop: 12, color: colors.imposter + "88" }]}>
                    Don't get caught 😏
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.wordLabel}>Your Word</Text>
                  <Text style={styles.wordText}>{currentSession.word}</Text>
                  <Text style={[styles.tapHint, { marginTop: 12 }]}>
                    Don't say it directly!
                  </Text>
                </>
              )}
            </View>

            {!showWord ? (
              <Pressable
                style={[
                  styles.revealBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleReveal}
              >
                <Text style={[styles.revealBtnText, { color: colors.primaryForeground }]}>
                  Reveal My Role
                </Text>
              </Pressable>
            ) : (
              <Pressable style={styles.doneBtn} onPress={handleDone}>
                <Text style={styles.doneBtnText}>Got it, lock it in</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );
}
