// ASCII Shaders' media: the lab's own cinematic mode, captured and set in the sheet. The look is the
// experiment, so nothing is redrawn. The capture is not taken by this recipe: the lab records it
// itself, at 1920 × 1080 and 30 fps (`captures/landscape-*.mp4` in the ascii-shaders repository),
// on its hand-written score for EMOTICONE. From it, `captures/` here holds frames 681 to 854
// (22.700 s to 28.500 s, two camera cuts, so the loop closes on a cut), cropped to the cell's
// ratio from x = 436 so the horse of the first shot keeps its hind legs:
//
//   ffmpeg -i landscape.mp4 -vf "trim=start_frame=681:end_frame=855,setpts=PTS-STARTPTS,crop=1484:1080:436:0" \
//     -an -c:v libx264 -qp 0 -pix_fmt yuv444p captures/drop.mp4
//   ffmpeg -i landscape.mp4 -vf "select='eq(n,681)',crop=1484:1080:436:0" -frames:v 1 captures/drop.png
//
// The thumbnail is the loop's first frame, so the loop starts on its poster without a jump.
export default {
  out: "src/content/playground/ascii-shaders",
  captures: [],
  outputs: [
    { file: "thumbnail.png", kind: "thumbnail", src: "captures/drop.png" },
    { file: "preview.mp4", kind: "thumbnail", src: "captures/drop.mp4", seconds: 5.8 },
  ],
};
