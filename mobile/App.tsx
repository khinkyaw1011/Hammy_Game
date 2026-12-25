import Storage from 'expo-sqlite/kv-store'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { AppState, StyleSheet, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import Game from './Game'

const STARS_KEY = 'hammy-roll-stars'
/** Shows the app anyway if the game takes longer than this to report in. */
const LONGEST_SPLASH = 10_000

void SplashScreen.preventAutoHideAsync()

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <GameScreen />
    </SafeAreaProvider>
  )
}

function GameScreen() {
  const insets = useSafeAreaInsets()
  const [savedStars] = useState(loadStars)
  const isActive = useIsActive()

  useEffect(() => {
    const timer = setTimeout(() => SplashScreen.hide(), LONGEST_SPLASH)
    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.screen}>
      <Game
        savedStars={savedStars}
        isActive={isActive}
        insets={insets}
        onStars={async (stars) => Storage.setItemSync(STARS_KEY, JSON.stringify(stars))}
        onReady={async () => SplashScreen.hide()}
        dom={{
          style: styles.screen,
          scrollEnabled: false,
          bounces: false,
          overScrollMode: 'never',
          contentInsetAdjustmentBehavior: 'never',
        }}
      />
    </View>
  )
}

function loadStars(): number[] {
  try {
    return JSON.parse(Storage.getItemSync(STARS_KEY) ?? '[]')
  } catch {
    return []
  }
}

function useIsActive() {
  const [isActive, setIsActive] = useState(true)
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setIsActive(state === 'active'))
    return () => listener.remove()
  }, [])
  return isActive
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#4f7a35' },
})
