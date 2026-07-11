# readme-badge

Beautiful, animated profile cards for your GitHub README, laid out as a modern bento grid. Point an image tag at the service and it renders a live card with your stats.

## Usage

```markdown
![My card](https://<your-deployment>.vercel.app/api/card?username=aryansrao)
```

The card pulls your profile, star and fork counts, and language breakdown live from the GitHub API and renders them as an SVG. Deploy your own instance in one command:

```bash
npm install
npx vercel --prod   # serverless function lives at api/card.js
```

## Why

GitHub profile stats generators mostly share one aesthetic — boxy, dated, all looking like the same template. This one renders bento-style cards that look like they belong in 2026.

## Stack

JavaScript · SVG generation · GitHub API

---

Built by [Aryan S Rao](https://github.com/aryansrao). Issues and pull requests are welcome.
