# Paruchanifier

[![Discord](https://img.shields.io/discord/754001738184392704?logo=discord&label=Discord)](https://characterdictionary.tokyo/discord)

Paruchanifier is an always-on Firefox extension that replaces a very broad set
of English animal names in webpage prose with **paruchan** or **paruchans**.

Examples:

- animal becomes paruchan
- animals becomes paruchans
- Beaver becomes Paruchan
- BEAVERS becomes PARUCHANS
- sea lions becomes paruchans

The bundled offline vocabulary contains more than 1,000 explicit term forms
covering generic animal terms, mammals, birds, reptiles, amphibians, fish,
insects, arachnids, crustaceans, mollusks, other invertebrates, and familiar
extinct animals. It includes singular, plural, irregular, multi-word, and
common spelling variants.

## Install in Firefox

1. Open **about:debugging#/runtime/this-firefox**.
2. Select **Load Temporary Add-on**.
3. Select this directory's **manifest.json**.
4. Reload any tabs that were already open.

Temporary add-ons are removed when Firefox exits. A permanently installed copy
must be packaged and signed through Mozilla.

## Scope

The extension rewrites normal document text and text inserted later by dynamic
websites. It intentionally leaves code, scripts, styles, form controls,
editable regions, buttons, URLs, attributes, metadata, and tab titles alone.
It does not run on Firefox-protected pages, Reader View, the built-in PDF
viewer, or inside Shadow DOM.

Matching is lexical rather than semantic. Words such as **bat**, **seal**, and
**crane** are replaced wherever they occur as complete words. Number-invariant
forms such as **deer** default to singular **paruchan**.

There is no build step, configuration, network access, or runtime dependency.
