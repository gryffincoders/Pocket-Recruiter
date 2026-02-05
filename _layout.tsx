import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // ✅ Import Ionicons directly

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
          },
          default: {},
        }),
      }}>
      
      {/* 1. Home Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          // ✅ Use 'home' from Ionicons
          tabBarIcon: ({ color }) => <Ionicons size={28} name="home" color={color} />,
        }}
      />

      {/* 2. Interview Tab */}
      <Tabs.Screen
        name="interview"
        options={{
          title: 'Interview',
          // ✅ Use 'mic' from Ionicons
          tabBarIcon: ({ color }) => <Ionicons size={28} name="mic" color={color} />,
        }}
      />

      {/* 3. Roast Tab */}
      <Tabs.Screen
        name="roast"
        options={{
          title: 'Roast',
          // ✅ Use 'flame' from Ionicons
          tabBarIcon: ({ color }) => <Ionicons size={28} name="flame" color={color} />,
        }}
      />

      {/* 4. Coach Tab */}
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          // ✅ Use 'school' (graduation cap equivalent) from Ionicons
          tabBarIcon: ({ color }) => <Ionicons size={28} name="school" color={color} />,
        }}
      />

    </Tabs>
  );
}