export type WelcomeEmailInput = {
  siteUrl: string;
};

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
      ? "Cole left starter notes (saved searches and flip math) in your workspace."
      : "";
  const text = [
    `Your BizOS workspace for ${input.businessName} is ready.`,
    pinLine,
    "",
    "Open your workspace:",
    input.workspaceUrl,
    "",
    "Command center:",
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
  <p><a href="${input.commandCenterUrl}">Back to command center</a></p>
</body>
</html>`;
  return { subject, text, html };
}

export function welcomeEmailContent(input: WelcomeEmailInput) {
  const subject = "Welcome to BizOS";
  const text = [
    "Welcome to BizOS.",
    "",
    "Your account is ready. Open your command center to create a business workspace:",
    input.siteUrl,
    "",
    "If you did not sign up, you can ignore this message.",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111;">
  <p>Welcome to BizOS.</p>
  <p>Your account is ready. <a href="${input.siteUrl}">Open your command center</a> to create a business workspace.</p>
  <p style="color:#555;font-size:14px;">If you did not sign up, you can ignore this message.</p>
</body>
</html>`;
  return { subject, text, html };
}