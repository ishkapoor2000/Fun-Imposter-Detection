import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width, height } = Dimensions.get("window");

const COLORS = [
  "#4ADE80", "#FACC15", "#818CF8", "#FB923C",
  "#F472B6", "#34D399", "#60A5FA", "#A78BFA",
];

type Particle = {
  x: Animated.Value;
  y: Animated.Value;
  rotate: Animated.Value;
  opacity: Animated.Value;
  color: string;
  size: number;
  shape: "square" | "circle";
};

const NUM_PARTICLES = 60;

function createParticle(): Particle {
  return {
    x: new Animated.Value(Math.random() * width),
    y: new Animated.Value(-20),
    rotate: new Animated.Value(0),
    opacity: new Animated.Value(1),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? "square" : "circle",
  };
}

export default function Confetti({ active }: { active: boolean }) {
  const particles = useRef<Particle[]>(
    Array.from({ length: NUM_PARTICLES }, createParticle)
  );
  const animationsRef = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    if (!active) return;

    // Reset all particles
    particles.current.forEach((p, i) => {
      p.x.setValue(Math.random() * width);
      p.y.setValue(-20 - Math.random() * 200);
      p.rotate.setValue(0);
      p.opacity.setValue(1);
    });

    const animations = particles.current.map((p, i) => {
      const delay = Math.random() * 600;
      const duration = 1800 + Math.random() * 1200;
      const drift = (Math.random() - 0.5) * 120;

      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(p.y, {
            toValue: height + 40,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(p.x, {
            toValue: (p.x as any)._value + drift,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(p.rotate, {
            toValue: (Math.random() - 0.5) * 720,
            duration,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(duration * 0.7),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: duration * 0.3,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]);
    });

    animationsRef.current = animations;
    Animated.stagger(10, animations).start();

    return () => {
      animationsRef.current.forEach((a) => a.stop());
    };
  }, [active]);

  if (!active) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.current.map((p, i) => {
        const rotate = p.rotate.interpolate({
          inputRange: [-720, 720],
          outputRange: ["-720deg", "720deg"],
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === "circle" ? p.size / 2 : 2,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                { rotate },
              ],
              opacity: p.opacity,
            }}
          />
        );
      })}
    </View>
  );
}
