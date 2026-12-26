# Minijob & Midijob Net Calc (DE)

A standalone, 100% local and offline static Web App for part-time workers in **Germany (`DE`)** to compare **Minijob** (556 € in 2025 / 603 € in 2026) vs. **Midijob (Übergangsbereich, up to 2,000 €)** sliding social security contributions, estimated net pay (`SV-Netto` before optional income tax), and safe monthly working hours.

- Live app (after Pages deployment): <https://peterkuo.github.io/de-minijob-midijob/>
- Public directory: <https://peterkuo.github.io/webApps/>
- Region scope: **(A) Germany (`DE`)** — § 8 & § 20 Abs. 2a SGB IV (2025 & 2026 statutory constants; UI in German `de` and English `en`)

## Features

- **2026 & 2025 Statutory Presets**:
  - **2026**: Minijob threshold **603.00 €**, minimum wage **13.90 €/h**, Faktor **F = 0.6619**, default avg. KV-Zusatzbeitrag **2.9%**.
  - **2025**: Minijob threshold **556.00 €**, minimum wage **12.82 €/h**, Faktor **F = 0.6683**, default avg. KV-Zusatzbeitrag **2.5%**.
- **Safe Minijob Monthly Hours**: Automatically computes the safely rounded-down maximum monthly hours (`hours` & `hh mm`) at your hourly wage so you do not accidentally cross the Minijob limit.
- **Exact Midijob Sliding Scale (§ 20 Abs. 2a SGB IV)**: Calculates reduced employee contribution basis (`BE_AN`), total basis (`BE_Gesamt`), branch breakdown (KV, RV, AV, PV incl. childless surcharge / child discounts / Saxony option), and renders a live SVG sliding-rate curve.
- **Zero-upload & Offline-ready**: Runs completely in your browser with no backend, no runtime CDNs, and a single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Disclaimer

For local estimation and informational purposes only — not official tax, payroll, or legal advice. Income tax (`Lohnsteuer`) is excluded (`SV-Netto`); above roughly 1,300 €/month in Steuerklasse I, income tax may additionally apply.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/de-minijob-midijob/`. Local previews, offline launches, and downloaded files skip counting, and no user inputs or URL fragments are transmitted.

## Updates and offline use

Browser tabs check for a new release when opened or reloaded. Installed home-screen apps update manually via **? → Check for updates and install**. Use **? → Download offline HTML** (or `Ctrl+S` / `⌘S`) to save a fixed standalone HTML snapshot.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
