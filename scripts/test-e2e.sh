#!/bin/sh
set -eu

project="controlar-e2e-$$"
cleanup() {
  docker compose -p "$project" -f compose.yaml -f compose.e2e.yaml down --volumes --remove-orphans
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

docker compose -p "$project" -f compose.yaml -f compose.e2e.yaml up --build --wait frontend
docker compose -p "$project" -f compose.yaml -f compose.e2e.yaml run --build --rm -T e2e "$@"
