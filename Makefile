SHELL := /bin/bash
PY := demo/backend/.venv/bin/python
RUFF := demo/backend/.venv/bin/ruff
.PHONY: setup build presentation demo test test-backend test-e2e pdf check record-demo prepare-ai synthesis notes clean setup-animation animation-fr
setup:
	bash scripts/setup.sh
build:
	npm run build
presentation: build
	$(PY) scripts/serve.py
demo: build
	$(PY) scripts/serve.py --demo-mode
test-backend:
	cd demo/backend && .venv/bin/ruff check app scraper tests && .venv/bin/ruff format --check app scraper tests && .venv/bin/pytest -q
test-e2e: build
	node scripts/test-isolation.mjs
	node scripts/e2e.mjs
test: test-backend
	npm run typecheck
	$(MAKE) test-e2e
pdf:
	node scripts/export-pdf.mjs
check: test pdf
	$(PY) scripts/validate-project.py
	$(PY) scripts/sync-synthesis.py --check
record-demo: build
	node scripts/capture-demo.mjs
prepare-ai:
	$(PY) scripts/capture-inference.py
setup-animation:
	bash scripts/setup-animation.sh
animation-fr:
	output/animation-venv/bin/python scripts/narrate-animation.py
	node scripts/render-animation.mjs
notes:
	$(PY) scripts/sync-notes.py
synthesis:
	$(PY) scripts/sync-synthesis.py
clean:
	$(PY) scripts/clean.py
