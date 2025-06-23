#!/bin/bash

echo "Coying models to backend..."

SOURCE_DIR="./modelling/models"
TARGET_DIR="./apps/backend/models"

if [ ! -d "$SOURCE_DIR" ]; then
  echo "Source directory $SOURCE_DIR does not exist."
  exit 1
fi

if [ -z "$(ls - A $SOURCE_DIR/*.pkl 2>/dev/null)" ]; then
  echo "No .pkl files found in $SOURCE_DIR."
  exit 1
fi

mkdir -p "$TARGET_DIR"

cp "$SOURCE_DIR"/*.pkl "$TARGET_DIR"/

MODEL_COUNT=$(ls -1 "$TARGET_DIR"/*.pkl 2>/dev/null | wc -l)

echo "Copied $MODEL_COUNT model(s) to $TARGET_DIR."
echo "Copied models: "
ls -l "$TARGET_DIR"/*.pkl | xargs -n 1 basename
