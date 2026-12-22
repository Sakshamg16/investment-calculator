# Security and deployment

All calculations run in the browser. Choosing **Save baseline** writes that calculator’s applied inputs to local storage on the current origin. **Delete baseline** removes the saved inputs. Anyone using the same browser profile can see that baseline. Avoid storing personal financial details on shared devices. The application has no tracking scripts, remote fonts, backend or account system. Hosting providers may still keep access logs.

## Report a security issue

I support the current version on `main`. Use **Security → Report a vulnerability** on the [repository’s security page](https://github.com/Sakshamg16/investment-calculator/security) when private reporting is available. If the button is unavailable, open an issue titled **Private security contact requested** with no technical details. I’ll arrange a private channel.

In private, include the affected page or version, minimal reproduction steps with fictional data and the impact you observed. Please keep sensitive details, credentials and real financial information out of public issues.

## Browser policy

The production content security policy in [vite.config.js](../vite.config.js) restricts scripts and fonts to this origin. It blocks network connections from scripts, frames, plugins, form submissions and base URL overrides. Inline styles support React and Chart.js layout. The development server omits this policy for hot reload.

The build adds an HTML policy and generates `dist/_headers`. [Netlify](https://docs.netlify.com/manage/routing/headers/) and [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/) apply this file to static assets. Other hosts must apply equivalent response headers. Local preview sends those headers too. Frame restrictions require HTTP headers; the HTML policy alone does not prevent embedding. See [MDN's CSP reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy).

After deploying, inspect an HTML response for `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`. Serve over HTTPS. Keep HTML revalidated and apply long-lived immutable caching only to hashed `/assets/` files. If you introduce an external integration, review its data flow and update the policy deliberately.

### S3 and CloudFront

Upload the built files in `dist/` to the site bucket. Include `LICENSE.txt`, `third-party-licenses.md` and `roboto-mono-license.txt`. Configure a CloudFront response headers policy with the values generated in `dist/_headers`. S3 and CloudFront do not apply that file automatically. Serve the SPA entry point for the known calculator and terms routes while letting missing assets return errors. Refresh any cached HTML after publishing, then check direct visits and reloads on each calculator. Avoid deleting old hashed assets while cached HTML may still reference them.

## Exports and dependencies

CSV exports quote delimiters and neutralize formula-like strings, including leading controls and full-width operators. Numeric values remain numeric. The app currently exports generated labels and calculated numbers; this is additional protection for the shared serializer. Spreadsheet behavior varies, especially after saving and reopening files; see [OWASP's CSV guidance](https://owasp.org/www-community/attacks/CSV_Injection).

Run `npm audit` alongside the normal checks. CI fails on high or critical dependency advisories, uses read-only repository permissions, and pins actions to full commit IDs rather than mutable version tags, following [GitHub's guidance](https://docs.github.com/en/actions/reference/security/secure-use). Verify the upstream commit when updating a pin. A clean dependency audit is not proof that the entire app is vulnerability-free.
