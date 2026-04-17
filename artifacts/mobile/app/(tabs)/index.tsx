import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { players } = useGame();

  const totalGames = players.reduce((acc, p) => Math.max(acc, p.gamesPlayed), 0);
  const topPlayer = [...players].sort((a, b) => b.score - a.score)[0];

  const handlePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/(game)/setup");
  };

  const handleLeaderboard = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/leaderboard");
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollInner: {
      paddingHorizontal: 20,
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 24,
      paddingBottom:
        Platform.OS === "web"
          ? 34
          : insets.bottom > 0
          ? insets.bottom + 80
          : 90,
    },
    logoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 32,
    },
    logoImg: {
      width: 52,
      height: 52,
      borderRadius: 14,
    },
    appName: {
      fontSize: 28,
      fontWeight: "700",
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
    },
    appTagline: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    heroCard: {
      borderRadius: 24,
      padding: 28,
      marginBottom: 16,
      overflow: "hidden",
      position: "relative",
    },
    heroBg: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.primary,
      opacity: 0.12,
    },
    heroBorder: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.primary + "40",
    },
    heroTitle: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.primary,
      textTransform: "uppercase",
      letterSpacing: 1.5,
      marginBottom: 10,
      fontFamily: "Inter_600SemiBold",
    },
    heroHeading: {
      fontSize: 26,
      fontWeight: "700",
      color: colors.foreground,
      marginBottom: 8,
      fontFamily: "Inter_700Bold",
      lineHeight: 33,
    },
    heroSub: {
      fontSize: 14,
      color: colors.mutedForeground,
      lineHeight: 21,
      fontFamily: "Inter_400Regular",
      marginBottom: 24,
    },
    playBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "center",
      gap: 8,
    },
    playBtnText: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.primaryForeground,
      fontFamily: "Inter_700Bold",
    },
    row: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 18,
    },
    statValue: {
      fontSize: 28,
      fontWeight: "700",
      color: colors.foreground,
      fontFamily: "Inter_700Bold",
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    leaderBtn: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 18,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      marginBottom: 16,
    },
    leaderBtnIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.accent + "22",
      alignItems: "center",
      justifyContent: "center",
    },
    leaderBtnLabel: {
      flex: 1,
    },
    leaderBtnTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    leaderBtnSub: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    howToCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 20,
    },
    howToTitle: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 16,
      fontFamily: "Inter_600SemiBold",
    },
    howToStep: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      marginBottom: 14,
    },
    stepNum: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
    },
    stepNumText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    stepText: {
      flex: 1,
      fontSize: 14,
      color: colors.foreground,
      lineHeight: 20,
      fontFamily: "Inter_400Regular",
    },
  });

  const steps = [
    "Add player names and pick a category",
    "Each player secretly taps their name to see their word — or discovers they are the Imposter",
    "Everyone gives clues without saying their word. The Imposter bluffs!",
    "Vote on who you think is the Imposter and reveal the truth",
  ];

  return (
    <View style={styles.container}>
      <View style={styles.scrollInner}>
        <View style={styles.logoRow}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logoImg}
            resizeMode="cover"
          />
          <View>
            <Text style={styles.appName}>Imposter Words</Text>
            <Text style={styles.appTagline}>The party word game</Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroBg} />
          <View style={styles.heroBorder} />
          <Text style={styles.heroTitle}>New Game</Text>
          <Text style={styles.heroHeading}>
            One player{"\n"}got no word
          </Text>
          <Text style={styles.heroSub}>
            Find the imposter before they blend in. Are you brave enough?
          </Text>
          <Pressable style={styles.playBtn} onPress={handlePlay}>
            <Feather name="play" size={20} color={colors.primaryForeground} />
            <Text style={styles.playBtnText}>Start Game</Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{players.length}</Text>
            <Text style={styles.statLabel}>Players saved</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalGames}</Text>
            <Text style={styles.statLabel}>Games played</Text>
          </View>
        </View>

        <Pressable style={styles.leaderBtn} onPress={handleLeaderboard}>
          <View style={styles.leaderBtnIcon}>
            <Feather name="award" size={22} color={colors.accent} />
          </View>
          <View style={styles.leaderBtnLabel}>
            <Text style={styles.leaderBtnTitle}>Leaderboard</Text>
            <Text style={styles.leaderBtnSub}>
              {topPlayer
                ? `${topPlayer.name} leads with ${topPlayer.score} pts`
                : "No scores yet"}
            </Text>
          </View>
          <Feather
            name="chevron-right"
            size={18}
            color={colors.mutedForeground}
          />
        </Pressable>

        <View style={styles.howToCard}>
          <Text style={styles.howToTitle}>How to Play</Text>
          {steps.map((step, i) => (
            <View key={i} style={styles.howToStep}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
