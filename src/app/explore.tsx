import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExternalLink } from '@/components/external-link';
import { Collapsible } from '@/components/ui/collapsible';
import { WebBadge } from '@/components/web-badge';

// Colores y medidas locales para evitar dependencias externas
const COLORES = {
  fondo: '#FFFFFF',
  elementoFondo: '#F2F2F7',
  texto: '#11181C',
  textoSuave: '#687076',
  enlace: '#2E7D32',
  codigoFondo: '#EAECEF',
};

export default function TabTwoScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + 60 + 12,
  };

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: 24,
      paddingBottom: 16,
    },
  });

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: COLORES.fondo }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
    >
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.subtitle}>Explore</Text>
          <Text style={[styles.centerText, { color: COLORES.textoSuave }]}>
            This starter app includes example{'\n'}code to help you get started.
          </Text>

          <ExternalLink href="https://docs.expo.dev" asChild>
            <Pressable style={({ pressed }) => pressed && styles.pressed}>
              <View style={[styles.linkButton, { backgroundColor: COLORES.elementoFondo }]}>
                <Text style={styles.link}>Expo documentation</Text>
                <SymbolView
                  tintColor={COLORES.texto}
                  name={{ ios: 'arrow.up.right.square', android: 'link', web: 'link' }}
                  size={12}
                />
              </View>
            </Pressable>
          </ExternalLink>
        </View>

        <View style={styles.sectionsWrapper}>
          <Collapsible title="File-based routing">
            <Text style={styles.small}>
              This app has two screens: <Text style={styles.code}>src/app/index.tsx</Text> and{' '}
              <Text style={styles.code}>src/app/explore.tsx</Text>
            </Text>
            <Text style={styles.small}>
              The layout file in <Text style={styles.code}>src/app/_layout.tsx</Text> sets up
              the tab navigator.
            </Text>
            <ExternalLink href="https://docs.expo.dev/router/introduction">
              <Text style={styles.linkPrimary}>Learn more</Text>
            </ExternalLink>
          </Collapsible>

          <Collapsible title="Android, iOS, and web support">
            <View style={[styles.collapsibleContent, { backgroundColor: COLORES.elementoFondo }]}>
              <Text style={styles.small}>
                You can open this project on Android, iOS, and the web. To open the web version,
                press <Text style={styles.smallBold}>w</Text> in the terminal running this
                project.
              </Text>
              <Image
                source={require('@/assets/images/tutorial-web.png')}
                style={styles.imageTutorial}
              />
            </View>
          </Collapsible>

          <Collapsible title="Images">
            <Text style={styles.small}>
              For static images, you can use the <Text style={styles.code}>@2x</Text> and{' '}
              <Text style={styles.code}>@3x</Text> suffixes to provide files for different
              screen densities.
            </Text>
            <Image source={require('@/assets/images/react-logo.png')} style={styles.imageReact} />
            <ExternalLink href="https://reactnative.dev/docs/images">
              <Text style={styles.linkPrimary}>Learn more</Text>
            </ExternalLink>
          </Collapsible>

          <Collapsible title="Light and dark mode components">
            <Text style={styles.small}>
              This template has light and dark mode support. The{' '}
              <Text style={styles.code}>useColorScheme()</Text> hook lets you inspect what the
              user&apos;s current color scheme is, and so you can adjust UI colors accordingly.
            </Text>
            <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
              <Text style={styles.linkPrimary}>Learn more</Text>
            </ExternalLink>
          </Collapsible>

          <Collapsible title="Animations">
            <Text style={styles.small}>
              This template includes an example of an animated component. The{' '}
              <Text style={styles.code}>src/components/ui/collapsible.tsx</Text> component uses
              the powerful <Text style={styles.code}>react-native-reanimated</Text> library to
              animate opening this hint.
            </Text>
          </Collapsible>
        </View>
        {Platform.OS === 'web' && <WebBadge />}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  container: {
    maxWidth: 800,
    flexGrow: 1,
  },
  titleContainer: {
    gap: 12,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORES.texto,
  },
  centerText: {
    textAlign: 'center',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.7,
  },
  linkButton: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    gap: 4,
    alignItems: 'center',
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.texto,
  },
  linkPrimary: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.enlace,
    marginTop: 4,
  },
  sectionsWrapper: {
    gap: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  collapsibleContent: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORES.texto,
  },
  smallBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORES.texto,
  },
  code: {
    fontFamily: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
    backgroundColor: COLORES.codigoFondo,
    fontSize: 13,
    paddingHorizontal: 4,
  },
  imageTutorial: {
    width: '100%',
    aspectRatio: 296 / 171,
    borderRadius: 12,
    marginTop: 8,
  },
  imageReact: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginVertical: 8,
  },
});