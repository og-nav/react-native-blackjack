import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import PlayScreen from './src/screens/PlayScreen';
import TrainerScreen from './src/screens/TrainerScreen';
import CountingScreen from './src/screens/CountingScreen';
import ChartScreen from './src/screens/ChartScreen';
import { colors } from './src/theme';

export type TabParamList = {
	Play: undefined;
	Trainer: undefined;
	Counting: undefined;
	Chart: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
	Play: 'diamond',
	Trainer: 'school',
	Counting: 'calculator',
	Chart: 'grid',
};

const navigationTheme = {
	...DarkTheme,
	colors: {
		...DarkTheme.colors,
		primary: colors.gold,
		background: colors.background,
		card: colors.surface,
		text: colors.text,
		border: colors.feltBorder,
	},
};

export default function App() {
	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<SafeAreaProvider>
				<NavigationContainer theme={navigationTheme}>
					<StatusBar style='light' />
					<Tab.Navigator
						screenOptions={({ route }) => ({
							headerShown: false,
							tabBarActiveTintColor: colors.gold,
							tabBarInactiveTintColor: colors.textFaint,
							tabBarStyle: {
								backgroundColor: colors.surface,
								borderTopColor: colors.feltBorder,
							},
							tabBarIcon: ({ color, size }) => (
								<Ionicons
									name={TAB_ICONS[route.name]}
									size={size}
									color={color}
								/>
							),
						})}
					>
						<Tab.Screen name='Play' component={PlayScreen} />
						<Tab.Screen name='Trainer' component={TrainerScreen} />
						<Tab.Screen
							name='Counting'
							component={CountingScreen}
						/>
						<Tab.Screen name='Chart' component={ChartScreen} />
					</Tab.Navigator>
				</NavigationContainer>
			</SafeAreaProvider>
		</GestureHandlerRootView>
	);
}
