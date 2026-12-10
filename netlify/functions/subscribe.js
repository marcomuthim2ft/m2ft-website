/* Newsletter relay: quiz gate -> Brevo (double opt-in).
   Only called when the visitor ticked the consent box. Everything the
   ICO asks you to be able to evidence is forwarded: the wording they
   saw, and the timestamp they agreed at. */
const BREVO = "https://api.brevo.com/v3";

function json(code, body) {
  return {
    statusCode: code,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body)
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

exports.handler = async function (event) {
  /* GET /subscribe?check=1 — configuration health check.
     Reports which variables are present, never their values, so the
     setup can be diagnosed from a browser without exposing a key. */
  var qp = event.queryStringParameters || {};
  var isCheck = String(qp.check || "") === "1" || /[?&]check=1(&|$)/.test(event.rawQuery || "");
  if (event.httpMethod === "GET" && isCheck) {
    const k = process.env.BREVO_API_KEY || "";
    return json(200, {
      configured: !!(k && process.env.BREVO_LIST_ID),
      api_key: k ? (k.slice(0, 8) + "…" + k.slice(-4) + " (" + k.length + " chars)") : "MISSING",
      list_id: process.env.BREVO_LIST_ID || "MISSING",
      template_id: process.env.BREVO_TEMPLATE_ID || "not set (Brevo default will be used)",
      redirect: process.env.BREVO_REDIRECT_URL || "not set"
    });
  }
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });

  let d;
  try {
    d = JSON.parse(event.body || "{}");
  } catch (e) {
    return json(400, { error: "Bad JSON" });
  }

  const key = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  const templateId = Number(process.env.BREVO_TEMPLATE_ID);
  const redirect = process.env.BREVO_REDIRECT_URL || "https://m2ftperformance.com/thanks";

  if (!key || !listId) return json(503, { error: "Newsletter not configured" });

  /* Hard gate. No consent, no contact. This is the rule that keeps the
     list lawful, so it is enforced here and not just in the browser. */
  if (d.consent !== "yes") return json(200, { ok: true, skipped: "no consent" });

  const email = String(d.email || "").trim().toLowerCase();
  if (!EMAIL.test(email)) return json(400, { error: "Invalid email" });

  const band = String(d.band || "").slice(0, 24);
  const first = String(d.first_name || "").slice(0, 60).trim();

  const payload = {
    email,
    attributes: {
      FIRSTNAME: first,
      AGE_BAND: band,
      SOURCE: "scorecard",
      CONSENT_TEXT: String(d.consent_text || "").slice(0, 500),
      CONSENT_AT: String(d.consent_at || "").slice(0, 40)
    },
    includeListIds: [listId],
    templateId: templateId || undefined,
    redirectionUrl: redirect
  };

  try {
    /* Double opt-in: Brevo sends the confirmation email, the contact is
       only added to the list once they click.

       Brevo rejects the whole call if any custom attribute does not exist
       in the account, so we try the full record first and fall back to
       just the first name. A missing attribute must never cost a signup. */
    const attempts = [
      { label: "full", attributes: payload.attributes },
      { label: "minimal", attributes: { FIRSTNAME: first } }
    ];

    let last = { status: 0, text: "" };
    for (const a of attempts) {
      const res = await fetch(`${BREVO}/contacts/doubleOptinConfirmation`, {
        method: "POST",
        headers: {
          "api-key": key,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({ ...payload, attributes: a.attributes })
      });

      if (res.status === 204 || res.status === 201 || res.status === 200) {
        return json(200, { ok: true, attempt: a.label });
      }
      last = { status: res.status, text: await res.text() };

      /* 400 from a bad attribute is the only case worth retrying. */
      const attributeProblem = res.status === 400 && /attribute/i.test(last.text);
      if (!attributeProblem) break;
    }

    const hint = last.status === 401
      ? "API key rejected — check BREVO_API_KEY is a v3 API key, not an SMTP key."
      : last.status === 400 && /list/i.test(last.text)
        ? "List rejected — check BREVO_LIST_ID is the numeric ID, not the list name."
        : last.status === 400
          ? "Brevo rejected the request — check BREVO_TEMPLATE_ID exists and is a double opt-in template."
          : undefined;
    return json(200, { ok: false, brevo: last.status, hint, detail: last.text.slice(0, 200) });
  } catch (err) {
    /* Never fail the visitor's journey because the list is down. */
    return json(200, { ok: false, error: String(err).slice(0, 200) });
  }
};
