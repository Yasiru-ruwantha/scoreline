import { loginSchema, registerSchema } from '../src/features/auth/schemas';

// Unit tests for the form validation rules (pure functions, no UI needed).

describe('loginSchema', () => {
  it('accepts a username and password', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true);
  });

  it('rejects empty fields with clear messages', () => {
    const result = loginSchema.safeParse({ username: '   ', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map(i => i.message);
      expect(messages).toContain('Username is required');
      expect(messages).toContain('Password is required');
    }
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Ann',
    lastName: 'Lee',
    username: 'ann_lee1',
    password: 'secret1',
    confirmPassword: 'secret1',
  };

  it('accepts valid input', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a short password', () => {
    const result = registerSchema.safeParse({ ...valid, password: '123', confirmPassword: '123' });
    expect(result.success).toBe(false);
  });

  it('rejects usernames with invalid characters', () => {
    expect(registerSchema.safeParse({ ...valid, username: 'ann lee!' }).success).toBe(false);
  });

  it('reports mismatched passwords on the confirmPassword field', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'different' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find(i => i.message === 'Passwords do not match');
      expect(issue?.path).toEqual(['confirmPassword']);
    }
  });
});
