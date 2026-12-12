import * as Keychain from 'react-native-keychain';

// The auth token goes in the iOS Keychain / Android Keystore (via
// react-native-keychain), NOT in AsyncStorage, as the brief requires.
const SERVICE = 'scoreline.auth';

export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword('token', token, { service: SERVICE });
}

export async function loadToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  return credentials ? credentials.password : null;
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
