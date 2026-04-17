import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

export default function VoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentSession, endGame } = useGame();
  const [selectedVote, setSelectedVote] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  if (!currentSession) {
    router.replace("/");
    return null;
  }

  const handleVote = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedVote(index);
  };

  const handleRevealResult = () => {
    if (selectedVote === null) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const imposterCaught = selectedVote === currentSession.imposterIndex;
    endGame(imposterCaught, currentSession.imposterIndex);
    setShowResult(true);
  };

  const handleNewGame = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace("/(game)/setup");
  };

  const handleHome = () => {
    router.replace("/");
  };

  const imposterCaught =
    showResult && selectedVote === currentSession.imposterIndex;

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
    promptCard: {
      marginHorizontal: 20,
      marginBottom: 24,
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 20,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
    },
    promptLabel: {
      fontSize: 11,
      color: colors.accent,
      textTransform: "uppercase",
      letterSpacing: 1.5,
      marginBottom: 6,
      fontFamily: "Inter_600SemiBold",
    },
    promptText: {
      fontSize: 15,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
      lineHeight: 22,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 12,
      marginHorizontal: 20,
      fontFamily: "Inter_600SemiBold",
    },
    playerCard: {
      marginHorizontal: 20,
      marginBottom: 10,
      borderRadius: 16,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    playerName: {
      fontSize: 17,
      fontWeight: "600",
      color: colors.foreground,
      flex: 1,
      fontFamily: "Inter_600SemiBold",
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
    revealBtn: {
      backgroundColor:
        selectedVote !== null ? colors.accent : colors.secondary,
      borderRadius: 16,
      paddingVertical: 18,
      alignItems: "center",
    },
    revealBtnText: {
      fontSize: 17,
      fontWeight: "700",
      color:
        selectedVote !== null
          ? colors.accentForeground
          : colors.mutedForeground,
      fontFamily: "Inter_700Bold",
    },
    resultOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.95)",
      alignItems: "center",
      justifyContent: "center",
      padding: 32,
      zIndex: 100,
    },
    resultCard: {
      width: "100%",
      borderRadius: 28,
      padding: 32,
      alignItems: "center",
    },
    resultIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },
    resultTitle: {
      fontSize: 30,
      fontWeight: "700",
      color: "#fff",
      textAlign: "center",
      marginBottom: 8,
      fontFamily: "Inter_700Bold",
    },
    resultSub: {
      fontSize: 16,
      color: "rgba(255,255,255,0.6)",
      textAlign: "center",
      marginBottom: 8,
      fontFamily: "Inter_400Regular",
    },
    imposterReveal: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 14,
      marginBottom: 28,
      marginTop: 16,
    },
    imposterRevealText: {
      fontSize: 20,
      fontWeight: "700",
      fontFamily: "Inter_700Bold",
    },
    wordReveal: {
      backgroundColor: "rgba(255,255,255,0.08)",
      borderRadius: 14,
      paddingHorizontal: 20,
      paddingVertical: 14,
      marginBottom: 32,
      marginTop: 8,
      alignItems: "center",
    },
    wordRevealLabel: {
      fontSize: 11,
      color: "rgba(255,255,255,0.4)",
      letterSpacing: 1.5,
      textTransform: "uppercase",
      marginBottom: 4,
      fontFamily: "Inter_500Medium",
    },
    wordRevealText: {
      fontSize: 22,
      fontWeight: "700",
      color: "#fff",
      fontFamily: "Inter_700Bold",
    },
    actionRow: {
      flexDirection: "row",
      gap: 12,
      width: "100%",
    },
    actionBtn: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: "center",
    },
    actionBtnText: {
      fontSize: 15,
      fontWeight: "600",
      fontFamily: "Inter_600SemiBold",
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Text style={styles.title}>Who's the Imposter?</Text>
        </View>
        <Text style={styles.subtitle}>
          Discuss, debate, then vote together
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.promptCard}>
          <Text style={styles.promptLabel}>Someone's lying...</Text>
          <Text style={styles.promptText}>
            The imposter got no word and has been bluffing this whole time.
            Who seemed off? Vote together as a group.
          </Text>
        </View>

        <Text style={styles.sectionLabel}>Vote for the Imposter</Text>

        {currentSession.players.map((name, index) => (
          <Pressable
            key={index}
            style={[
              styles.playerCard,
              {
                backgroundColor:
                  selectedVote === index ? colors.accent + "22" : colors.card,
                borderWidth: 2,
                borderColor:
                  selectedVote === index ? colors.accent : "transparent",
              },
            ]}
            onPress={() => handleVote(index)}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor:
                  selectedVote === index
                    ? colors.accent + "44"
                    : colors.secondary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather
                name={selectedVote === index ? "check-circle" : "user"}
                size={20}
                color={
                  selectedVote === index ? colors.accent : colors.mutedForeground
                }
              />
            </View>
            <Text style={styles.playerName}>{name}</Text>
            {selectedVote === index && (
              <View
                style={{
                  backgroundColor: colors.accent,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.accentForeground,
                    fontFamily: "Inter_600SemiBold",
                  }}
                >
                  Voted
                </Text>
              </View>
            )}
          </Pressable>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.revealBtn}
          onPress={handleRevealResult}
          disabled={selectedVote === null}
        >
          <Text style={styles.revealBtnText}>
            {selectedVote !== null ? "Reveal the Imposter!" : "Select a suspect"}
          </Text>
        </Pressable>
      </View>

      {showResult && (
        <View style={styles.resultOverlay}>
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: imposterCaught
                  ? colors.primary + "15"
                  : colors.imposter + "15",
              },
            ]}
          >
            <View
              style={[
                styles.resultIcon,
                {
                  backgroundColor: imposterCaught
                    ? colors.primary + "30"
                    : colors.imposter + "30",
                },
              ]}
            >
              <Feather
                name={imposterCaught ? "shield" : "alert-triangle"}
                size={36}
                color={imposterCaught ? colors.primary : colors.imposter}
              />
            </View>

            <Text style={styles.resultTitle}>
              {imposterCaught ? "Imposter Caught!" : "Imposter Escaped!"}
            </Text>
            <Text style={styles.resultSub}>
              {imposterCaught
                ? "Great teamwork! The crew wins."
                : "The imposter fooled everyone!"}
            </Text>

            <View
              style={[
                styles.imposterReveal,
                {
                  backgroundColor: imposterCaught
                    ? colors.primary + "22"
                    : colors.imposter + "22",
                },
              ]}
            >
              <Text
                style={[
                  styles.imposterRevealText,
                  {
                    color: imposterCaught ? colors.primary : colors.imposter,
                  },
                ]}
              >
                {currentSession.players[currentSession.imposterIndex]} was the Imposter
              </Text>
            </View>

            <View style={styles.wordReveal}>
              <Text style={styles.wordRevealLabel}>The word was</Text>
              <Text style={styles.wordRevealText}>{currentSession.word}</Text>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                style={[
                  styles.actionBtn,
                  { backgroundColor: colors.secondary },
                ]}
                onPress={handleHome}
              >
                <Text
                  style={[
                    styles.actionBtnText,
                    { color: colors.foreground },
                  ]}
                >
                  Home
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.actionBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleNewGame}
              >
                <Text
                  style={[
                    styles.actionBtnText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  Play Again
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
