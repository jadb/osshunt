# API server image: the server build (data embedded) serving REST + OpenAPI
# on :8080 and MCP on :8081. Built from the repo root.
FROM --platform=$BUILDPLATFORM golang:1.27.4-bookworm AS build
WORKDIR /src
ENV CGO_ENABLED=0 GOFLAGS=-trimpath
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY data ./data
COPY internal ./internal
ARG VERSION=dev
ARG TARGETOS=linux
ARG TARGETARCH=amd64
RUN GOOS=$TARGETOS GOARCH=$TARGETARCH go build -tags server -ldflags "-s -w -X main.version=${VERSION}" -o /osshunt ./cmd/osshunt \
 && mkdir -p /rt && chmod 700 /rt

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /osshunt /osshunt
COPY --from=build --chown=65532:65532 /rt /rt
# The service keeps a control socket and state; point every XDG dir at
# writable places in the container.
ENV XDG_RUNTIME_DIR=/rt XDG_STATE_HOME=/tmp/state XDG_DATA_HOME=/tmp/data \
    XDG_CACHE_HOME=/tmp/cache XDG_CONFIG_HOME=/tmp/config
EXPOSE 8080 8081
# Public, read-only catalog: both listeners bind all interfaces; the Worker is the only caller.
ENTRYPOINT ["/osshunt", "service", "start", "--enable", "mcp", "--addr", "0.0.0.0:8080", "--mcp-addr", "0.0.0.0:8081"]
