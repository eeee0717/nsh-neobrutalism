export PATH := $(HOME)/.local/share/mise/shims:/opt/homebrew/bin:$(PATH)

.PHONY: dev-macos dev-web preview-web check test test-macos test-web

dev-macos:
	cd examples/showcase && nsh dev

dev-web:
	. ./scripts/web-env.sh && cd examples/showcase && nsh dev --target web

preview-web:
	. ./scripts/web-env.sh && cd examples/showcase && nsh package --target web --run

check:
	nsh check examples/showcase -- -p tsconfig.json
	nsh check examples/showcase

test:
	cd examples/showcase && nsh test

test-macos:
	@mkdir -p examples/showcase/.test-shots/macos/showcase
	@for f in examples/showcase/tests/fixtures/*.tsx; do mkdir -p examples/showcase/.test-shots/macos/$$(basename $$f .tsx); done
	cd examples/showcase && NSH_TEST_TARGET=macos nsh test --target macos

test-web:
	. ./scripts/web-env.sh && mkdir -p examples/showcase/.test-shots/web/showcase && for f in examples/showcase/tests/fixtures/*.tsx; do mkdir -p examples/showcase/.test-shots/web/$$(basename $$f .tsx); done && cd examples/showcase && NSH_TEST_TARGET=web nsh test --target web
