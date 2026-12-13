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
import { clearAuthError, register } from '../authSlice';
import { RegisterForm, registerSchema } from '../schemas';
import type { Colors } from '../../../theme';
import { useThemedStyles } from '../../../theme/useTheme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

function RegisterScreen({ navigation }: Props) {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const serverError = useAppSelector(state => state.auth.error);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', username: '', password: '', confirmPassword: '' },
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const onSubmit = async (values: RegisterForm) => {
    setSubmitting(true);
    // confirmPassword is only for the form; the server does not need it.
    const { firstName, lastName, username, password } = values;
    const result = await dispatch(register({ firstName, lastName, username, password }));
    setSubmitting(false);
    // Registration is simulated (POST /users/add): on success, go to login.
    if (register.fulfilled.match(result)) {
      navigation.navigate('Login', { registered: true });
    }
  };

  const field = (
    name: keyof RegisterForm,
    label: string,
    extra: { secureTextEntry?: boolean } = {},
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: f }) => (
        <FormField
          label={label}
          value={f.value}
          onChangeText={f.onChange}
          onBlur={f.onBlur}
          error={errors[name]?.message}
          {...extra}
        />
      )}
    />
  );

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Create an account</Text>
      <Text style={styles.subtitle}>Registration is simulated with DummyJSON</Text>

      {field('firstName', 'First name')}
      {field('lastName', 'Last name')}
      {field('username', 'Username')}
      {field('password', 'Password', { secureTextEntry: true })}
      {field('confirmPassword', 'Confirm password', { secureTextEntry: true })}

      {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

      <AppButton title="Register" onPress={handleSubmit(onSubmit)} loading={submitting} />
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    content: { padding: spacing.xl, backgroundColor: colors.background, flexGrow: 1 },
    title: { ...typography.title, color: colors.textPrimary },
    subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xl },
    serverError: { ...typography.body, color: colors.danger, marginBottom: spacing.md },
  });

export default RegisterScreen;
