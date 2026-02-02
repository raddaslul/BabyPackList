/**
 * BabyPackList - 짐 패킹 리스트 앱
 *
 * @format
 */

import { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initDatabase } from './src/shared/services/dbClient';
import { PackListScreen } from './src/features/pack-list/screens/PackListScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <PackListScreen />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
