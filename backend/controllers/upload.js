const cloudinary = require("cloudinary");
const fs = require("fs");
const keys = require("../config/keys");

cloudinary.config({
  cloud_name: keys.CLOUD_NAME,
  api_key: keys.CLOUD_API_KEY,
  api_secret: keys.CLOUD_API_SECRET,
});


exports.uploadImages = async (req, res) => {
  try {
    const { path } = req.body;

    let images = [];

    const url = await uploadToCloudinary(req.files.file, path);

    images.push(url);

    removeTmp(req.files.file);

    res.json(images);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Upload image failed.",
    });
  }
};

const uploadToCloudinary = (file, path) => {
  return new Promise((resolve, reject) => {
    console.log("Uploading:", file.tempFilePath);

    cloudinary.v2.uploader.upload(
      file.tempFilePath,
      { folder: path },
      (err, result) => {
        if (err) {
          console.log("Cloudinary Error:", err);
          removeTmp(file);
          return reject(err);
        }

        console.log("Upload Success:", result.secure_url);

        resolve({
          url: result.secure_url,
        });
      }
    );
  });
};
const removeTmp = (file) => {
  fs.unlink(file.tempFilePath, (err) => {
    if (err) throw err;
  });
};
