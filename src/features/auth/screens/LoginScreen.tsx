import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import AppButton from '../../../components/AppButton';
import FormField from '../../../components/FormField';
import { AuthStackParamList } from '../../../navigation/types';
import { spacing, typography } from '../../../theme';
import { clearAuthError, login } from '../authSlice';
import { LoginForm, loginSchema } from '../schemas';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

function LoginScreen({ navigation, route }: Props) {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const serverError = useAppSelector(state => state.auth.error);
  const [submitting, setSubmitting] = useState(false);

  // react-hook-form keeps the field values; the Zod schema validates them.
  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const onSubmit = async (values: LoginForm) => {
    setSubmitting(true);
    // On success the auth state becomes 'signedIn' and the navigator
    // switches to the Home tabs by itself.
    await dispatch(login(values));
    setSubmitting(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Welcome to Scoreline</Text>
      <Text style={styles.subtitle}>Log in to discover sports teams</Text>

      {route.params?.registered ? (
        <Text style={styles.notice}>
          Account created (simulated). DummyJSON does not store new users, so log in with a
          demo account.
        </Text>
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field }) => (
          <FormField
            label="Username"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.username?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <FormField
            label="Password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            secureTextEntry
            error={errors.password?.message}
          />
        )}
      />

      {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

      <AppButton title="Log in" onPress={handleSubmit(onSubmit)} loading={submitting} />
      <Text style={styles.hint}>Demo account: emilys / emilyspass</Text>
      <AppButton
        title="Create an account"
        variant="secondary"
        onPress={() => navigation.navigate('Register')}
      />
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    content: { padding: spacing.xl, paddingTop: spacing.xxl, backgroundColor: colors.background, flexGrow: 1 },
    title: { ...typography.title, color: colors.textPrimary },
    subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xl },
    notice: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.lg },
    serverError: { ...typography.body, color: colors.danger, marginBottom: spacing.md },
    hint: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginVertical: spacing.lg },
  });

export default LoginScreen;
