# Lihi Askapa – Portfolio Website

My personal portfolio site. It covers my work as a Site Reliability Engineer, my projects, my skills and my resume.

🌐 **Live site:** https://lihi-portfolio-site.onrender.com/

## Features

- **Game-style design**: every section is a level, with an XP bar that fills as you scroll and achievements to unlock.
- **Experience as a CI/CD pipeline**: each role is a stage that runs and opens its own logs.
- **Draggable skills puzzle** on the main page.
- **Hidden terminal**: press `~` and type `help`. There is also a terminal color theme in the settings menu.
- **English / Hebrew toggle** with full right-to-left support.
- **Projects, experience, courses and resume** on one responsive page, with a downloadable PDF resume.
- **Interactive 3D skills view** ([`skills-3d.html`](skills-3d.html)): my skills as a 3D physics puzzle in which the pieces drop, collide and click into place. Built with Three.js and cannon-es.
- **Accessibility mode** ([`a11y.js`](a11y.js), [`accessibility.html`](accessibility.html)): a menu for text size, high contrast, highlighted links and a readable font, plus an accessibility statement.
- **Contact form** backed by a small Flask API that sends messages by email.

## Architecture

| Part | Tech | Hosting |
|---|---|---|
| Frontend | HTML, CSS, vanilla JavaScript, Three.js | Render (static site) |
| Backend ([`portfolio_backend/`](portfolio_backend/portfolio_backend)) | Python, Flask, Resend email API, Gunicorn | Render (web service) |

The `/contact` endpoint is a REST API with built-in safeguards:
- **CORS** allows requests only from the site's own origin (and localhost for development).
- **Input validation**: required fields, length limits, email format, and newline stripping to block email header injection.
- **Request size limit** of 16 KB.
- **Privacy-safe logging**: the logs record that a message arrived, but never names, email addresses, message content or keys.
- **Authenticated delivery**: mail is sent through the Resend API from a verified sender (SPF/DKIM), so it lands in the inbox instead of spam, and Reply goes straight to the visitor.
- **Secrets** come from environment variables (`RESEND_API_KEY`, `EMAIL_TO`) and are never committed.

## Frontend structure

| File | Role |
|---|---|
| `index.html` | All page content |
| `style.css`, `theme-game.css` | Base styles and the game theme for the content sections |
| `features.css`, `features.js` | Header, levels and XP, pipeline, terminal, achievements and the bee |
| `i18n-he.js` | Hebrew translation |
| `a11y.css`, `a11y.js` | Accessibility menu |

## Run locally

```bash
# Frontend: serve the repo root with any static server
python -m http.server 5500

# Backend
cd portfolio_backend/portfolio_backend
pip install -r requirements.txt
export RESEND_API_KEY=... EMAIL_TO=...
python app.py   # http://127.0.0.1:5000
```
