#!/bin/sh
set -eu

# Cloudflare Pages publishes only the listed files from dist.
test ! -e dist && test ! -L dist || {
  echo 'dist already exists' >&2
  exit 1
}
set -- ATTRIBUTIONS.txt index.html index.hu.html lucide-react-0.468.0-ISC.txt outfit-OFL.txt outfit-latin-ext.woff2 outfit-latin.woff2 privacy.html privacy.hu.html robots.txt sitemap.xml style.css terms.html terms.hu.html tweakcn-Apache-2.0.txt \
  anchors.js artisjus.png distrokid.png facebook.png headphones-1680.png headphones-440.png headphones-840.png instagram.png legal.css portrait-2160.avif portrait-2160.jpg portrait-960.avif portrait-960.jpg spotify.png studio-mark.png tiktok.png youtube.png
for path do
  if [ ! -f "$path" ] || [ -L "$path" ]; then
    printf 'Missing or nonregular input: %s\n' "$path" >&2
    exit 1
  fi
done

mkdir dist
for path do
  cp "$path" "dist/$path"
done

count=0
for path in dist/* dist/.[!.]* dist/..?*; do
  if [ ! -e "$path" ] && [ ! -L "$path" ]; then continue; fi
  allowed=false
  for input do
    if [ "$path" = "dist/$input" ]; then allowed=true; break; fi
  done
  if [ "$allowed" != true ] || [ ! -f "$path" ] || [ -L "$path" ]; then
    printf 'Unexpected output: %s\n' "$path" >&2
    exit 1
  fi
  count=$((count + 1))
done
test "$count" -eq "$#"
