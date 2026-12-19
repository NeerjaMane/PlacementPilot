import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './app/AuthContext.jsx';

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function signOut() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      // Keep the current session view if the server could not clear its cookie.
    }
  }

  return (
    <header className="topbar">
      <NavLink className="brand" to="/">PlacementPilot</NavLink>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/">Profile</NavLink>
        <NavLink to="/opportunities">Opportunities</NavLink>
        <NavLink to="/applications">Applications</NavLink>
        <NavLink to="/interview-prep">Interview prep</NavLink>
      </nav>
      <div className="account-actions"><span>{user?.name}</span><button className="text-button" type="button" onClick={signOut}>Sign out</button></div>
    </header>
  );
}
