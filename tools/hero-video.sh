#!/bin/sh
# Encodes the frames from hero_regrade.py into the hero loops. The camera glides out and back, so the loop has no cut.
# sh tools/hero-video.sh WORKDIR      (WORKDIR holds wide/ and tall/)
set -e
one() {
  ffmpeg -v error -y -framerate 25 -i "$1/$2/%04d.png" -filter_complex "[0:v]split[a][b];[b]reverse,trim=start_frame=1:end_frame=134,setpts=PTS-STARTPTS[r];[a][r]concat=n=2,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset veryfast -crf 12 "$1/$2.mp4"
  ffmpeg -v error -y -i "$1/$2.mp4" -c:v libx264 -preset slow -crf "$3" -pix_fmt yuv420p -movflags +faststart "public/video/hero-$2.mp4" &
  ffmpeg -v error -y -i "$1/$2.mp4" -c:v libsvtav1 -preset 6 -svtav1-params film-grain=4 -crf "$4" -pix_fmt yuv420p "public/video/hero-$2.webm" 2>/dev/null
  wait
  cp "$1/$2/0000.png" "media/originals/hero-$2.png"
}
one "$1" wide 25 36 &
one "$1" tall 25 36 &
wait
