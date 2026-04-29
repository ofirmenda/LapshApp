import React from 'react';
import { ActivityIndicator, I18nManager, StatusBar, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, AmaticSC_400Regular, AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { VarelaRound_400Regular } from '@expo-google-fonts/varela-round';
import { MembersScreen } from './src/screens/MembersScreen';
import { PlacesScreen } from './src/screens/PlacesScreen';
import { MemoriesScreen } from './src/screens/MemoriesScreen';
import { PredictionsScreen } from './src/screens/PredictionsScreen';
import { BottomTabBar } from './src/components/BottomTabBar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AuthGate } from './src/screens/auth/AuthGate';
import { ClaimProfileScreen } from './src/screens/auth/ClaimProfileScreen';
import { colors } from './src/theme';

if (!I18nManager.isRTL) {
  try {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  } catch {
    // forceRTL throws on web; it's a no-op there.
  }
}

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tab.Screen name="Members" component={MembersScreen} />
      <Tab.Screen name="Places" component={PlacesScreen} />
      <Tab.Screen name="Memories" component={MemoriesScreen} />
      <Tab.Screen name="Predictions" component={PredictionsScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { status } = useAuth();
  if (status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (status === 'signedOut') return <AuthGate />;
  if (status === 'needsLink') return <ClaimProfileScreen />;
  return (
    <NavigationContainer theme={navTheme}>
      <MainTabs />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    AmaticSC_400Regular,
    AmaticSC_700Bold,
    VarelaRound_400Regular,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <AuthProvider>
        <Root />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
