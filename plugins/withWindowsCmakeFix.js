const { withAppBuildGradle } = require("@expo/config-plugins");

module.exports = (config) =>
  withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    contents = contents.replace(/\s*externalNativeBuild\s*\{\s*cmake\s*\{\s*buildStagingDirectory\s*=\s*file\(["']C:\/b["']\)\s*\}\s*\}/g, "");
    contents = contents.replace(/\s*externalNativeBuild\s*\{\s*cmake\s*\{\s*arguments\s+["']-DCMAKE_OBJECT_PATH_MAX=240["']\s*\}\s*\}/g, "");

    contents = contents.replace(/android\s*\{/, (match) => `${match}\n    externalNativeBuild { cmake { buildStagingDirectory = file("C:/b") } }`);
    contents = contents.replace(/defaultConfig\s*\{/, (match) => `${match}\n        externalNativeBuild { cmake { arguments "-DCMAKE_OBJECT_PATH_MAX=240" } }`);

    config.modResults.contents = contents;
    return config;
  });
