import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, UIManager } from 'react-native';

SplashScreen.preventAutoHideAsync().catch(() => {});

function getLottieView(): any {
  if (Platform.OS === 'web') return null;
  try {
    const hasNativeView =
      typeof UIManager.getViewManagerConfig === 'function' &&
      Boolean(UIManager.getViewManagerConfig('LottieAnimationView'));
    if (!hasNativeView) return null;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('lottie-react-native');
    return mod?.default ?? mod ?? null;
  } catch {
    return null;
  }
}

export default function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const [opacity] = useState(() => new Animated.Value(1));
  const [LottieView] = useState(() => getLottieView());
  const anim = useRef<any>(null);
  const finished = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    Animated.timing(opacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => onDoneRef.current());
  }, [opacity]);

  useEffect(() => {
    if (!LottieView) {
      SplashScreen.hideAsync().catch(() => {});
      onDoneRef.current();
      return;
    }
    // Safety net: never leave the user stuck on the splash.
    const t = setTimeout(finish, 6000);
    return () => clearTimeout(t);
  }, [LottieView, finish]);

  if (!LottieView) return null;

  return (
    <Animated.View
      style={[styles.container, { opacity }]}
      onLayout={() => {
        SplashScreen.hideAsync().catch(() => {});
        anim.current?.play?.();
      }}
    >
      <LottieView
        ref={anim}
        source={require('../../assets/aurasutra_splash.json')}
        autoPlay
        loop={false}
        resizeMode="contain"
        renderMode="AUTOMATIC"
        onAnimationFinish={finish}
        onAnimationFailure={finish}
        style={styles.animation}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ECFDF5',
    zIndex: 10,
  },
  animation: { width: '100%', height: '100%' },
});
