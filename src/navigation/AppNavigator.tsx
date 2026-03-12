import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme, Text } from 'react-native';
import { TodayScreen } from '../screens/TodayScreen';
import { HabitsScreen } from '../screens/HabitsScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { AddHabitScreen } from '../screens/AddHabitScreen';
import { Habit } from '../types';
import { COLORS } from '../theme/colors';

export type TabParamList = {
  Today: undefined;
  Habits: undefined;
  Stats: undefined;
};

export type StackParamList = {
  Main: undefined;
  AddHabit: { habit?: Habit };
};

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<StackParamList>();

const TAB_ICONS: Record<string, string> = {
  Today:  '🌅',
  Habits: '✅',
  Stats:  '📊',
};

function MainTabs() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.5 }}>
            {TAB_ICONS[route.name]}
          </Text>
        ),
        tabBarLabel: route.name,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: dark ? '#8E8EA0' : '#636375',
        tabBarStyle: {
          backgroundColor: dark ? '#171727' : '#FFFFFF',
          borderTopColor: dark ? '#2A2A42' : '#E0E0F0',
          height: 88,
          paddingBottom: 28,
        },
      })}
    >
      <Tab.Screen name="Today"  component={TodayScreen} />
      <Tab.Screen name="Habits" component={HabitsScreen} />
      <Tab.Screen name="Stats"  component={StatsScreen} />
    </Tab.Navigator>
  );
}

const DarkAppTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: '#0F0F1A' },
};

export function AppNavigator() {
  const scheme = useColorScheme();
  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkAppTheme : DefaultTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="AddHabit" component={AddHabitScreen} options={{ animation: 'slide_from_bottom' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
