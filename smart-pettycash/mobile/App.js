import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { DemoProvider } from './src/data/demoStore';
import { COLORS } from './src/theme/colors';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import DevicesScreen from './src/screens/DevicesScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Dashboard: ['home', 'home-outline'],
  Transaksi: ['receipt', 'receipt-outline'],
  Statistik: ['bar-chart', 'bar-chart-outline'],
  Perangkat: ['hardware-chip', 'hardware-chip-outline'],
  Atur: ['settings', 'settings-outline'],
};

export default function App() {
  return (
    <SafeAreaProvider>
      <DemoProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarActiveTintColor: COLORS.sky400,
              tabBarInactiveTintColor: '#94A3B8',
              tabBarStyle: {
                backgroundColor: COLORS.navy950,
                borderTopColor: 'rgba(255,255,255,0.1)',
                height: 62,
                paddingBottom: 8,
                paddingTop: 6,
              },
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '600',
              },
              tabBarIcon: ({ focused, color, size }) => {
                const pair = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
                return <Ionicons name={focused ? pair[0] : pair[1]} size={size} color={color} />;
              },
            })}
          >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Transaksi" component={TransactionsScreen} />
            <Tab.Screen name="Statistik" component={StatisticsScreen} />
            <Tab.Screen name="Perangkat" component={DevicesScreen} />
            <Tab.Screen name="Atur" component={SettingsScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </DemoProvider>
    </SafeAreaProvider>
  );
}
