import { Stack } from "expo-router";
import React from "react";

export default function GameLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="setup" />
      <Stack.Screen name="reveal" />
      <Stack.Screen name="vote" />
    </Stack>
  );
}
