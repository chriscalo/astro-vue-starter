const { resolve } = require("path");
const config = require("config");
const express = require("express");
const { listen } = require("#/util/index.js");

const PRODUCTION = process.env.NODE_ENV === "production";

const server = express();

server.use(loggingMiddleware());
server.use(uiMiddleware());
server.use(apiMiddleware());


(async function main() {
  const port = config.get("port");
  const { url } = await listen(server, port); 
  console.log(`Application server running: ${url}`);
})();

function loggingMiddleware() {
  const { performance } = require("perf_hooks");
  return function loggingMiddleware(req, res, next) {
    const time = new Date().toISOString();
    const start = performance.now();
    const { method, path } = req;
    res.on("finish", function () {
      const end = performance.now();
      const duration = `${(end - start).toFixed()}ms`;
      const { statusCode } = res;
      console.log(`${time} ${method} ${path} ${statusCode} ${duration}`);
    });
    next();
  };
}

function apiMiddleware() {
  let apiMiddleware = require("#/api/index.js");
  
  if (!PRODUCTION) {
    const hmr = require("node-hmr");
    hmr(function () {
      apiMiddleware = require("#/api/index.js");
      console.log("[HMR] Reloaded API");
    }, {
      watchDir: resolve(__dirname, "../api"),
      watchFilePatterns: ["**/*.js"],
    });
  }
  
  return function (req, res, next) {
    apiMiddleware(req, res, next);
  };
}

function uiMiddleware() {
  const uiMiddleware = require("#/ui/index.js");
  return function (req, res, next) {
    uiMiddleware(req, res, next);
  };
}
