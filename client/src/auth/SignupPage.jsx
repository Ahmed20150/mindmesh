import { Link, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';
import AuthForm from './AuthForm.jsx';

export default function SignupPage() {
  const { signUp } = useSession();
  const navigate = useNavigate();

  async function handleSignup(email, password) {
    await signUp(email, password);
    navigate('/notes');
  }

  return (
    <div className="auth-page">
      <h1 className="wordmark">Mindmesh</h1>
      <h2>Create your account</h2>
      <AuthForm buttonText="Sign up" buttonTestId="signup-button" onSubmit={handleSignup} />
      <p className="muted">
        Already have an account? <Link to="/login" data-testid="go-to-login">Log in</Link>
      </p>
    </div>
  );
}
