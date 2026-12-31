interface AlertsProps {
  success?: string;
  error?: string;
  registered?: string;
  logout?: string;
}

export function Alerts({ success, error, registered, logout }: AlertsProps) {
  const successMessage =
    success ||
    (registered ? "Akun berhasil dibuat. Silakan masuk." : "") ||
    (logout ? "Kamu berhasil keluar." : "");

  if (!successMessage && !error) return null;

  return (
    <div className="alerts">
      {successMessage ? (
        <div className={`alert ${logout ? "alert-logout" : "alert-success"}`} role="status">
          {successMessage}
        </div>
      ) : null}
      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}
