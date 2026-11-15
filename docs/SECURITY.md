# Security and deployment

Investulator is a static client-side app. Financial inputs are validated before calculation, rendered as React text, and held only in memory. The default build does not use analytics, remote fonts, cookies, or an application API. This describes the repository build; hosting providers may still keep access logs or inject their own scripts.

## Browser policy

`vite.config.js` defines the production content security policy. Scripts and fonts must come from the same origin; network connections, plugins, form submissions, and document base overrides are blocked. Inline styles remain allowed for React and Chart.js layout. Inline scripts and dynamic code evaluation are not allowed. Development deliberately omits this policy so Vite's refresh scripts and WebSocket connection work.

The build adds an HTML policy and generates `dist/_headers`. [Netlify](https://docs.netlify.com/manage/routing/headers/) and [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/) apply this file to static assets. Other hosts must apply equivalent response headers. Local preview sends those headers too. Frame restrictions require HTTP headers; the HTML policy alone does not prevent embedding. See [MDN's CSP reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy).

After deploying, inspect an HTML response for `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`. Serve over HTTPS. Keep HTML revalidated and apply long-lived immutable caching only to hashed `/assets/` files. If you introduce an external integration, review its data flow and update the policy deliberately.

## Exports and dependencies

CSV exports quote delimiters and neutralize formula-like strings, including leading controls and full-width operators. Numeric values remain numeric. The app currently exports generated labels and calculated numbers; this is additional protection for the shared serializer. Spreadsheet behavior varies, especially after saving and reopening files; see [OWASP's CSV guidance](https://owasp.org/www-community/attacks/CSV_Injection).

Run `npm audit` alongside the normal checks. CI fails on high or critical dependency advisories, uses read-only repository permissions, and pins actions to full commit IDs rather than mutable version tags, following [GitHub's guidance](https://docs.github.com/en/actions/reference/security/secure-use). Verify the upstream commit when updating a pin. A clean dependency audit is not proof that the entire app is vulnerability-free.
