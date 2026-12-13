const { defineConfig } = require('cypress')

module.exports = defineConfig({
  allowCypressEnv: false,
  expose: {
    storeUrl: process.env.LAB4_STORE_URL || 'https://tutorialsninja.com/demo/index.php',
  },
  e2e: {
    supportFile: false,
  },
})
