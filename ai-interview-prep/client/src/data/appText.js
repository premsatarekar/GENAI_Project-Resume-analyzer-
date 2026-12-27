export const APP_TEXT = {
  appName: 'AI Interview Prep',
  tagline: 'Prepare smarter. Learn faster. Crack interviews.',
  common: {
    loading: 'Loading...',
    networkError: 'Server is not reachable. Please try again.',
    backToLogin: 'Back to login',
    orDivider: 'or',
    googleButton: 'Continue with Google',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  nav: {
    dashboard: 'Dashboard',
    settings: 'Settings',
    mainLabel: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  fields: {
    name: { label: 'Full name', placeholder: 'Your full name' },
    email: { label: 'Email', placeholder: 'you@example.com' },
    password: { label: 'Password', placeholder: 'Enter your password' },
    currentPassword: {
      label: 'Current password',
      placeholder: 'Enter your current password',
    },
    newPassword: {
      label: 'New password',
      placeholder: 'Create a strong password',
    },
    confirmPassword: {
      label: 'Confirm password',
      placeholder: 'Re-enter your password',
    },
  },
  verification: {
    resend: 'Resend verification email',
    resending: 'Sending...',
    resendSuccess:
      'If your email is registered and not verified, a verification link has been sent.',
    resendError: 'Could not send the email. Please try again.',
  },
  health: {
    title: 'Server connection',
    checking: 'Checking server...',
    connected: 'Connected',
    failed: 'Could not reach the server',
    networkError: 'Server is not reachable. Is the backend running?',
    retry: 'Check again',
    toastSuccess: 'Server is connected',
    toastError: 'Server connection failed',
  },
  login: {
    title: 'Welcome back',
    subtitle: 'Login to continue your interview preparation.',
    submit: 'Login',
    submitting: 'Logging in...',
    forgotLink: 'Forgot password?',
    noAccount: "Don't have an account?",
    registerLink: 'Register',
    success: 'Logged in successfully',
    failed: 'Login failed. Please try again.',
    googleFailed: 'Google login failed. Please try again.',
    verifyNeeded: 'Your email is not verified yet.',
  },
  register: {
    title: 'Create your account',
    subtitle: 'Start preparing for your interviews today.',
    submit: 'Create account',
    submitting: 'Creating account...',
    haveAccount: 'Already have an account?',
    loginLink: 'Login',
    success: 'Account created successfully',
    failed: 'Registration failed. Please try again.',
    successTitle: 'Check your email',
    successBody: 'We sent a verification link to',
    successHint:
      'Click the link in the email to activate your account. The link is valid for 24 hours.',
  },
  forgot: {
    title: 'Forgot your password?',
    subtitle: 'Enter your email and we will send you a reset link.',
    submit: 'Send reset link',
    submitting: 'Sending...',
    failed: 'Could not send the reset link. Please try again.',
    successTitle: 'Check your email',
    successBody:
      'If this email is registered, a password reset link has been sent. The link is valid for 15 minutes.',
  },
  reset: {
    title: 'Set a new password',
    subtitle: 'Choose a strong password for your account.',
    submit: 'Reset password',
    submitting: 'Resetting...',
    success: 'Password reset successfully. Please login.',
    failed: 'Could not reset the password. Please try again.',
    invalidTitle: 'Invalid reset link',
    invalidBody:
      'This link is incomplete. Please request a new password reset link.',
    requestNew: 'Request a new link',
  },
  verify: {
    title: 'Verify your email',
    subtitle: 'Click the button below to confirm your email address.',
    submit: 'Verify my email',
    submitting: 'Verifying...',
    successTitle: 'Email verified',
    successBody: 'Your email is verified. You can now login.',
    loginLink: 'Go to login',
    failed: 'Verification failed. Please try again.',
    errorHint:
      'The link may be expired or already used. Login to request a new verification email.',
    invalidTitle: 'Invalid verification link',
    invalidBody:
      'This link is incomplete. Please use the link from your email.',
  },
  dashboard: {
    welcome: 'Welcome',
    subtitle: 'Here is where your interview preparation will live.',
    logout: 'Logout',
    loggingOut: 'Logging out...',
    logoutSuccess: 'Logged out successfully',
    logoutError: 'Logout failed, please try again',
    emptyTitle: 'No question sets yet',
    emptyBody:
      'Creating question sets and generating answers will be available in the next update.',
  },
  onboarding: {
    title: 'Getting started',
    subtitle: 'A quick tour of how AI Interview Prep works.',
    step: 'Step',
    of: 'of',
    back: 'Back',
    next: 'Next',
    finish: 'Finish',
    skip: 'Skip guide',
    steps: [
      {
        title: 'Create a question set',
        description:
          'Pick a technology like Node.js or React and add up to 10 interview questions you want to prepare.',
      },
      {
        title: 'Choose your answer format',
        description:
          'Use the default structure or define your own sections, so every answer is written the way you like to learn.',
      },
      {
        title: 'Generate answers with AI',
        description:
          'AI answers each question in your format, with definitions, simple explanations, code examples and key interview points.',
      },
      {
        title: 'Save and revise',
        description:
          'Your answers are saved to your account. Revisit them, edit them, or regenerate any single answer anytime.',
      },
    ],
  },
  settings: {
    title: 'Settings',
    changePassword: {
      title: 'Change password',
      subtitle:
        'You will be logged out of all devices after changing your password.',
      submit: 'Change password',
      submitting: 'Changing password...',
      success: 'Password changed. Please login again.',
      failed: 'Could not change the password. Please try again.',
      googleTitle: 'Password not available',
      googleBody:
        'Your account uses Google login, so there is no password to change.',
    },
  },
};
