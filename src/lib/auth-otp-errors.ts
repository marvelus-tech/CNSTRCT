/** True when Supabase sent the user back with an expired magic link (query or hash). Client-safe. */
export function isOtpExpiredAuthError(search: string, hash: string): boolean {
  const read = (raw: string) => {
    if (!raw) return false;
    const params = new URLSearchParams(raw.replace(/^#/, ""));
    const code = params.get("error_code")?.toLowerCase();
    const err = params.get("error")?.toLowerCase();
    return code === "otp_expired" || err === "otp_expired";
  };
  return read(search) || read(hash);
}