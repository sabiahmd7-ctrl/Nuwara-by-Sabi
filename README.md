# StudyFlow

A clean, premium student workspace for planning study sessions and keeping track of everyday schoolwork.

## Features
- Dashboard with daily overview
- Task manager with completion tracking
- Weekly study planner
- Notes workspace
- Focus timer
- Progress overview
- Local browser storage (your data stays in this browser)

## Run locally
```bash
pip install -r requirements.txt
uvicorn main:app --reload
```
Then open http://127.0.0.1:8000

## Deploy
This is a FastAPI app. Deploy it on a Python-capable host such as Render using:
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`


## Search appearance setup
- A StudyFlow favicon is included at `/static/favicon.svg`.
- Basic page description and social sharing metadata are included.
- After deployment, connect your own domain and add the final canonical URL and sitemap before submitting the site in Google Search Console.
- Google chooses how search snippets appear; indexing and display are not guaranteed.
