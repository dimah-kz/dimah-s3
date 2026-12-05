---
packages:
  "@dimah-s3/ui": patch
---

### ObjectList thumbnails load

`ObjectList` with `thumbnails` signs and shows each image file's picture as its row or tile comes into view. Before, the rows kept the file glyph: the element the list watched for visibility lays out no box, so the browser never reported it in view.
