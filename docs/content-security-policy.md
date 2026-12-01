# Content Security Policy

The policy applied

- script-src `ajax.aspnetcdn.com`
    - required for outlook, loaded by office.js

- img-src
    - `https://avatars.githubusercontent.com/` allows loading of GitHub user avatars to more easily identify GitHub authors.
    - `'self'` and `data:` are used by the Monaco editor (for example, inline `data:image/svg+xml` diagnostic squiggly underlines).
