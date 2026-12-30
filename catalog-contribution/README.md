# Catalog Contribution Checklist

When ready to contribute `openseo-axi` to `https://github.com/kunchenguid/axi`:

1. Ensure `openseo-axi` is published to npm and pushed to `github.com/brycehamrick/openseo-axi`.
2. Fork `kunchenguid/axi` and add the entry from `catalog-entry.yaml` to `catalog.yaml`.
3. Run `pnpm run docs:gen` to regenerate `README.md` and `docs/index.html`.
4. Commit only `catalog.yaml`, `README.md`, and `docs/index.html`.
5. Follow the current PR requirements in `https://github.com/kunchenguid/axi/blob/main/CONTRIBUTING.md` (note: that repo's CI checks for the `no-mistakes` PR signature).
