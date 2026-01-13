# GitHub Bento Card

Beautiful, animated GitHub profile cards for your README with a modern bento box layout.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Demo](#demo)
- [Installation](#installation)
- [Usage](#usage)
  - [Basic Usage](#basic-usage)
  - [Markdown Implementation](#markdown-implementation)
  - [HTML Implementation](#html-implementation)
- [API Reference](#api-reference)
  - [Endpoint](#endpoint)
  - [Query Parameters](#query-parameters)
  - [Response Format](#response-format)
- [Card Components](#card-components)
- [Customization](#customization)
- [Deployment](#deployment)
  - [Deploy to Vercel](#deploy-to-vercel)
  - [Environment Setup](#environment-setup)
- [Technical Details](#technical-details)
  - [Architecture](#architecture)
  - [Caching Strategy](#caching-strategy)
  - [Error Handling](#error-handling)
- [Development](#development)
  - [Local Setup](#local-setup)
  - [Running Locally](#running-locally)
  - [Project Structure](#project-structure)
- [Performance](#performance)
- [Browser Support](#browser-support)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)
- [Acknowledgments](#acknowledgments)

## Overview

GitHub Bento Card is a serverless API that generates dynamic, animated SVG profile cards for GitHub users. The card features a modern bento box layout that displays comprehensive statistics including profile information, repository metrics, follower counts, and language distribution across repositories.

The service is designed to be embedded directly in GitHub README files, personal websites, or any platform that supports image rendering. All cards are generated on-demand with built-in caching to ensure optimal performance.

## Features

The card provides a comprehensive view of a GitHub profile through six distinct sections:

**Profile Section** displays the user's avatar, name, username, and bio with smooth fade-in animations. The avatar is presented with rounded corners and the bio text automatically wraps to fit the card layout.

**Statistics Cards** include four separate metrics: total stars across all repositories, total forks indicating community engagement, number of public repositories, and follower count with following information.

**Language Distribution** shows the top eight programming languages used across all repositories with animated progress bars and percentage breakdowns.

**Visual Design** features a dark theme with semi-transparent cards, subtle borders, and staggered animations that create an engaging reveal effect. The entire card is rendered as a single SVG with no external dependencies.

## Demo

View a live example of the card:
<img src="https://readme-badge.vercel.app/api/card?username=aryansrao" alt="GitHub Stats" />

```
https://readme-badge.vercel.app/api/card?username=aryansrao
```

Replace `aryansrao` with any valid GitHub username to see their profile card.

## Installation

This is a serverless API designed to run on Vercel. You can either use the hosted version or deploy your own instance.

To deploy your own instance, you will need Node.js version 14 or higher and a Vercel account.

Clone the repository:

```bash
git clone https://github.com/aryansrao/github-bento-card.git
cd github-bento-card
```

Install dependencies:

```bash
npm install
```

## Usage

### Basic Usage

The simplest way to use the card is to reference the API endpoint directly with a username parameter.

```
https://readme-badge.vercel.app/api/card?username=YOUR_USERNAME
```

### Markdown Implementation

Add the following code to your GitHub README or any markdown file:

```markdown
![GitHub Stats](https://readme-badge.vercel.app/api/card?username=YOUR_USERNAME)
```

For better control over sizing, you can use HTML within markdown:

```markdown
<img src="https://readme-badge.vercel.app/api/card?username=YOUR_USERNAME" alt="GitHub Stats" width="100%" />
```

### HTML Implementation

For websites or HTML documents, use a standard image tag:

```html
<img src="https://readme-badge.vercel.app/api/card?username=YOUR_USERNAME" alt="GitHub Stats" />
```

You can apply CSS styles as needed:

```html
<img src="https://readme-badge.vercel.app/api/card?username=YOUR_USERNAME" 
     alt="GitHub Stats" 
     style="max-width: 100%; height: auto;" />
```

## API Reference

### Endpoint

```
GET /api/card
```

The endpoint generates an SVG card for the specified GitHub user.

### Query Parameters

**username** (required): The GitHub username for which to generate the card. This parameter is case-sensitive and must match the exact GitHub username.

Example: `?username=aryansrao`

### Response Format

The API returns an SVG image with the following characteristics:

- Content-Type: `image/svg+xml`
- Dimensions: 1408 x 672 pixels
- Cache-Control: 15 minutes (900 seconds)
- Status Codes:
  - 200: Success
  - 400: Missing username parameter
  - 404: GitHub user not found
  - 500: Server error

## Card Components

The card is divided into six distinct sections arranged in a bento box layout:

**Profile Card** (330x416px) appears on the left side and contains the user's avatar image clipped to rounded corners, display name in large bold text, username with @ prefix, and up to four lines of bio text with automatic wrapping.

**Top Statistics Cards** are arranged horizontally and include Total Stars showing the cumulative stars across all repositories, Total Forks indicating community engagement, Repository Count displaying the number of public repositories, and Follower Count showing followers with following count as subtitle.

**Language Distribution Card** (1020x416px) occupies the bottom right section and displays up to eight programming languages with animated horizontal progress bars, percentage calculations based on repository count, and smooth reveal animations staggered by language.

## Customization

The current version uses a fixed dark theme with preset styling. To customize the appearance, you can fork the repository and modify the following aspects:

**Colors** are defined in the `createSVG` and `createCard` functions within `api/card.js`. The card background uses `rgba(10,10,10,0.95)`, borders use `rgba(255,255,255,0.08)`, and text colors range from white for primary text to various shades of gray for secondary elements.

**Dimensions** can be adjusted by modifying the CARDS object in the `createSVG` function. Each card has x, y, width, and height properties that define its position and size.

**Animation Timing** is controlled through SVG animate elements. The delay parameter in `createCard` and the timing calculations in the language bars section control when elements appear.

**Typography** uses system sans-serif fonts. Font sizes, weights, and spacing can be modified in the text elements throughout the SVG generation code.

## Deployment

### Deploy to Vercel

The easiest deployment method is using Vercel's platform:

Click the Deploy button or use the Vercel CLI:

```bash
npm install -g vercel
vercel
```

Follow the prompts to link your project to Vercel. The deployment process will automatically detect the project configuration and set up the serverless functions.

For production deployment:

```bash
vercel --prod
```

### Environment Setup

No environment variables are required for basic functionality. The API uses the public GitHub API which has rate limits of 60 requests per hour for unauthenticated requests.

For higher rate limits, you can add a GitHub personal access token, though this requires modifying the code to include authentication headers in the fetch requests.

## Technical Details

### Architecture

The application is built as a Vercel serverless function that processes requests on-demand. The main handler in `api/card.js` performs three parallel API calls to GitHub: fetching user data, retrieving repository information, and downloading the avatar image.

Data processing includes aggregating language statistics across all repositories, calculating total stars and forks, and preparing the avatar as a base64-encoded data URI.

SVG generation is handled by template functions that construct the complete SVG markup with embedded animations and styling.

### Caching Strategy

The API implements caching at multiple levels. The response includes Cache-Control headers set to 15 minutes (900 seconds) for both browser and CDN caching. Vercel's edge network automatically caches responses based on these headers, reducing load on the GitHub API and improving response times.

The 15-minute cache duration balances freshness with performance, ensuring statistics update regularly while minimizing redundant API calls.

### Error Handling

The API includes comprehensive error handling for common failure scenarios:

**Missing Username** returns a 400 status with an error SVG indicating the username parameter is required.

**User Not Found** checks the GitHub API response and returns a 404 status with an appropriate error message when the specified user does not exist.

**Network Errors** are caught and logged, returning a 500 status with the error message displayed in an SVG format to maintain consistent response types.

All error responses are returned as SVG images rather than JSON to ensure they render correctly when embedded in README files.

## Development

### Local Setup

Install dependencies after cloning the repository:

```bash
npm install
```

The main dependency is node-fetch version 2.7.0 for making HTTP requests in the Node.js environment.

### Running Locally

Start the Vercel development server:

```bash
npm run dev
```

This command starts a local server, typically at `http://localhost:3000`, where you can test the API:

```
http://localhost:3000/api/card?username=YOUR_USERNAME
```

The development server supports hot reloading, automatically refreshing when you make changes to the code.

### Project Structure

```
github-bento-card/
├── api/
│   └── card.js          # Main serverless function
├── index.html           # Landing page with usage examples
├── package.json         # Project configuration and dependencies
└── README.md           # Documentation
```

The `api` directory contains serverless functions that Vercel automatically deploys as API endpoints. The `index.html` file serves as a simple landing page explaining usage.

## Performance

The card is optimized for fast loading and rendering:

**SVG Format** provides resolution-independent graphics that scale perfectly at any size while maintaining small file sizes, typically 20-30 KB per card.

**Parallel Requests** to the GitHub API reduce total fetch time by executing all requests simultaneously rather than sequentially.

**Base64 Avatars** eliminate additional network requests by embedding the avatar image directly in the SVG, though this slightly increases file size.

**Animation Performance** uses CSS animations within SVG, which are hardware-accelerated in modern browsers for smooth rendering.

## Browser Support

The generated SVG cards are compatible with all modern browsers that support SVG 1.1 and SMIL animations, including Chrome, Firefox, Safari, and Edge. Internet Explorer is not supported due to limited SVG animation capabilities.

GitHub's README renderer fully supports the SVG format and animations, ensuring cards display correctly on profile pages and repository documentation.

## Contributing

Contributions are welcome. To contribute, fork the repository, create a new branch for your feature or bug fix, make your changes with clear commit messages, and submit a pull request with a description of your changes.

Please ensure your code follows the existing style and includes appropriate error handling. Test your changes locally before submitting.

## Troubleshooting

**Card Not Displaying**: Verify the username is correct and case-sensitive. Check that the GitHub user exists and has public repositories. Ensure your markdown or HTML syntax is correct.

**Missing Statistics**: Some users may have limited public data. Private repositories are not included in statistics. New accounts may have minimal data to display.

**Slow Loading**: The first request after cache expiration takes longer due to GitHub API calls. Subsequent requests within the 15-minute cache window load instantly. GitHub API rate limits may affect response times.

**Animation Not Working**: Ensure you are viewing in a browser that supports SVG animations. Some email clients and restricted environments may disable animations for security reasons.

## Acknowledgments

This project uses the GitHub API to fetch user and repository data. Card design inspired by modern dashboard and bento box UI patterns. Built with Vercel's serverless platform for scalable deployment.