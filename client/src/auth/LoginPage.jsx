import { Link, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';
import AuthForm from './AuthForm.jsx';

export default function LoginPage() {
  const { signIn } = useSession();
  const navigate = useNavigate();

  async function handleLogin(email, password) {
    await signIn(email, password);
    navigate('/notes');
  }

  return (
    <div className="auth-page">
      <h1 className="wordmark">Mindmesh</h1>
      <h2>Welcome back</h2>
      <AuthForm buttonText="Log in" buttonTestId="login-button" onSubmit={handleLogin} />
      <p className="muted">
        No account yet? <Link to="/signup" data-testid="go-to-signup">Sign up</Link>
      </p>
    </div>
  );
}
