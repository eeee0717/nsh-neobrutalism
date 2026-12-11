export PATH := $(HOME)/.local/share/mise/shims:/opt/homebrew/bin:$(PATH)

PORT ?= 3000
PNPM ?= corepack pnpm

.PHONY: docs-sources docs-previews docs-agent docs-deps docs-build dev-macos dev-web preview-web check test test-macos test-web lint-test

docs-sources:
	python3 scripts/docs-sources.py

docs-previews: docs-sources
	. ./scripts/web-env.sh && python3 scripts/package-docs-previews.py

docs-agent:
	python3 scripts/generate-agent-docs.py

docs-deps:
	cd website && $(PNPM) install --frozen-lockfile

docs-build: docs-deps docs-previews docs-agent
	cd website && $(PNPM) build

dev-macos: docs-sources
	cd examples/docs && nsh dev

dev-web: docs-deps docs-previews
	cd website && $(PNPM) dev --port $(PORT)

preview-web: docs-build
	python3 -m http.server $(PORT) --bind 127.0.0.1 --directory website/out

check: docs-sources
	nsh check examples/docs -- -p tsconfig.json
	nsh check examples/docs
	python3 scripts/check-docs-snippets.py

test: docs-sources
	cd examples/docs && nsh test

lint-test:
	node --test lint/test.mjs

test-macos: docs-sources
	@for f in examples/docs/tests/fixtures/*.tsx; do mkdir -p examples/docs/.test-shots/macos/$$(basename $$f .tsx); done
	cd examples/docs && NSH_TEST_TARGET=macos nsh test --target macos

test-web: docs-sources
	@for f in examples/docs/tests/fixtures/*.tsx; do mkdir -p examples/docs/.test-shots/web/$$(basename $$f .tsx); done
	. ./scripts/web-env.sh && cd examples/docs && NSH_TEST_TARGET=web nsh test --target web
