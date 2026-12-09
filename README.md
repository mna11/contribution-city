# GitHub Contribution City

![Contribution City](./example.svg)

[English](README.md) | [한국어](docs/README.ko.md)

---

## Overview

This project turns the last seven days of your GitHub contribution calendar into an isometric city. Each sign displays that day's contribution count, and the building grows with that count.

<br>

## Building Types

| Contributions | Building | Preview |
|---------|----------|---------|
| 0 | No building | - |
| 1-3 | Lantern (Xsmall.svg) | ![Xsmall](./assets/Xsmall.svg) |
| 4-6 | Blue House (Small.svg) | ![Small](./assets/Small.svg) |
| 7-9 | Mansion (Middle.svg) | ![Middle](./assets/Middle.svg) |
| 10+ | Red Tower (Big.svg) | ![Big](./assets/Big.svg) |

<br>

## Add the city to your GitHub profile

### 1. Fork the project

Fork this repository to your personal GitHub account.

### 2. Create and save a token

1. In **your GitHub account settings**, open **Developer settings → Personal access tokens → Tokens (classic)**. Create and copy a token.
2. In **your fork’s settings**, open **Secrets and variables → Actions → New repository secret**. Name the secret `PAT_TOKEN` and paste the token as its value.

### 3. Enable scheduled refreshes

In your fork, open **Actions → Generate Contribution City** and select **Enable workflow** if it’s disabled. The city is scheduled to refresh once an hour at `:07`. Select **Run workflow** to refresh on demand. Look for `contribution-city.svg` in your fork after the first successful run.

### 4. Add the image to your profile README

Add this line to `README.md` in your public profile repository (`YOUR_USERNAME/YOUR_USERNAME`). Use your GitHub username for `YOUR_USERNAME` and your fork’s repository name for `YOUR_FORK`. [GitHub profile README guide](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme)

```md
![Contribution City](https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_FORK/HEAD/contribution-city.svg)
```

### Icecream theme

To include `theme/icecream` when forking, clear **Copy the main branch only**. The workflow reads the Icecream assets from the default branch and publishes the SVG to `theme/icecream`. The same scheduled or manual run updates both images. [GitHub forking guide](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo#forking-a-repository)

![Icecream city preview](docs/icecream-preview.png)

```md
![Icecream Contribution City](https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_FORK/refs/heads/theme/icecream/contribution-city.svg)
```

## Local preview and tests

For a local preview with sample data, run `node generate-city.js --demo`.

Run `node --test` to verify that the seven signs match the calendar counts and that a failed API request preserves the SVG.

## Project Structure

```
your-repo/
├── .github/
│   └── workflows/
│       └── contribution-city.yml
├── assets/
│   ├── font/
│   │   └── Galmuri11.ttf
│   ├── Base.svg
│   ├── Xsmall.svg, Small.svg, Middle.svg, Big.svg
│   ├── MON.svg ~ SUN.svg
│   └── 0.svg ~ 9.svg
├── generate-city.js
├── docs/
│   └── README.ko.md
└── README.md
```

## Generator Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Yes | Contribution API token. The workflow supplies it from the `PAT_TOKEN` repository secret |
| `GITHUB_USERNAME` | Yes | GitHub username whose calendar to read. The workflow uses the destination repository owner |
| `CITY_THEME_ASSETS_DIR` | No | Directory for the background, buildings, and signs. Defaults to `assets/` |
| `CITY_OUTPUT_PATH` | No | Destination SVG path. Defaults to `contribution-city.svg` alongside the generator |

## Acknowledgements

This project was heavily inspired by [github-profile-3d-contrib](https://github.com/yoshi389111/github-profile-3d-contrib) by yoshi389111.

## License

MIT License

## Font

- [Galmuri11](https://github.com/quiple/galmuri) by quiple
