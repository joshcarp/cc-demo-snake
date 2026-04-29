# cc-demo-snake

Browser snake game with an in-memory leaderboard. FastAPI backend, HTML5 canvas frontend, deployed on Google Cloud Run.

## Run locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python main.py
# open http://localhost:8080
```

## Deploy

```bash
gcloud run deploy cc-demo-snake \
  --source=. \
  --region=us-central1 \
  --allow-unauthenticated \
  --max-instances=1 \
  --quiet
```

`--max-instances=1` is required: the leaderboard lives in-memory on the instance, so multi-instance scaling would shard scores. Cold starts also wipe the list.

## Controls

- Arrow keys or WASD to move
- Space to start / restart
- Submit your name when the game ends to save your score
