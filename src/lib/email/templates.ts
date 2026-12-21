export type WelcomeEmailInput = {
  siteUrl: string;
};

export type MagicLinkEmailInput = {
  signInUrl: string;
};

export function magicLinkEmailContent(input: MagicLinkEmailInput) {
  const subject = "Your BizOS sign-in link";
  const text = [
    "Use this link to sign in to BizOS.",
    "",
    input.signInUrl,
    "",
    "This link expires soon. If you did not request it, you can ignore this message.",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111;background:#fff;margin:0;padding:24px;">
  <div style="max-width:480px;">
    <p style="margin:0 0 16px;font-size:16px;">Sign in to <strong>BizOS</strong></p>
    <p style="margin:0 0 24px;font-size:15px;color:#333;">Tap the button below to finish signing in. This link expires soon.</p>
    <p style="margin:0 0 24px;"><a href="${input.signInUrl}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 20px;border-radius:8px;">Sign in to BizOS</a></p>
    <p style="margin:0;font-size:13px;color:#666;">If you did not request this email, you can ignore it.</p>
  </div>
</body>
</html>`;
  return { subject, text, html };
}

export type DeskReadyEmailInput = {
  businessName: string;
  workspaceUrl: string;
  commandCenterUrl: string;
  templateId?: string;
};

export function deskReadyEmailContent(input: DeskReadyEmailInput) {
  const subject = `Your ${input.businessName} workspace is ready`;
  const pinLine =
    input.templateId === "marketplace-local-flip"
      ? "Cole left starter notes (saved searches and flip math) in Pins."
      : "";
  const text = [
    `Your BizOS workspace for ${input.businessName} is ready.`,
    pinLine,
    "",
    "Open your workspace:",
    input.workspaceUrl,
    "",
    "Cmd center:",
    input.commandCenterUrl,
  ]
    .filter(Boolean)
    .join("\n");
  const pinHtml = pinLine ? `<p>${pinLine}</p>` : "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111;">
  <p>Your BizOS workspace for <strong>${input.businessName}</strong> is ready.</p>
  ${pinHtml}
  <p><a href="${input.workspaceUrl}">Open your workspace</a></p>
  <p><a href="${input.commandCenterUrl}">Back to Cmd center</a></p>
</body>
</html>`;
  return { subject, text, html };
}

export function welcomeEmailContent(input: WelcomeEmailInput) {
  const subject = "Welcome to BizOS";
  const text = [
    "Welcome to BizOS.",
    "",
    "Your account is ready. Open your Cmd center to create a business workspace:",
    input.siteUrl,
    "",
    "If you did not sign up, you can ignore this message.",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111;">
  <p>Welcome to BizOS.</p>
  <p>Your account is ready. <a href="${input.siteUrl}">Open your Cmd center</a> to create a business workspace.</p>
  <p style="color:#555;font-size:14px;">If you did not sign up, you can ignore this message.</p>
</body>
</html>`;
  return { subject, text, html };
}