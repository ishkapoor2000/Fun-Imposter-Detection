import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Confetti from "@/components/Confetti";
import { ScoreEvent, useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";

type Phase = "voting" | "results";

export default function VoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentSession, castVote, calculateScores, applyScores, nextRound } = useGame();

  const [votingFor, setVotingFor] = useState<number | null>(null); // which player is currently picking
  const [phase, setPhase] = useState<Phase>("voting");
  const [scoreEvents, setScoreEvents] = useState<ScoreEvent[]>([]);
  const [confetti, setConfetti] = useState(false);
  const [scoresApplied, setScoresApplied] = useState(false);

  const overlayScale = useRef(new Animated.Value(0.88)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0.85)).current;
  const resultOpacity = useRef(new Animated.Value(0)).current;

  if (!currentSession) {
    router.replace("/");
    return null;
  }

  const { players, votes, imposterIndex, word, round } = currentSession;
  const n = players.length;
  const allVoted = Object.keys(votes).length === n;

  const openVotingFor = (idx: number) => {
    if (votes[idx] !== undefined) return; // already voted
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    overlayScale.setValue(0.88);
    overlayOpacity.setValue(0);
    setVotingFor(idx);
    Animated.parallel([
      Animated.spring(overlayScale, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 200 }),
      Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  const handleSelectSuspect = (suspectIdx: number) => {
    if (votingFor === null) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    castVote(votingFor, suspectIdx);
    setVotingFor(null);
  };

  const handleRevealResults = () => {
    if (!allVoted || scoresApplied) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const events = calculateScores();
    applyScores(events);
    setScoreEvents(events);
    setScoresApplied(true);
    setPhase("results");

    resultScale.setValue(0.85);
    resultOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(resultScale, { toValue: 1, useNativeDriver: true, damping: 16, stiffness: 180 }),
      Animated.timing(resultOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();

    // Confetti if imposter caught
    const imposterVotes = Object.values(currentSession.votes).filter((v) => v === imposterIndex).length;
    const majority = Math.floor(n / 2) + 1;
    if (imposterVotes >= majority) {
      setTimeout(() => setConfetti(true), 300);
      setTimeout(() => setConfetti(false), 3500);
    } else {
      // Vibration-style haptic for imposter win
      setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error), 400);
    }
  };

  const handleNextRound = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase("voting");
    setScoreEvents([]);
    setScoresApplied(false);
    setVotingFor(null);
    nextRound();
    router.replace("/(game)/reveal");
  };

  const handleHome = () => router.replace("/");

  // Vote tally
  const voteCounts: Record<number, number> = {};
  for (let i = 0; i < n; i++) {
    const s = votes[i];
    if (s !== undefined) voteCounts[s] = (voteCounts[s] || 0) + 1;
  }
  const imposterVotes = voteCounts[imposterIndex] || 0;
  const majority = Math.floor(n / 2) + 1;
  const imposterCaught = imposterVotes >= majority;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16,
      paddingHorizontal: 20, paddingBottom: 16,
    },
    row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
    title: { fontSize: 22, fontWeight: "700", color: colors.foreground, fontFamily: "Inter_700Bold", flex: 1 },
    roundBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: colors.accent + "22" },
    roundText: { fontSize: 13, color: colors.accent, fontFamily: "Inter_600SemiBold" },
    subtitle: { fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
    sectionLabel: {
      fontSize: 12, fontWeight: "600", color: colors.mutedForeground, textTransform: "uppercase",
      letterSpacing: 1, marginBottom: 10, marginHorizontal: 20, fontFamily: "Inter_600SemiBold",
    },
    playerCard: {
      marginHorizontal: 20, marginBottom: 10, borderRadius: 16,
      padding: 18, flexDirection: "row", alignItems: "center", gap: 14,
    },
    playerName: { fontSize: 16, fontWeight: "600", color: colors.foreground, flex: 1, fontFamily: "Inter_600SemiBold" },
    footer: {
      padding: 20,
      paddingBottom: Platform.OS === "web" ? 34 : insets.bottom > 0 ? insets.bottom + 16 : 24,
    },
    revealBtn: { borderRadius: 16, paddingVertical: 18, alignItems: "center" },
    revealBtnText: { fontSize: 17, fontWeight: "700", fontFamily: "Inter_700Bold" },

    // Overlay
    overlay: {
      ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.92)",
      alignItems: "center", justifyContent: "center", padding: 24, zIndex: 100,
    },
    overlayCard: { width: "100%", borderRadius: 24, padding: 24 },
    overlayTitle: { fontSize: 18, fontWeight: "700", color: colors.foreground, marginBottom: 4, fontFamily: "Inter_700Bold" },
    overlaySub: { fontSize: 13, color: colors.mutedForeground, marginBottom: 20, fontFamily: "Inter_400Regular" },
    suspectCard: {
      flexDirection: "row", alignItems: "center", gap: 12,
      paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14,
      marginBottom: 8, backgroundColor: colors.secondary,
    },
    suspectName: { fontSize: 16, fontWeight: "500", color: colors.foreground, fontFamily: "Inter_500Medium", flex: 1 },
    cancelBtn: { marginTop: 6, paddingVertical: 14, alignItems: "center" },
    cancelBtnText: { fontSize: 14, color: colors.mutedForeground, fontFamily: "Inter_400Regular" },

    // Results
    resultOverlay: {
      ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.96)",
      zIndex: 200,
    },
    resultScroll: { flexGrow: 1, padding: 24, paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 24 },
    resultHeader: { alignItems: "center", marginBottom: 24 },
    resultIcon: {
      width: 80, height: 80, borderRadius: 40,
      alignItems: "center", justifyContent: "center", marginBottom: 16,
    },
    resultTitle: {
      fontSize: 30, fontWeight: "700", color: "#fff", textAlign: "center",
      marginBottom: 8, fontFamily: "Inter_700Bold",
    },
    resultSub: {
      fontSize: 15, color: "rgba(255,255,255,0.55)", textAlign: "center",
      fontFamily: "Inter_400Regular", lineHeight: 22,
    },
    imposterReveal: {
      borderRadius: 16, paddingHorizontal: 20, paddingVertical: 14,
      marginBottom: 20, marginTop: 16, alignItems: "center",
    },
    imposterRevealText: { fontSize: 18, fontWeight: "700", fontFamily: "Inter_700Bold" },
    wordBox: {
      backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 14,
      paddingHorizontal: 20, paddingVertical: 14, marginBottom: 20, alignItems: "center",
    },
    wordBoxLabel: {
      fontSize: 11, color: "rgba(255,255,255,0.35)", letterSpacing: 1.5,
      textTransform: "uppercase", marginBottom: 4, fontFamily: "Inter_500Medium",
    },
    wordBoxText: { fontSize: 22, fontWeight: "700", color: "#fff", fontFamily: "Inter_700Bold" },
    divider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginBottom: 20 },
    sectionHeader: {
      fontSize: 12, color: "rgba(255,255,255,0.4)", textTransform: "uppercase",
      letterSpacing: 1.2, marginBottom: 12, fontFamily: "Inter_600SemiBold",
    },
    voteRow: {
      flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10,
    },
    voteBarWrap: { flex: 1, height: 8, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 4 },
    voteBar: { height: 8, borderRadius: 4 },
    voteCount: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_500Medium", width: 18, textAlign: "right" },
    votePlayerName: { fontSize: 14, color: "#fff", fontFamily: "Inter_500Medium", width: 90 },
    scoreSection: { marginBottom: 20 },
    scoreRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
    scorePlayerName: { fontSize: 15, color: "#fff", fontFamily: "Inter_500Medium" },
    scoreRight: { alignItems: "flex-end" },
    scoreDelta: { fontSize: 16, fontWeight: "700", fontFamily: "Inter_700Bold" },
    scoreReason: { fontSize: 11, color: "rgba(255,255,255,0.35)", fontFamily: "Inter_400Regular" },
    actionRow: { flexDirection: "row", gap: 12 },
    actionBtn: { flex: 1, paddingVertical: 16, borderRadius: 14, alignItems: "center" },
    actionBtnText: { fontSize: 16, fontWeight: "600", fontFamily: "Inter_600SemiBold" },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.row}>
          <Text style={styles.title}>Voting</Text>
          <View style={styles.roundBadge}>
            <Text style={styles.roundText}>Round {round}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          Each player taps their name to secretly vote
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>
          {Object.keys(votes).length}/{n} voted
        </Text>

        {players.map((name, idx) => {
          const hasVoted = votes[idx] !== undefined;
          return (
            <Pressable
              key={idx}
              style={[
                styles.playerCard,
                {
                  backgroundColor: hasVoted ? colors.card : colors.card,
                  borderWidth: 2,
                  borderColor: hasVoted ? colors.primary + "44" : "transparent",
                },
              ]}
              onPress={() => openVotingFor(idx)}
              disabled={hasVoted}
            >
              <View
                style={{
                  width: 44, height: 44, borderRadius: 22,
                  backgroundColor: hasVoted ? colors.primary + "22" : colors.secondary,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <Feather
                  name={hasVoted ? "check-circle" : "user"}
                  size={20}
                  color={hasVoted ? colors.primary : colors.mutedForeground}
                />
              </View>
              <Text style={styles.playerName}>{name}</Text>
              {hasVoted ? (
                <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.primary + "22" }}>
                  <Text style={{ fontSize: 12, color: colors.primary, fontFamily: "Inter_600SemiBold" }}>Voted</Text>
                </View>
              ) : (
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              )}
            </Pressable>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.revealBtn, { backgroundColor: allVoted ? colors.accent : colors.secondary }]}
          onPress={handleRevealResults}
          disabled={!allVoted || scoresApplied}
        >
          <Text style={[styles.revealBtnText, { color: allVoted ? colors.accentForeground : colors.mutedForeground }]}>
            {allVoted ? "Reveal the Imposter!" : `Waiting for ${n - Object.keys(votes).length} more vote${n - Object.keys(votes).length !== 1 ? "s" : ""}...`}
          </Text>
        </Pressable>
      </View>

      {/* Per-player voting overlay */}
      {votingFor !== null && (
        <View style={styles.overlay}>
          <Animated.View style={[styles.overlayCard, { backgroundColor: colors.card, transform: [{ scale: overlayScale }], opacity: overlayOpacity }]}>
            <Text style={styles.overlayTitle}>{players[votingFor]}, who do you suspect?</Text>
            <Text style={styles.overlaySub}>Your vote is private</Text>
            {players.map((name, idx) => {
              if (idx === votingFor) return null;
              return (
                <Pressable key={idx} style={styles.suspectCard} onPress={() => handleSelectSuspect(idx)}>
                  <Feather name="user" size={18} color={colors.mutedForeground} />
                  <Text style={styles.suspectName}>{name}</Text>
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                </Pressable>
              );
            })}
            <Pressable style={styles.cancelBtn} onPress={() => setVotingFor(null)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </Animated.View>
        </View>
      )}

      {/* Results overlay */}
      {phase === "results" && (
        <Animated.View style={[styles.resultOverlay, { opacity: resultOpacity, transform: [{ scale: resultScale }] }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.resultScroll}
          >
            <View style={styles.resultHeader}>
              <View style={[styles.resultIcon, { backgroundColor: imposterCaught ? colors.primary + "30" : colors.imposter + "30" }]}>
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
                  ? "The crew wins this round."
                  : `${players[imposterIndex]} fooled everyone.`}
              </Text>

              <View style={[styles.imposterReveal, { backgroundColor: imposterCaught ? colors.primary + "20" : colors.imposter + "20" }]}>
                <Text style={[styles.imposterRevealText, { color: imposterCaught ? colors.primary : colors.imposter }]}>
                  {players[imposterIndex]} was the Imposter
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
                <View style={[styles.wordBox, { flex: 1 }]}>
                  <Text style={styles.wordBoxLabel}>Crew word</Text>
                  <Text style={styles.wordBoxText}>{word}</Text>
                </View>
                <View style={[styles.wordBox, { flex: 1 }]}>
                  <Text style={styles.wordBoxLabel}>Decoy word</Text>
                  <Text style={[styles.wordBoxText, { color: colors.imposter }]}>{currentSession.imposterWord}</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionHeader}>Vote Distribution</Text>
            {players.map((name, idx) => {
              const count = voteCounts[idx] || 0;
              const pct = n > 0 ? count / n : 0;
              const isImposter = idx === imposterIndex;
              return (
                <View key={idx} style={styles.voteRow}>
                  <Text style={[styles.votePlayerName, isImposter && { color: colors.imposter }]} numberOfLines={1}>
                    {name}{isImposter ? " *" : ""}
                  </Text>
                  <View style={styles.voteBarWrap}>
                    <View
                      style={[
                        styles.voteBar,
                        {
                          width: `${Math.round(pct * 100)}%`,
                          backgroundColor: isImposter ? colors.imposter : colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.voteCount}>{count}</Text>
                </View>
              );
            })}

            {scoreEvents.length > 0 && (
              <>
                <View style={[styles.divider, { marginTop: 8 }]} />
                <Text style={styles.sectionHeader}>Points Earned</Text>
                <View style={styles.scoreSection}>
                  {scoreEvents.map((e, i) => (
                    <View key={i} style={styles.scoreRow}>
                      <Text style={styles.scorePlayerName}>{e.playerName}</Text>
                      <View style={styles.scoreRight}>
                        <Text style={[styles.scoreDelta, { color: e.delta > 0 ? colors.primary : colors.mutedForeground }]}>
                          +{e.delta} pts
                        </Text>
                        <Text style={styles.scoreReason}>{e.reason}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}

            <View style={styles.divider} />

            <View style={styles.actionRow}>
              <Pressable style={[styles.actionBtn, { backgroundColor: colors.secondary }]} onPress={handleHome}>
                <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Home</Text>
              </Pressable>
              <Pressable style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={handleNextRound}>
                <Text style={[styles.actionBtnText, { color: colors.primaryForeground }]}>Next Round</Text>
              </Pressable>
            </View>

            <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom > 0 ? insets.bottom + 8 : 16 }} />
          </ScrollView>
        </Animated.View>
      )}

      <Confetti active={confetti} />
    </View>
  );
}
