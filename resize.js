import sharp from "sharp";

[16, 48, 128].forEach((size) => {
  sharp("persent-logo.png")
    .resize(size, size)
    .toFile("public/icons/icon" + size + ".png", function (err) {
      if (err) console.error(err);
      else console.log("icon" + size + ".png done");
    });
});
