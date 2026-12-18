import useAuth from "../hooks/useAuth";

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <h1>My profile</h1>
      <div className="auth-card profile-card">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Phone:</strong> {user.phone || "Not added"}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <button className="btn btn-outline" onClick={logout}>Logout</button>
      </div>
    </div>
  );
}