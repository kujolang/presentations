# Support and review matrix

| Surface | Verified automatically | Limit |
| --- | --- | --- |
| Native author/build tools | macOS with Kujo 1.5; Ubuntu CI on the pinned compiler | Windows is unsupported; the build uses POSIX filesystem commands |
| Viewer, reading and overview | Playwright Chromium, Firefox, WebKit; package-lock pins the versions | Browser emulation is not an exhaustive device matrix |
| Fullscreen | Chromium | Firefox/WebKit headless fullscreen cases are named skips |
| Static-host fixture | All three engines, direct/mounted routes, MIME, cache and CSP | A real host needs its own test, especially authentication |
| Native preview | HTTP startup smoke and Firefox feature suite on the hardened server | Pinned Firefox Juggler source fix; shared processes, unchanged security headers; Python 3 preparation on macOS/Linux; see [review](firefox-fullscreen-review.md) |
| PDF | Chromium pagination and local font/image readiness | Other print dialogs and accessible PDF tagging need separate review |
| Arabic / RTL | Local font, translated viewer controls, geometry, axe and keyboard tests | Fluent-reader and assistive-technology acceptance still required |

## Human acceptance record

No human screen-reader session or fluent-Arabic review has been recorded. Do not
mark this complete from axe results or a screenshot. Use VoiceOver with Safari
on macOS and NVDA with Firefox on Windows to review the **generated site** (the
Windows native builder is not supported). Record OS/browser/AT versions, reviewer,
date, deck and concrete failures in the release record.

Check the skip link, slide title/number announcement, focus after navigation,
keyboard controls, overview links, reading order, text zoom in the reading edition,
reduced motion, images/charts, and presenter notes without exposing them to the
audience. Test English and Arabic content with a fluent reader. Never use color
or a visual animation as the only way to convey a fact.

## Real-host checks

```sh
npm run verify:host -- https://your-host.example/deck/
```

For a private deck with HTTP authentication, use an HTTPS URL and append
`--private`. Set `PRESENTATION_AUTHORIZATION` through your secret manager or
environment. Public checks ignore that variable. Private checks require a
401 or 403 before sending the credential for each tested route and reject
explicit shared caching. The report contains response metadata only.
Redirect-based SSO requires a separate signed-out/signed-in browser review; the
checker fails rather than treating a login redirect as proof of protection.

The public showcase is available at [presentations.kujolang.ai](https://presentations.kujolang.ai/). Private-host acceptance requires a separate target and its intended audience. Use a sample deck for that verification.
