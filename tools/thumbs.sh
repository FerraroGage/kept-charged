#!/bin/sh
# Small copies of the case photos for grids and folders. Run after adding a photo.
cd "$(dirname "$0")/../img/photos" && mkdir -p s && for f in *.webp; do convert "$f" -resize '340x340^>' -quality 74 "s/$f"; done
