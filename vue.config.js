const CopyPlugin = require("copy-webpack-plugin");

// Los temas (src/assets/css/sass/themes/*.scss) se cargan bajo demanda desde
// main.js. No deben fusionarse en el chunk unico 'styles': si se fusionan, los
// 20 temas terminan en la misma hoja y siempre gana el ultimo => el selector de
// color no tiene efecto.
const THEMES_PATH = /[\\/]sass[\\/]themes[\\/]/;
const isNonThemeStyle = (module) => {
  const resource =
    (module.nameForCondition && module.nameForCondition()) || "";
  return /\.s?css$/.test(resource) && !THEMES_PATH.test(resource);
};
module.exports = {
  runtimeCompiler: true,
  filenameHashing:false,
  productionSourceMap: false,
  configureWebpack:{
    resolve: {
      symlinks: false
    },
    optimization: {
      splitChunks: {
        cacheGroups: {
          default: false,
          // Custom common chunk
          bundle: {
            name: 'commons',
            chunks: 'all',
            minChunks: 3,
            reuseExistingChunk: false,
          },
          // Customer vendor
          vendors: {
            chunks: 'initial',
            name: 'vendors',
            test: 'vendors',
          },
          // Merge all the CSS into one file
          styles: {
            name: 'styles',
            test: isNonThemeStyle,
            chunks: 'all',
            minChunks: 1,
            reuseExistingChunk: true,
            enforce: true,
          },
        }  
      }
    },
    plugins: [
      new CopyPlugin(
        [
          { from: "src/assets/img", to: "assets/img" },
          { from: "src/assets/logos", to: "assets/logos" },
          { from: "src/assets/fonts", to: "assets/fonts" }
        ]
      ),
    ],
  }
}