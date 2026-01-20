module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Находим HtmlWebpackPlugin
      const htmlWebpackPlugin = webpackConfig.plugins.find(
        plugin => plugin.constructor.name === 'HtmlWebpackPlugin'
      );
      
      // Отключаем минификацию HTML
      if (htmlWebpackPlugin) {
        htmlWebpackPlugin.options.minify = false;
      }
      
      return webpackConfig;
    }
  }
};