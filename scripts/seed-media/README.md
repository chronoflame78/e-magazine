# Seed photos

Sample photos for `pnpm db:seed`, from [Wikimedia Commons](https://commons.wikimedia.org).
Each folder holds one photo at 480, 960 and 1600 px wide (WebP, made with the same browser
resizing as the admin upload). `manifest.json` lists, for each photo, its size, the Commons
page it came from, the photographer and the license. The `credit` field is stored on the
media row and shown under the photo on the site.

Licenses are CC0, public domain, CC BY or CC BY-SA. CC BY and CC BY-SA require crediting
the author and naming the license, which the site does in every caption; CC BY-SA also
requires that modified versions (these resized copies) stay under the same license.

These are sample data only. Replace them with your own photos before the site goes public
(`SITE_INDEXING=on`), or keep the credits as they are.
