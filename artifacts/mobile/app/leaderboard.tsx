import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

export default function LeaderboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { players, clearPlayers } = useGame();

  const sorted = [...players].sort((a, b) => b.score - a.score);

  const handleClear = () => {
    Alert.alert(
      "Reset Leaderboard",
      "This will clear all scores and players. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: clearPlayers,
        },
      ]
    );
  };

  const medalColors = [colors.accent, "#A0AEC0", "#CD7F32"];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
      paddingHorizontal: 20,
      paddingBottom: 20,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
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
    resetBtn: {
      padding: 8,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 40,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: 16,
      marginBottom: 8,
      fontFamily: "Inter_600SemiBold",
    },
    emptySubtext: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      fontFamily: "Inter_400Regular",
    },
    playerCard: {
      marginHorizontal: 20,
      marginBottom: 10,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    rankBadge: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    rankText: {
      fontSize: 15,
      fontWeight: "700",
      fontFamily: "Inter_700Bold",
    },
    playerInfo: {
      flex: 1,
    },
    playerName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 2,
      fontFamily: "Inter_600SemiBold",
    },
    playerMeta: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    scoreContainer: {
      alignItems: "flex-end",
    },
    score: {
      fontSize: 22,
      fontWeight: "700",
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    scoreLabel: {
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    scoring: {
      marginHorizontal: 20,
      marginBottom: 20,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
    },
    scoringTitle: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.mutedForeground,
      marginBottom: 10,
      textTransform: "uppercase",
      letterSpacing: 1,
      fontFamily: "Inter_600SemiBold",
    },
    scoringRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    scoringLabel: {
      fontSize: 13,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
    },
    scoringPoints: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={styles.title}>Leaderboard</Text>
        </View>
        {sorted.length > 0 && (
          <Pressable style={styles.resetBtn} onPress={handleClear}>
            <Feather name="trash-2" size={20} color={colors.destructive} />
          </Pressable>
        )}
      </View>

      {sorted.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="award" size={56} color={colors.mutedForeground} />
          <Text style={styles.emptyText}>No scores yet</Text>
          <Text style={styles.emptySubtext}>
            Play a game and add player names to track scores here
          </Text>
        </View>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom:
              Platform.OS === "web"
                ? 34
                : insets.bottom > 0
                ? insets.bottom + 16
                : 24,
          }}
          ListHeaderComponent={
            <View style={styles.scoring}>
              <Text style={styles.scoringTitle}>Scoring</Text>
              <View style={styles.scoringRow}>
                <Text style={styles.scoringLabel}>Imposter wins (uncaught)</Text>
                <Text style={styles.scoringPoints}>+2 pts</Text>
              </View>
              <View style={styles.scoringRow}>
                <Text style={styles.scoringLabel}>Crew catches imposter</Text>
                <Text style={styles.scoringPoints}>+1 pt each</Text>
              </View>
              <View style={styles.scoringRow}>
                <Text style={styles.scoringLabel}>Wrong vote</Text>
                <Text style={[styles.scoringPoints, { color: colors.mutedForeground }]}>0 pts</Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.playerCard,
                index === 0 && {
                  borderWidth: 2,
                  borderColor: colors.accent + "66",
                },
              ]}
            >
              <View
                style={[
                  styles.rankBadge,
                  {
                    backgroundColor:
                      index < 3
                        ? medalColors[index] + "22"
                        : colors.secondary,
                  },
                ]}
              >
                {index < 3 ? (
                  <Text
                    style={[
                      styles.rankText,
                      { color: medalColors[index] },
                    ]}
                  >
                    {index === 0 ? "1st" : index === 1 ? "2nd" : "3rd"}
                  </Text>
                ) : (
                  <Text
                    style={[
                      styles.rankText,
                      { color: colors.mutedForeground, fontSize: 13 },
                    ]}
                  >
                    #{index + 1}
                  </Text>
                )}
              </View>

              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{item.name}</Text>
                <Text style={styles.playerMeta}>
                  {item.gamesPlayed} game{item.gamesPlayed !== 1 ? "s" : ""} played
                </Text>
              </View>

              <View style={styles.scoreContainer}>
                <Text style={styles.score}>{item.score}</Text>
                <Text style={styles.scoreLabel}>points</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
