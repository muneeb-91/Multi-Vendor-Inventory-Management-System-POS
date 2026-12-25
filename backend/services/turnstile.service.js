export const verifyTurnstile = async (token, remoteip) => {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    throw "Captcha verification is not configured.";
  }
  if (!token) {
    throw "Please complete the captcha verification.";
  }

  const body = new URLSearchParams({ secret, response: String(token) });
  if (remoteip) body.append("remoteip", String(remoteip));

  let data;
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body },
    );
    data = await response.json();
  } catch (error) {
    throw "Captcha verification failed. Please try again.";
  }

  if (!data.success) {
    throw "Captcha verification failed. Please try again.";
  }
  return true;
};
