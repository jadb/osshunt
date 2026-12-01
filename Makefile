.PHONY: build test lint check ci go-build go-test
build:
	npm run build
test:
	npm test
lint:
	npm run check
check: build lint test

go-build:
	go build ./...
	go build -tags server -o bin/osshunt-server ./cmd/osshunt
	go build -o bin/osshunt ./cmd/osshunt

go-test:
	go vet ./...
	go test ./... -count=1

ci: check go-build go-test
	cd site && npm ci --ignore-scripts
	cd site && npm run build
