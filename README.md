# Room checker: code vs low-code

One room-availability feature built twice, in React/TypeScript and in Appsmith, against the same requirements and tests.

- Code-based app: https://lipionix-room-checke-7km7.bolt.host
- Low-code app: https://app.appsmith.com/app/room-availability-checker/page1-6b0bf5556358679b6759d5d9
- Report: [docs/Practice12_Chernov_Alexandr.pdf](docs/Practice12_Chernov_Alexandr.pdf)
- Requirements and test cases: [docs/requirements.md](docs/requirements.md)

Shared tests T1–T8: 8/8 pass in both solutions.

## Structure

```
code-based/   React + TypeScript + Vite app, Vitest tests
low-code/     Appsmith export and its checker script
docs/         requirements, report, screenshots
```

## Run locally

```sh
cd code-based
npm ci
npm run dev    # or: npm test
```

Tested with Node.js 24. All data is fictional.
