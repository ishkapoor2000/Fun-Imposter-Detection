import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { themes } from "@/data/wordPairs";

export default function SetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { startGame } = useGame();
  const [playerNames, setPlayerNames] = useState<string[]>([""]);
  const [selectedTheme, setSelectedTheme] = useState("All");
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const addPlayer = () => {
    if (playerNames.length >= 15) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayerNames((prev) => [...prev, ""]);
    setTimeout(() => {
      inputRefs.current[playerNames.length]?.focus();
    }, 100);
  };

  const removePlayer = (index: number) => {
    if (playerNames.length <= 3) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayerNames((prev) => prev.filter((_, i) => i !== index));
  };

  const updateName = (index: number, value: string) => {
    setPlayerNames((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const canStart = playerNames.filter((n) => n.trim()).length >= 3;

  const handleStart = () => {
    Keyboard.dismiss();
    const validNames = playerNames.filter((n) => n.trim());
    if (validNames.length < 3) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    startGame(validNames, selectedTheme);
    router.push("/(game)/reveal");
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
      paddingHorizontal: 20,
      paddingBottom: 16,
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
    sectionLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 10,
      marginHorizontal: 20,
      fontFamily: "Inter_600SemiBold",
    },
    themeScroll: {
      paddingHorizontal: 20,
      gap: 8,
      marginBottom: 24,
    },
    themeChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      marginRight: 8,
    },
    themeChipText: {
      fontSize: 14,
      fontWeight: "500",
      fontFamily: "Inter_500Medium",
    },
    playerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 20,
      marginBottom: 10,
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 4,
    },
    playerIndex: {
      fontSize: 14,
      color: colors.mutedForeground,
      width: 24,
      fontFamily: "Inter_500Medium",
    },
    playerInput: {
      flex: 1,
      fontSize: 16,
      color: colors.foreground,
      paddingVertical: 14,
      fontFamily: "Inter_400Regular",
    },
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginHorizontal: 20,
      paddingVertical: 14,
      marginBottom: 8,
    },
    addBtnText: {
      fontSize: 15,
      color: colors.primary,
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
      backgroundColor: canStart ? colors.primary : colors.secondary,
      borderRadius: 16,
      paddingVertical: 18,
      alignItems: "center",
    },
    startBtnText: {
      fontSize: 17,
      fontWeight: "700",
      color: canStart ? colors.primaryForeground : colors.mutedForeground,
      fontFamily: "Inter_700Bold",
    },
    hint: {
      fontSize: 12,
      color: colors.mutedForeground,
      textAlign: "center",
      marginTop: 8,
      fontFamily: "Inter_400Regular",
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={styles.title}>Game Setup</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionLabel}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.themeScroll}
        >
          {themes
            .filter((t) => t !== "All")
            .concat(["All"])
            .map((theme) => (
              <Pressable
                key={theme}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor:
                      selectedTheme === theme
                        ? colors.primary
                        : colors.card,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedTheme(theme);
                }}
              >
                <Text
                  style={[
                    styles.themeChipText,
                    {
                      color:
                        selectedTheme === theme
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                >
                  {theme}
                </Text>
              </Pressable>
            ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>Players (min 3)</Text>

        {playerNames.map((name, index) => (
          <View key={index} style={styles.playerRow}>
            <Text style={styles.playerIndex}>{index + 1}</Text>
            <TextInput
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              style={styles.playerInput}
              value={name}
              onChangeText={(val) => updateName(index, val)}
              placeholder={`Player ${index + 1}`}
              placeholderTextColor={colors.mutedForeground}
              returnKeyType={index < playerNames.length - 1 ? "next" : "done"}
              onSubmitEditing={() => {
                if (index < playerNames.length - 1) {
                  inputRefs.current[index + 1]?.focus();
                } else {
                  addPlayer();
                }
              }}
              autoCapitalize="words"
            />
            {playerNames.length > 3 && (
              <Pressable onPress={() => removePlayer(index)} hitSlop={8}>
                <Feather name="x" size={18} color={colors.mutedForeground} />
              </Pressable>
            )}
          </View>
        ))}

        {playerNames.length < 15 && (
          <Pressable style={styles.addBtn} onPress={addPlayer}>
            <Feather name="plus-circle" size={18} color={colors.primary} />
            <Text style={styles.addBtnText}>Add Player</Text>
          </Pressable>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.startBtn}
          onPress={handleStart}
          disabled={!canStart}
        >
          <Text style={styles.startBtnText}>
            {canStart ? "Assign Roles" : "Need at least 3 players"}
          </Text>
        </Pressable>
        {canStart && (
          <Text style={styles.hint}>
            {playerNames.filter((n) => n.trim()).length} players •{" "}
            {selectedTheme} theme
          </Text>
        )}
      </View>
    </View>
  );
}
